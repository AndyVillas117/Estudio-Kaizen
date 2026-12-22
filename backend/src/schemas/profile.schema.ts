import { z } from "zod";

function isSafeHttpsAvatarUrl(value: string): boolean {
  if (value === "") return true;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    // Bloquear hosts internos/locales contra SSRF o fuga de red local
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.endsWith(".local") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export const updateProfileSchema = z.object({
  name: z
    .string({ required_error: "El nombre es obligatorio." })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  phone: z
    .string({ required_error: "El teléfono es obligatorio." })
    .trim()
    .min(6, "El teléfono debe tener al menos 6 caracteres.")
    .max(30, "El teléfono no puede superar los 30 caracteres."),
  career: z
    .string({ required_error: "La carrera es obligatoria." })
    .trim()
    .min(2, "La carrera debe tener al menos 2 caracteres.")
    .max(100, "La carrera no puede superar los 100 caracteres."),
  avatarUrl: z
    .string()
    .trim()
    .max(500, "La URL de la foto de perfil no puede superar los 500 caracteres.")
    .refine(
      isSafeHttpsAvatarUrl,
      "Ingresa una URL HTTPS pública válida para tu foto de perfil."
    )
    .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
