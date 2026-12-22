import { z } from "zod";

export const createConsultationSchema = z.object({
  serviceSlug: z
    .string({ required_error: "El identificador del servicio es obligatorio." })
    .trim()
    .min(1, "El identificador del servicio es obligatorio.")
    .max(80, "El identificador del servicio no puede superar los 80 caracteres."),
  serviceName: z
    .string({ required_error: "El nombre del servicio es obligatorio." })
    .trim()
    .min(1, "El nombre del servicio es obligatorio.")
    .max(140, "El nombre del servicio no puede superar los 140 caracteres."),
  careerContext: z
    .string()
    .trim()
    .max(120, "El contexto de carrera no puede superar los 120 caracteres.")
    .default(""),
  urgency: z
    .string()
    .trim()
    .max(60, "La urgencia no puede superar los 60 caracteres.")
    .default("normal"),
  notes: z
    .string()
    .trim()
    .max(500, "Las notas no pueden superar los 500 caracteres.")
    .default(""),
  source: z.enum(["catalog", "chatbot"], {
    required_error: "La fuente de la consulta es obligatoria.",
    invalid_type_error: "La fuente debe ser 'catalog' o 'chatbot'.",
  }),
});

export const listConsultationsQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("La página debe ser un número entero.")
    .min(1, "La página debe ser mayor o igual a 1.")
    .default(1),
  limit: z.coerce
    .number()
    .int("El límite debe ser un número entero.")
    .min(1, "El límite debe ser al menos 1.")
    .max(50, "El límite máximo permitido es 50.")
    .default(20),
});

export type CreateConsultationInput = z.infer<typeof createConsultationSchema>;
export type ListConsultationsQuery = z.infer<typeof listConsultationsQuerySchema>;
