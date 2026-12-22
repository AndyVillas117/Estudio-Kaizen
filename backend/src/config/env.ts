import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().trim().min(1, "DATABASE_URL es obligatoria"),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET debe tener al menos 32 caracteres de longitud"),
  JWT_EXPIRES_MINUTES: z.coerce.number().int().positive().default(30),
  CORS_ALLOWED_ORIGINS: z
    .string()
    .trim()
    .min(1, "CORS_ALLOWED_ORIGINS es obligatoria"),
  RATE_LIMIT_AUTH_PER_MINUTE: z.coerce.number().int().positive().default(15),
  RATE_LIMIT_GLOBAL_PER_MINUTE: z.coerce.number().int().positive().default(180),
  GOOGLE_CLIENT_ID: z.string().trim().optional().default(""),
  ADMIN_EMAIL: z.string().trim().optional().default(""),
  ADMIN_PASSWORD: z.string().optional().default(""),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Configuración de entorno inválida: ${formatted}`);
}

const corsAllowedOrigins = parsed.data.CORS_ALLOWED_ORIGINS.split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

if (corsAllowedOrigins.length === 0 || corsAllowedOrigins.includes("*")) {
  throw new Error(
    "CORS_ALLOWED_ORIGINS debe definir orígenes explícitos y no puede contener '*'"
  );
}

export const env = {
  ...parsed.data,
  corsAllowedOrigins,
} as const;
