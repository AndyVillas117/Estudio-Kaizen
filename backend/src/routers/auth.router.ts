import { Router, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";
import {
  requireAuth,
  SESSION_COOKIE_NAME,
} from "../middlewares/auth.middleware.js";
import {
  googleAuthSchema,
  loginSchema,
  registerSchema,
} from "../schemas/auth.schema.js";
import { authService } from "../services/auth.service.js";
import { asyncHandler } from "../utils/async-handler.js";

export const authRouter = Router();

const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: env.RATE_LIMIT_AUTH_PER_MINUTE,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: {
        code: "RATE_LIMITED",
        message:
          "Demasiados intentos de autenticación. Por favor espera un minuto e inténtalo de nuevo.",
      },
    });
  },
});

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: env.JWT_EXPIRES_MINUTES * 60 * 1000,
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
}

authRouter.post(
  "/register",
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const input = registerSchema.parse(req.body);
    const { user, pendingApproval } = await authService.register(input);
    res.status(201).json({
      user,
      pendingApproval,
      message:
        "Tu solicitud de cuenta fue enviada. El administrador de Estudio Kaizen aprobará tu acceso pronto.",
    });
  })
);

authRouter.post(
  "/login",
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const { user, token } = await authService.login(input);
    setSessionCookie(res, token);
    res.status(200).json({ user });
  })
);

authRouter.post(
  "/google",
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const input = googleAuthSchema.parse(req.body);
    const { user, token } = await authService.loginWithGoogle(input.credential);
    setSessionCookie(res, token);
    res.status(200).json({ user });
  })
);

authRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.status(200).json({ ok: true });
});

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await authService.getCurrentUser(req.user!.id);
    res.status(200).json({ user });
  })
);
