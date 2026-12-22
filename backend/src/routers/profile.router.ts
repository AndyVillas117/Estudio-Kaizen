import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { updateProfileSchema } from "../schemas/profile.schema.js";
import { profileService } from "../services/profile.service.js";
import { asyncHandler } from "../utils/async-handler.js";

export const profileRouter = Router();

profileRouter.patch(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = updateProfileSchema.parse(req.body);
    const user = await profileService.updateProfile(req.user!.id, input);
    res.status(200).json({ user });
  })
);
