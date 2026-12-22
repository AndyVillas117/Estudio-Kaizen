import type { Prisma, User } from "@prisma/client";
import { prisma } from "../db/prisma.js";

export type UserStatus = "pending" | "approved" | "rejected";

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash?: string | null;
  googleId?: string | null;
  phone?: string;
  career?: string;
  avatarUrl?: string;
  role?: string;
  status?: UserStatus;
}

export interface UpdateUserProfileData {
  name: string;
  phone: string;
  career: string;
  avatarUrl?: string;
}

export interface ListUsersParams {
  page: number;
  limit: number;
  status?: UserStatus | "all";
  search?: string;
}

export interface UserWithConsultationCount extends User {
  _count: {
    consultations: number;
  };
}

export interface PaginatedUsersResult {
  items: UserWithConsultationCount[];
  total: number;
  counts: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

export const userRepository = {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
  },

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  async findByGoogleId(googleId: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { googleId },
    });
  },

  async create(data: CreateUserData): Promise<User> {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email.trim().toLowerCase(),
        passwordHash: data.passwordHash ?? null,
        googleId: data.googleId ?? null,
        phone: data.phone ?? "",
        career: data.career ?? "",
        avatarUrl: data.avatarUrl ?? "",
        role: data.role ?? "student",
        status: data.status ?? "pending",
      },
    });
  },

  async updateProfile(id: string, data: UpdateUserProfileData): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        phone: data.phone,
        career: data.career,
        ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
      },
    });
  },

  async updateStatus(id: string, status: UserStatus): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { status },
    });
  },

  async deleteById(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  },

  async listUsers(params: ListUsersParams): Promise<PaginatedUsersResult> {
    const skip = (params.page - 1) * params.limit;
    const where: Prisma.UserWhereInput = {};

    if (params.status && params.status !== "all") {
      where.status = params.status;
    }

    const trimmedSearch = params.search?.trim();
    if (trimmedSearch) {
      where.OR = [
        { name: { contains: trimmedSearch } },
        { email: { contains: trimmedSearch } },
        { career: { contains: trimmedSearch } },
      ];
    }

    const [items, total, totalAll, pending, approved, rejected] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: params.limit,
        include: {
          _count: {
            select: { consultations: true },
          },
        },
      }),
      prisma.user.count({ where }),
      prisma.user.count(),
      prisma.user.count({ where: { status: "pending" } }),
      prisma.user.count({ where: { status: "approved" } }),
      prisma.user.count({ where: { status: "rejected" } }),
    ]);

    return {
      items,
      total,
      counts: {
        total: totalAll,
        pending,
        approved,
        rejected,
      },
    };
  },

  async linkGoogleId(id: string, googleId: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { googleId },
    });
  },
};
