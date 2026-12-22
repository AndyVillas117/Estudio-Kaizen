import { AppError } from "../errors/app-error.js";
import {
  userRepository,
  type UserStatus,
} from "../repositories/user.repository.js";
import type { ListAdminUsersQuery } from "../schemas/admin.schema.js";
import { toPublicUser, type PublicUser } from "./auth.service.js";

export interface AdminUserItem extends PublicUser {
  consultationsCount: number;
}

export interface PaginatedAdminUsersResponse {
  items: AdminUserItem[];
  counts: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const adminService = {
  async listUsers(
    query: ListAdminUsersQuery
  ): Promise<PaginatedAdminUsersResponse> {
    const result = await userRepository.listUsers({
      page: query.page,
      limit: query.limit,
      status: query.status,
      search: query.q,
    });

    return {
      items: result.items.map((item) => ({
        ...toPublicUser(item),
        consultationsCount: item._count.consultations,
      })),
      counts: result.counts,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / query.limit),
      },
    };
  },

  async updateUserStatus(
    adminUserId: string,
    targetUserId: string,
    status: Extract<UserStatus, "approved" | "rejected">
  ): Promise<PublicUser> {
    if (adminUserId === targetUserId) {
      throw new AppError(
        400,
        "CANNOT_MODIFY_SELF",
        "No puedes cambiar el estado de tu propia cuenta de superusuario."
      );
    }

    const target = await userRepository.findById(targetUserId);
    if (!target) {
      throw new AppError(404, "NOT_FOUND", "Usuario no encontrado.");
    }

    if (target.role === "admin") {
      throw new AppError(
        403,
        "FORBIDDEN",
        "No se puede modificar el estado de otra cuenta administradora."
      );
    }

    const updated = await userRepository.updateStatus(targetUserId, status);
    return toPublicUser(updated);
  },

  async deleteUser(adminUserId: string, targetUserId: string): Promise<void> {
    if (adminUserId === targetUserId) {
      throw new AppError(
        400,
        "CANNOT_DELETE_SELF",
        "No puedes eliminar tu propia cuenta de superusuario."
      );
    }

    const target = await userRepository.findById(targetUserId);
    if (!target) {
      throw new AppError(404, "NOT_FOUND", "Usuario no encontrado.");
    }

    if (target.role === "admin") {
      throw new AppError(
        403,
        "FORBIDDEN",
        "No se puede eliminar una cuenta administradora."
      );
    }

    await userRepository.deleteById(targetUserId);
  },
};
