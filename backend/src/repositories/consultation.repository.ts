import type { ServiceConsultation } from "@prisma/client";
import { prisma } from "../db/prisma.js";

export interface CreateConsultationData {
  userId: string;
  serviceSlug: string;
  serviceName: string;
  careerContext: string;
  urgency: string;
  notes: string;
  source: "catalog" | "chatbot";
}

export interface PaginatedConsultationsResult {
  items: ServiceConsultation[];
  total: number;
}

export const consultationRepository = {
  async create(data: CreateConsultationData): Promise<ServiceConsultation> {
    return prisma.serviceConsultation.create({
      data: {
        userId: data.userId,
        serviceSlug: data.serviceSlug,
        serviceName: data.serviceName,
        careerContext: data.careerContext,
        urgency: data.urgency,
        notes: data.notes,
        source: data.source,
      },
    });
  },

  async listByUser(
    userId: string,
    page: number,
    limit: number
  ): Promise<PaginatedConsultationsResult> {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.serviceConsultation.findMany({
        where: { userId },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: limit,
      }),
      prisma.serviceConsultation.count({
        where: { userId },
      }),
    ]);

    return { items, total };
  },

  async deleteByIdForUser(id: string, userId: string): Promise<boolean> {
    const result = await prisma.serviceConsultation.deleteMany({
      where: { id, userId },
    });
    return result.count > 0;
  },
};
