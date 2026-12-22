import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string({ required_error: "El nombre es obligatorio." })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  email: z
    .string({ required_error: "El correo electrónico es obligatorio." })
    .trim()
    .toLowerCase()
    .email("Formato de correo electrónico inválido."),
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
  password: z
    .string({ required_error: "La contraseña es obligatoria." })
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .max(72, "La contraseña no puede superar los 72 caracteres."),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: "El correo electrónico es obligatorio." })
    .trim()
    .toLowerCase()
    .email("Formato de correo electrónico inválido."),
  password: z
    .string({ required_error: "La contraseña es obligatoria." })
    .min(1, "La contraseña es obligatoria.")
    .max(72, "La contraseña no puede superar los 72 caracteres."),
});

export const googleAuthSchema = z.object({
  credential: z
    .string({ required_error: "La credencial de Google es obligatoria." })
    .trim()
    .min(10, "La credencial de Google no es válida."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GoogleAuthInput = z.infer<typeof googleAuthSchema>;
