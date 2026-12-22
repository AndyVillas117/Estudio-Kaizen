import { z } from "zod";

export const listAdminUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["all", "pending", "approved", "rejected"]).default("all"),
  q: z.string().trim().max(100).optional().default(""),
});

export const adminUserIdParamSchema = z.object({
  id: z.string().uuid("Identificador de usuario inválido."),
});

export const updateAdminUserStatusSchema = z.object({
  status: z.enum(["approved", "rejected"], {
    required_error: "El estado debe ser 'approved' o 'rejected'.",
  }),
});

export type ListAdminUsersQuery = z.infer<typeof listAdminUsersQuerySchema>;
export type UpdateAdminUserStatusInput = z.infer<typeof updateAdminUserStatusSchema>;
