import { Prisma, type User } from "@prisma/client";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../errors/app-error.js";
import { userRepository } from "../repositories/user.repository.js";
import type { LoginInput, RegisterInput } from "../schemas/auth.schema.js";

const BCRYPT_COST = 12;
const JWT_ISSUER = "estudio-kaizen-api";
const JWT_AUDIENCE = "estudio-kaizen-web";

/**
 * Hash constante válido (coste 12) para mitigar ataques de temporización
 * cuando un correo no existe o pertenece a una cuenta registrada solo con Google.
 */
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  "kaizen_dummy_timing_mitigation_2026!",
  BCRYPT_COST
);

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  career: string;
  avatarUrl: string;
  role: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionPayload {
  id: string;
  role: string;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    career: user.career,
    avatarUrl: user.avatarUrl,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function signSessionToken(payload: SessionPayload): string {
  return jwt.sign(
    {
      role: payload.role,
    },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      subject: payload.id,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: env.JWT_EXPIRES_MINUTES * 60,
    }
  );
}

export function verifySessionToken(token: string): SessionPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.sub !== "string" ||
      decoded.sub.length === 0 ||
      typeof (decoded as { role?: unknown }).role !== "string"
    ) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "La sesión no es válida o ha expirado."
      );
    }

    return {
      id: decoded.sub,
      role: (decoded as { role: string }).role,
    };
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(
      401,
      "UNAUTHORIZED",
      "La sesión no es válida o ha expirado."
    );
  }
}

export const authService = {
  async register(
    input: RegisterInput
  ): Promise<{ user: PublicUser; pendingApproval: true }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existingUser = await userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new AppError(
        409,
        "CONFLICT",
        "Ya existe una cuenta registrada con este correo electrónico."
      );
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);

    try {
      const created = await userRepository.create({
        name: input.name,
        email: normalizedEmail,
        passwordHash,
        phone: input.phone,
        career: input.career,
        role: "student",
        status: "pending",
      });

      return {
        user: toPublicUser(created),
        pendingApproval: true,
      };
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new AppError(
          409,
          "CONFLICT",
          "Ya existe una cuenta registrada con este correo electrónico."
        );
      }
      throw err;
    }
  },

  async login(
    input: LoginInput
  ): Promise<{ user: PublicUser; token: string }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);

    if (!user || !user.passwordHash) {
      await bcrypt.compare(input.password, DUMMY_PASSWORD_HASH);
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Correo electrónico o contraseña incorrectos."
      );
    }

    const isPasswordValid = await bcrypt.compare(
      input.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Correo electrónico o contraseña incorrectos."
      );
    }

    if (user.status === "pending") {
      throw new AppError(
        403,
        "ACCOUNT_PENDING",
        "Tu cuenta está pendiente de aprobación por el administrador de Estudio Kaizen."
      );
    }

    if (user.status !== "approved") {
      throw new AppError(
        403,
        "ACCOUNT_REJECTED",
        "Tu solicitud de cuenta no fue aprobada. Contacta al equipo de Estudio Kaizen."
      );
    }

    const token = signSessionToken({ id: user.id, role: user.role });
    return {
      user: toPublicUser(user),
      token,
    };
  },

  async loginWithGoogle(
    credential: string
  ): Promise<{ user: PublicUser; token: string }> {
    const googleClientId = env.GOOGLE_CLIENT_ID.trim();

    if (!googleClientId) {
      throw new AppError(
        503,
        "GOOGLE_NOT_CONFIGURED",
        "El inicio de sesión con Google aún no está configurado en el servidor."
      );
    }

    const oauthClient = new OAuth2Client(googleClientId);
    let payload:
      | {
          sub?: string;
          email?: string;
          email_verified?: boolean;
          name?: string;
        }
      | undefined;

    try {
      const ticket = await oauthClient.verifyIdToken({
        idToken: credential,
        audience: googleClientId,
      });
      payload = ticket.getPayload();
    } catch {
      throw new AppError(
        401,
        "INVALID_GOOGLE_TOKEN",
        "No fue posible verificar la credencial de Google."
      );
    }

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      payload.email_verified === false
    ) {
      throw new AppError(
        401,
        "INVALID_GOOGLE_TOKEN",
        "La cuenta de Google no cuenta con un correo verificado válido."
      );
    }

    const googleId = payload.sub;
    const normalizedEmail = payload.email.trim().toLowerCase();
    const fallbackName =
      payload.name?.trim() ||
      normalizedEmail.split("@")[0] ||
      "Estudiante Kaizen";

    let user = await userRepository.findByGoogleId(googleId);

    if (!user) {
      const existingByEmail = await userRepository.findByEmail(normalizedEmail);
      if (existingByEmail) {
        user = await userRepository.linkGoogleId(existingByEmail.id, googleId);
      } else {
        user = await userRepository.create({
          name: fallbackName.slice(0, 100),
          email: normalizedEmail,
          googleId,
          phone: "",
          career: "",
          role: "student",
          status: "pending",
        });
      }
    }

    if (user.status === "pending") {
      throw new AppError(
        403,
        "ACCOUNT_PENDING",
        "Tu solicitud de cuenta con Google fue registrada y está pendiente de aprobación por el administrador."
      );
    }

    if (user.status !== "approved") {
      throw new AppError(
        403,
        "ACCOUNT_REJECTED",
        "Tu cuenta no se encuentra activa. Contacta al equipo de Estudio Kaizen."
      );
    }

    const token = signSessionToken({ id: user.id, role: user.role });
    return {
      user: toPublicUser(user),
      token,
    };
  },

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Sesión inválida o usuario inexistente."
      );
    }
    return toPublicUser(user);
  },
};
