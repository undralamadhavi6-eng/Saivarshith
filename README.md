# BioVerse — HUMAN MAP

An interactive 3D human anatomy atlas, medical encyclopedia, clinical learning academy, and AI medical study assistant built with React, TypeScript, Three.js, Express, PostgreSQL (Drizzle ORM), Firebase, and Supabase Auth.

## Features

- **Interactive 3D Human Body & Organ Explorer** (`/`, `/human-map`, `/organs/:slug`) with procedural Three.js anatomical models, layer controls, and anatomical labels
- **Organ Comparison, Body Systems & Medical Specialties** (`/comparison`, `/systems/:slug`, `/specialties/:slug`)
- **Healthy Habits, Clinical Academy & Video Library** (`/healthy-habits`, `/academy`, `/videos`)
- **AI Medical Tutor Drawer** powered server-side by Gemini (`@google/genai`)
- **Authentication & Admin Studio** (`/login`, `/register`, `/account`, `/admin`) supporting Firebase Auth and Supabase Auth with PostgreSQL-backed profiles and CMS settings

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Three.js, Lucide Icons
- **Backend:** Node.js, Express (`server.ts`), `tsx`
- **Database & Auth:** Drizzle ORM + PostgreSQL (`pg`), Firebase Admin SDK / Web SDK, Supabase Auth
- **AI:** `@google/genai` (server-side proxy in `server.ts`)

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   # or: bun install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Fill in the values in `.env`:
   - `GEMINI_API_KEY` — Gemini API key (server-side only)
   - `APP_URL` — Public/local app URL (e.g. `http://localhost:3000`)
   - `ADMIN_EMAIL` — Email authorized for `/admin`
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` — Supabase project URL and public anon key (optional if using Firebase Auth)
   - `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` — PostgreSQL connection details (optional; app runs with built-in defaults if DB is not connected)

3. **Run in development**

   ```bash
   npm run dev
   ```

   App and API run together on `http://localhost:3000`.

4. **Type-check & production build**

   ```bash
   npm run lint
   npm run build
   npm start
   ```

## Push to GitHub

If you downloaded this repository archive (already initialized on branch `main`):

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
