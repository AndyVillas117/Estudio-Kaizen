import type { ServiceConsultation } from "@prisma/client";
import { AppError } from "../errors/app-error.js";
import { consultationRepository } from "../repositories/consultation.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import type {
  CreateConsultationInput,
  ListConsultationsQuery,
} from "../schemas/consultation.schema.js";

export interface PublicConsultation {
  id: string;
  userId: string;
  serviceSlug: string;
  serviceName: string;
  careerContext: string;
  urgency: string;
  notes: string;
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedConsultationsResponse {
  items: PublicConsultation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function toPublicConsultation(
  item: ServiceConsultation
): PublicConsultation {
  return {
    id: item.id,
    userId: item.userId,
    serviceSlug: item.serviceSlug,
    serviceName: item.serviceName,
    careerContext: item.careerContext,
    urgency: item.urgency,
    notes: item.notes,
    source: item.source,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export const consultationService = {
  async createConsultation(
    authenticatedUserId: string,
    input: CreateConsultationInput
  ): Promise<PublicConsultation> {
    const user = await userRepository.findById(authenticatedUserId);
    if (!user) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Sesión inválida o usuario inexistente."
      );
    }

    const created = await consultationRepository.create({
      userId: authenticatedUserId,
      serviceSlug: input.serviceSlug,
      serviceName: input.serviceName,
      careerContext: input.careerContext,
      urgency: input.urgency,
      notes: input.notes,
      source: input.source,
    });

    return toPublicConsultation(created);
  },

  async listByAuthenticatedUser(
    authenticatedUserId: string,
    query: ListConsultationsQuery
  ): Promise<PaginatedConsultationsResponse> {
    const user = await userRepository.findById(authenticatedUserId);
    if (!user) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Sesión inválida o usuario inexistente."
      );
    }

    const { items, total } = await consultationRepository.listByUser(
      authenticatedUserId,
      query.page,
      query.limit
    );

    const totalPages = Math.ceil(total / query.limit);

    return {
      items: items.map(toPublicConsultation),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
      },
    };
  },

  async deleteByAuthenticatedUser(
    authenticatedUserId: string,
    consultationId: string
  ): Promise<void> {
    const deleted = await consultationRepository.deleteByIdForUser(
      consultationId,
      authenticatedUserId
    );
    if (!deleted) {
      throw new AppError(
        404,
        "NOT_FOUND",
        "La solicitud indicada no existe o no pertenece a tu cuenta."
      );
    }
  },
};
