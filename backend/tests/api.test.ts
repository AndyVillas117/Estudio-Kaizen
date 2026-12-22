import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test.db";
process.env.JWT_SECRET =
  "test_only_secret_key_for_estudio_kaizen_2026_min_32_chars";
process.env.JWT_EXPIRES_MINUTES = "30";
process.env.CORS_ALLOWED_ORIGINS = "http://localhost:4321";
process.env.RATE_LIMIT_AUTH_PER_MINUTE = "100";
process.env.GOOGLE_CLIENT_ID = "";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, "..");
const prismaCliJs = path.resolve(
  backendRoot,
  "node_modules",
  "prisma",
  "build",
  "index.js"
);
const testDbFiles = [
  path.resolve(backendRoot, "prisma", "test.db"),
  path.resolve(backendRoot, "prisma", "test.db-wal"),
  path.resolve(backendRoot, "prisma", "test.db-shm"),
];

execFileSync(process.execPath, [prismaCliJs, "migrate", "deploy"], {
  cwd: backendRoot,
  env: {
    ...process.env,
    DATABASE_URL: "file:./test.db",
  },
  stdio: "pipe",
});

const { createApp } = await import("../src/app.js");
const { ensureDatabaseReady, prisma } = await import("../src/db/prisma.js");

const app = createApp();

