import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth.middleware.js";
import {
  createConsultationSchema,
  listConsultationsQuerySchema,
} from "../schemas/consultation.schema.js";
import { consultationService } from "../services/consultation.service.js";
import { asyncHandler } from "../utils/async-handler.js";

const consultationIdParamSchema = z.object({
  id: z.string().uuid("Identificador de solicitud inválido."),
});

export const consultationsRouter = Router();

consultationsRouter.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const query = listConsultationsQuerySchema.parse(req.query);
    const result = await consultationService.listByAuthenticatedUser(
      req.user!.id,
      query
    );
    res.status(200).json(result);
  })
);

consultationsRouter.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = createConsultationSchema.parse(req.body);
    const consultation = await consultationService.createConsultation(
      req.user!.id,
      input
    );
    res.status(201).json({ consultation });
  })
);

consultationsRouter.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = consultationIdParamSchema.parse(req.params);
    await consultationService.deleteByAuthenticatedUser(req.user!.id, id);
    res.status(200).json({ ok: true });
  })
);
