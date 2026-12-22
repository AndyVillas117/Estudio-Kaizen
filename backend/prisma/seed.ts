import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const DEMO_STUDENT_EMAIL = "estudiante.demo@kaizen.local";
const DEMO_STUDENT_PASSWORD = "DemoKaizen2026!";
const DEMO_CONSULTATION_CATALOG_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_CONSULTATION_CHATBOT_ID = "00000000-0000-4000-8000-000000000002";

async function main(): Promise<void> {
  await prisma.$connect();
  await prisma.$queryRawUnsafe("PRAGMA foreign_keys = ON;");
  await prisma.$queryRawUnsafe("PRAGMA journal_mode = WAL;");
  await prisma.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");

  // 1. Sembrar superusuario leyendo exclusivamente desde variables de entorno
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";

  if (adminEmail && adminPassword.length >= 8) {
    const adminPasswordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        name: "Superusuario Estudio Kaizen",
        passwordHash: adminPasswordHash,
        role: "admin",
        status: "approved",
      },
      create: {
        name: "Superusuario Estudio Kaizen",
        email: adminEmail,
        passwordHash: adminPasswordHash,
        phone: "",
        career: "Administración Estudio Kaizen",
        role: "admin",
        status: "approved",
      },
    });
    console.log(`[Seed] Superusuario listo (${adminEmail}).`);
  } else {
    console.warn(
      "[Seed] ADMIN_EMAIL / ADMIN_PASSWORD no configurados; se omitió la creación del superusuario."
    );
  }

  // 2. Sembrar estudiante demo aprobado
  const passwordHash = await bcrypt.hash(DEMO_STUDENT_PASSWORD, 12);

  const demoStudent = await prisma.user.upsert({
    where: { email: DEMO_STUDENT_EMAIL },
    update: {
      name: "Valentina Méndez (Demo)",
      passwordHash,
      phone: "+58 412-0000000",
      career: "Derecho",
      role: "student",
      status: "approved",
    },
    create: {
      name: "Valentina Méndez (Demo)",
      email: DEMO_STUDENT_EMAIL,
      passwordHash,
      phone: "+58 412-0000000",
      career: "Derecho",
      role: "student",
      status: "approved",
    },
  });

  await prisma.serviceConsultation.upsert({
    where: { id: DEMO_CONSULTATION_CATALOG_ID },
    update: {
      userId: demoStudent.id,
      serviceSlug: "tesis-grado",
      serviceName: "Asesoría y Acompañamiento de Tesis por Capítulos",
      careerContext: "Derecho - 5to año",
      urgency: "alta",
      notes: "Consulta de acompañamiento humano para Capítulos I y II.",
      source: "catalog",
    },
    create: {
      id: DEMO_CONSULTATION_CATALOG_ID,
      userId: demoStudent.id,
      serviceSlug: "tesis-grado",
      serviceName: "Asesoría y Acompañamiento de Tesis por Capítulos",
      careerContext: "Derecho - 5to año",
      urgency: "alta",
      notes: "Consulta de acompañamiento humano para Capítulos I y II.",
      source: "catalog",
    },
  });

  await prisma.serviceConsultation.upsert({
    where: { id: DEMO_CONSULTATION_CHATBOT_ID },
    update: {
      userId: demoStudent.id,
      serviceSlug: "diapositivas-defensa",
      serviceName: "Diseño de Diapositivas Creativas para Defensa",
      careerContext: "Derecho",
      urgency: "normal",
      notes: "Consulta guiada desde el asistente Huhu para exposición final.",
      source: "chatbot",
    },
    create: {
      id: DEMO_CONSULTATION_CHATBOT_ID,
      userId: demoStudent.id,
      serviceSlug: "diapositivas-defensa",
      serviceName: "Diseño de Diapositivas Creativas para Defensa",
      careerContext: "Derecho",
      urgency: "normal",
      notes: "Consulta guiada desde el asistente Huhu para exposición final.",
      source: "chatbot",
    },
  });

  console.log(
    `[Seed] Usuario demo listo (${demoStudent.email}) con 2 consultas de ejemplo.`
  );
}

main()
  .catch((err: unknown) => {
    console.error("[Seed] Error ejecutando semilla:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
