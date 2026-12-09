# ShivAstro – Celestial Astrology / शिव एस्ट्रो – दिव्य ज्योतिष

A production-ready bilingual (Hindi default `/hi`, English `/en`) Vedic astrology consultation, sacred books, certified gemstone shop, blog, and admin platform.

## Monorepo Layout

```text
shiv-astro/
  web/        Next.js 14 (App Router, TypeScript, Tailwind CSS, next-intl)
  server/     Express (TypeScript), Prisma ORM, MySQL 8, Multer uploads
  assets/     Logos and hero video
```

## Setup Steps

1. **Create MySQL 8 database**
   ```sql
   CREATE DATABASE shivastro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. **Configure `server/.env`**
   ```bash
   cd server
   cp .env.example .env
   # Update DATABASE_URL, JWT_SECRET, SIGNED_URL_SECRET, GEMINI_API_KEY, and WHATSAPP_* values
   ```

3. **Install, migrate, and seed the backend**
   ```bash
   cd server
   npm install
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

4. **Install and run `web` and `server`**
   - Terminal 1 (API on `http://localhost:4000`):
     ```bash
     cd server
     npm run dev
     ```
   - Terminal 2 (Web on `http://localhost:3000`):
     ```bash
     cd web
     npm install
     npm run dev
     ```

5. **Admin Panel**
   - Visit `http://localhost:3000/admin`
   - Default seeded admin credentials come from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` (`admin@shivastro.in` / `ChangeMe123!`).
