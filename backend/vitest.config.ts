import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    fileParallelism: false,
    env: {
      NODE_ENV: "test",
      PORT: "4099",
      DATABASE_URL: "file:./test.db",
      JWT_SECRET: "test_only_secret_key_for_estudio_kaizen_2026_min_32_chars",
      JWT_EXPIRES_MINUTES: "30",
      CORS_ALLOWED_ORIGINS: "http://localhost:4321",
      RATE_LIMIT_AUTH_PER_MINUTE: "100",
      GOOGLE_CLIENT_ID: "",
    },
  },
});
