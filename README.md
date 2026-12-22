# Estudio Kaizen (`002-studio-kaizen`)

Plataforma web multipágina y de cuentas estudiantiles para **Estudio Kaizen** (`@estudiokaizen7`): catálogo de servicios académicos y ofimática (tesis, informes de pasantías, Excel, diapositivas creativas sin IA y edición audiovisual), registro/inicio de sesión (email + contraseña y Google OAuth), historial de servicios consultados y asistente interactivo guiado de **Huhu** hacia WhatsApp.

## Arquitectura (`projects/002-studio-kaizen/`)

- `frontend/` — **Astro 5 + React 19 + TypeScript estricto + Tailwind CSS v4** (puerto `4321`)
- `backend/` — **Node.js + Express + TypeScript + Zod + Prisma + SQLite** (puerto `4000`)

## Configuración rápida en desarrollo

1. **Backend (`backend/`):**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```

2. **Frontend (`frontend/`):**
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

## Variables de entorno requeridas (sin secretos en el repositorio)

- Revisa `backend/.env.example` (`JWT_SECRET`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `GOOGLE_CLIENT_ID`).
- Revisa `frontend/.env.example` (`PUBLIC_API_URL`, `PUBLIC_WHATSAPP_NUMBER`, `PUBLIC_GOOGLE_CLIENT_ID`, `PUBLIC_SITE_URL`).
