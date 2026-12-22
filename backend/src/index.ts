import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { ensureDatabaseReady, prisma } from "./db/prisma.js";

async function bootstrap(): Promise<void> {
  await ensureDatabaseReady();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(
      `[Estudio Kaizen API] Servidor activo en http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
  });

  const shutdown = (signal: string) => {
    console.log(`[Estudio Kaizen API] Señal ${signal} recibida. Cerrando...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch(async (err: unknown) => {
  console.error("[Estudio Kaizen API] Fallo al iniciar el servidor:", err);
  await prisma.$disconnect();
  process.exit(1);
});
