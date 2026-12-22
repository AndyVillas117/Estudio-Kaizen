import { AppError } from "../errors/app-error.js";
import { userRepository } from "../repositories/user.repository.js";
import type { UpdateProfileInput } from "../schemas/profile.schema.js";
import { toPublicUser, type PublicUser } from "./auth.service.js";

export const profileService = {
  async updateProfile(
    authenticatedUserId: string,
    input: UpdateProfileInput
  ): Promise<PublicUser> {
    const existing = await userRepository.findById(authenticatedUserId);
    if (!existing) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Sesión inválida o usuario inexistente."
      );
    }

    const updated = await userRepository.updateProfile(authenticatedUserId, {
      name: input.name,
      phone: input.phone,
      career: input.career,
      avatarUrl: input.avatarUrl,
    });

    return toPublicUser(updated);
  },
};
