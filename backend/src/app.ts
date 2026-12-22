import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { env } from "./config/env.js";
import { ensureDatabaseReady } from "./db/prisma.js";
import { AppError } from "./errors/app-error.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { adminRouter } from "./routers/admin.router.js";
import { authRouter } from "./routers/auth.router.js";
import { consultationsRouter } from "./routers/consultations.router.js";
import { healthRouter } from "./routers/health.router.js";
import { profileRouter } from "./routers/profile.router.js";

const MUTATING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  // Cabeceras de seguridad estrictas anti-clickjacking, anti-MIME sniffing y anti-spoofing
  app.use(
    helmet({
      frameguard: { action: "deny" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      hsts:
        env.NODE_ENV === "production"
          ? { maxAge: 31536000, includeSubDomains: true, preload: true }
          : false,
    })
  );

  app.use(
    cors({
      origin: [...env.corsAllowedOrigins],
      credentials: true,
    })
  );

  // Protección anti-CSRF por verificación de cabecera Origin en peticiones mutadoras
  const allowedOriginSet = new Set(env.corsAllowedOrigins);
  app.use((req, _res, next) => {
    if (MUTATING_METHODS.has(req.method)) {
      const origin = req.headers.origin;
      if (typeof origin === "string" && !allowedOriginSet.has(origin)) {
        next(
          new AppError(
            403,
            "CSRF_ORIGIN_DENIED",
            "Origen de solicitud no autorizado."
          )
        );
        return;
      }
    }
    next();
  });

  // Rate limit global para soportar tráfico concurrente y frenar inundaciones/DoS
  if (env.NODE_ENV !== "test") {
    app.use(
      "/api/v1",
      rateLimit({
        windowMs: 60 * 1000,
        limit: env.RATE_LIMIT_GLOBAL_PER_MINUTE,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        handler: (_req, res) => {
          res.status(429).json({
            error: {
              code: "RATE_LIMITED",
              message:
                "Demasiadas solicitudes en poco tiempo. Espera unos segundos e inténtalo de nuevo.",
            },
          });
        },
      })
    );
  }

  app.use(express.json({ limit: "32kb" }));
  app.use(cookieParser());

  app.use((_req, _res, next) => {
    ensureDatabaseReady()
      .then(() => next())
      .catch(next);
  });

  app.get("/", (_req, res) => {
    res.json({
      service: "Estudio Kaizen API",
      status: "ok",
      health: "/api/v1/health",
      frontend: env.corsAllowedOrigins[0] ?? "http://localhost:4321",
    });
  });

  app.use("/api/v1/health", healthRouter);
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/profile", profileRouter);
  app.use("/api/v1/consultations", consultationsRouter);
  app.use("/api/v1/admin", adminRouter);

  app.use((_req, _res, next) => {
    next(new AppError(404, "NOT_FOUND", "Endpoint no encontrado."));
  });

  app.use(errorHandler);

  return app;
}
