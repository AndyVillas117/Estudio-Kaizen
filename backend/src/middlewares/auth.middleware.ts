import type { RequestHandler } from "express";
import { AppError } from "../errors/app-error.js";
import { userRepository } from "../repositories/user.repository.js";
import {
  verifySessionToken,
  type SessionPayload,
} from "../services/auth.service.js";

export const SESSION_COOKIE_NAME = "kaizen_session";

declare global {
  namespace Express {
    interface Request {
      user?: SessionPayload;
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  const rawToken = cookies?.[SESSION_COOKIE_NAME];

  if (typeof rawToken !== "string" || rawToken.trim().length === 0) {
    next(
      new AppError(
        401,
        "UNAUTHORIZED",
        "Debes iniciar sesión para acceder a este recurso."
      )
    );
    return;
  }

  let session: SessionPayload;
  try {
    session = verifySessionToken(rawToken);
  } catch (err) {
    next(err);
    return;
  }

  // Revalidación en BD: revoca acceso inmediato si la cuenta fue borrada o rechazada
  userRepository
    .findById(session.id)
    .then((dbUser) => {
      if (!dbUser) {
        next(
          new AppError(
            401,
            "UNAUTHORIZED",
            "Sesión inválida o cuenta eliminada."
          )
        );
        return;
      }
      if (dbUser.status !== "approved") {
        next(
          new AppError(
            403,
            dbUser.status === "pending" ? "ACCOUNT_PENDING" : "ACCOUNT_REJECTED",
            "Tu cuenta no cuenta con aprobación activa."
          )
        );
        return;
      }
      req.user = { id: dbUser.id, role: dbUser.role };
      next();
    })
    .catch(next);
};

export function requireRole(allowedRoles: readonly string[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(
        new AppError(
          401,
          "UNAUTHORIZED",
          "Debes iniciar sesión para acceder a este recurso."
        )
      );
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          403,
          "FORBIDDEN",
          "No cuentas con permisos suficientes para acceder a este recurso."
        )
      );
      return;
    }

    next();
  };
}