describe("Estudio Kaizen Backend API (/api/v1)", () => {
  beforeAll(async () => {
    await ensureDatabaseReady();
  });

  beforeEach(async () => {
    await prisma.serviceConsultation.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.serviceConsultation.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();

    for (const filePath of testDbFiles) {
      try {
        if (fs.existsSync(filePath)) {
          fs.rmSync(filePath, { force: true });
        }
      } catch {
        // En Windows el archivo WAL puede liberarse milisegundos después del cierre.
      }
    }
  });

  it("GET /api/v1/health responde 200 con base de datos conectada", async () => {
    const res = await request(app).get("/api/v1/health");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: "ok",
      database: "connected",
    });
    expect(typeof res.body.timestamp).toBe("string");
  });

  it("POST /api/v1/auth/register crea un estudiante (201), emite cookie HttpOnly y no expone passwordHash ni googleId", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      name: "Carlos Mendoza",
      email: "  Carlos.Mendoza@Universidad.edu  ",
      phone: "+58 414-1234567",
      career: "Ingeniería Civil",
      password: "PasswordSegura2026!",
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: "Carlos Mendoza",
      email: "carlos.mendoza@universidad.edu",
      phone: "+58 414-1234567",
      career: "Ingeniería Civil",
      role: "student",
    });
    expect(typeof res.body.user.id).toBe("string");
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.googleId).toBeUndefined();

    const setCookieHeader = res.headers["set-cookie"];
    expect(setCookieHeader).toBeDefined();
    const cookies = Array.isArray(setCookieHeader)
      ? setCookieHeader
      : [String(setCookieHeader)];
    expect(cookies.some((c) => c.includes("kaizen_session="))).toBe(true);
    expect(cookies.some((c) => /HttpOnly/i.test(c))).toBe(true);
    expect(cookies.some((c) => /SameSite=Lax/i.test(c))).toBe(true);
  });

  it("POST /api/v1/auth/register devuelve 409 CONFLICT cuando el email ya está registrado", async () => {
    const payload = {
      name: "Ana Torres",
      email: "ana.torres@kaizen.local",
      phone: "+58 412-9876543",
      career: "Derecho",
      password: "PasswordSegura2026!",
    };

    const first = await request(app)
      .post("/api/v1/auth/register")
      .send(payload);
    expect(first.status).toBe(201);

    const duplicate = await request(app)
      .post("/api/v1/auth/register")
      .send({
        ...payload,
        email: "ANA.TORRES@kaizen.local",
      });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body).toMatchObject({
      error: {
        code: "CONFLICT",
      },
    });
  });

  it("POST /api/v1/auth/register devuelve 422 VALIDATION_ERROR ante payload inválido", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      name: "A",
      email: "correo-invalido",
      phone: "123",
      career: "X",
      password: "123",
    });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Array.isArray(res.body.error.details)).toBe(true);
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(4);
  });

  it("POST /api/v1/auth/login autentica credenciales válidas (200) y rechaza inválidas (401)", async () => {
    await request(app).post("/api/v1/auth/register").send({
      name: "Lucía Gómez",
      email: "lucia.gomez@kaizen.local",
      phone: "+58 424-5556677",
      career: "Diseño Gráfico",
      password: "LuciaPassword2026!",
    });

    const okLogin = await request(app).post("/api/v1/auth/login").send({
      email: "LUCIA.GOMEZ@kaizen.local",
      password: "LuciaPassword2026!",
    });

    expect(okLogin.status).toBe(200);
    expect(okLogin.body.user.email).toBe("lucia.gomez@kaizen.local");
    expect(okLogin.body.user.passwordHash).toBeUndefined();
    expect(okLogin.headers["set-cookie"]).toBeDefined();

    const badPassword = await request(app).post("/api/v1/auth/login").send({
      email: "lucia.gomez@kaizen.local",
      password: "ClaveIncorrecta999",
    });
    expect(badPassword.status).toBe(401);
    expect(badPassword.body.error.code).toBe("UNAUTHORIZED");

    const unknownUser = await request(app).post("/api/v1/auth/login").send({
      email: "noexiste@kaizen.local",
      password: "ClaveIncorrecta999",
    });
    expect(unknownUser.status).toBe(401);
    expect(unknownUser.body.error.code).toBe("UNAUTHORIZED");
  });

  it("GET /api/v1/auth/me responde 200 con sesión válida y 401 sin cookie", async () => {
    const unauth = await request(app).get("/api/v1/auth/me");
    expect(unauth.status).toBe(401);
    expect(unauth.body.error.code).toBe("UNAUTHORIZED");

    const agent = request.agent(app);
    await agent.post("/api/v1/auth/register").send({
      name: "Pedro Rivas",
      email: "pedro.rivas@kaizen.local",
      phone: "+58 416-2223344",
      career: "Contaduría",
      password: "PedroPassword2026!",
    });

    const meRes = await agent.get("/api/v1/auth/me");
    expect(meRes.status).toBe(200);
    expect(meRes.body.user).toMatchObject({
      name: "Pedro Rivas",
      email: "pedro.rivas@kaizen.local",
      career: "Contaduría",
      role: "student",
    });
    expect(meRes.body.user.passwordHash).toBeUndefined();
  });

  it("PATCH /api/v1/profile actualiza los datos del estudiante autenticado", async () => {
    const agent = request.agent(app);
    await agent.post("/api/v1/auth/register").send({
      name: "Mariana Silva",
      email: "mariana.silva@kaizen.local",
      phone: "+58 412-1112233",
      career: "Derecho",
      password: "MarianaPassword2026!",
    });

    const patchRes = await agent.patch("/api/v1/profile").send({
      name: "Mariana Silva Pérez",
      phone: "+58 412-9998877",
      career: "Derecho Internacional",
    });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.user).toMatchObject({
      name: "Mariana Silva Pérez",
      phone: "+58 412-9998877",
      career: "Derecho Internacional",
      email: "mariana.silva@kaizen.local",
    });
    expect(patchRes.body.user.passwordHash).toBeUndefined();
  });

  it("POST y GET /api/v1/consultations crean, paginan y garantizan aislamiento anti-IDOR entre Usuario A y Usuario B", async () => {
    const agentA = request.agent(app);
    const regA = await agentA.post("/api/v1/auth/register").send({
      name: "Usuario A",
      email: "usuario.a@kaizen.local",
      phone: "+58 414-0001111",
      career: "Derecho",
      password: "PasswordUsuarioA2026!",
    });
    const userAId: string = regA.body.user.id;

    const agentB = request.agent(app);
    const regB = await agentB.post("/api/v1/auth/register").send({
      name: "Usuario B",
      email: "usuario.b@kaizen.local",
      phone: "+58 414-0002222",
      career: "Ingeniería",
      password: "PasswordUsuarioB2026!",
    });
    const userBId: string = regB.body.user.id;

    const createA1 = await agentA.post("/api/v1/consultations").send({
      serviceSlug: "tesis-derecho",
      serviceName: "Tesis de Derecho",
      careerContext: "Derecho Penal",
      urgency: "alta",
      notes: "Capítulo I",
      source: "catalog",
    });
    expect(createA1.status).toBe(201);
    expect(createA1.body.consultation.userId).toBe(userAId);

    const createA2 = await agentA.post("/api/v1/consultations").send({
      serviceSlug: "excel-avanzado",
      serviceName: "Tablas y Macros en Excel",
      careerContext: "Derecho",
      urgency: "normal",
      notes: "Desde chatbot Huhu",
      source: "chatbot",
    });
    expect(createA2.status).toBe(201);

    // Usuario B intenta enviar userId de Usuario A en body/query (anti-IDOR)
    const createB1 = await agentB.post("/api/v1/consultations").send({
      userId: userAId,
      serviceSlug: "informe-pasantias",
      serviceName: "Informe de Pasantías",
      source: "catalog",
    });
    expect(createB1.status).toBe(201);
    expect(createB1.body.consultation.userId).toBe(userBId);

    const listA = await agentA
      .get("/api/v1/consultations")
      .query({ page: 1, limit: 1 });
    expect(listA.status).toBe(200);
    expect(listA.body.items).toHaveLength(1);
    expect(listA.body.pagination).toEqual({
      page: 1,
      limit: 1,
      total: 2,
      totalPages: 2,
    });
    expect(listA.body.items[0].userId).toBe(userAId);

    const listB = await agentB
      .get("/api/v1/consultations")
      .query({ userId: userAId, page: 1, limit: 20 });
    expect(listB.status).toBe(200);
    expect(listB.body.items).toHaveLength(1);
    expect(listB.body.items[0].userId).toBe(userBId);
    expect(listB.body.items[0].serviceSlug).toBe("informe-pasantias");
  });

  it("POST /api/v1/auth/google devuelve 503 GOOGLE_NOT_CONFIGURED cuando GOOGLE_CLIENT_ID está vacío", async () => {
    const res = await request(app).post("/api/v1/auth/google").send({
      credential: "eyJhbGciOiJSUzI1NiIsImtpZCI6ImRlbW8ifQ.payload.signature",
    });

    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({
      error: {
        code: "GOOGLE_NOT_CONFIGURED",
      },
    });
  });

  it("POST /api/v1/auth/logout limpia la sesión (200) y bloquea accesos posteriores a /me (401)", async () => {
    const agent = request.agent(app);

    await agent.post("/api/v1/auth/register").send({
      name: "Sofía Rojas",
      email: "sofia.rojas@kaizen.local",
      phone: "+58 412-3334455",
      career: "Arquitectura",
      password: "SofiaPassword2026!",
    });

    const beforeLogout = await agent.get("/api/v1/auth/me");
    expect(beforeLogout.status).toBe(200);

    const logoutRes = await agent.post("/api/v1/auth/logout");
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body).toEqual({ ok: true });

    const afterLogout = await agent.get("/api/v1/auth/me");
    expect(afterLogout.status).toBe(401);
    expect(afterLogout.body.error.code).toBe("UNAUTHORIZED");
  });
});
