# Flux

A full-stack collaborative workspace and task management platform featuring real-time Kanban boards, role-based access control via PostgreSQL Row-Level Security (RLS), and Gemini AI integration.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Client (`client/`)** | Next.js, TypeScript, Supabase Auth & Realtime |
| **Server (`server/`)** | Node.js, Express 5, TypeScript, Zod, Helmet, Morgan, `express-rate-limit` |
| **Database & Auth** | Supabase (PostgreSQL, Auth, Realtime, Row-Level Security) |
| **AI** | Google Gemini API (`@google/genai`) |

## Project Structure

```text
Flux/
├── client/                       # Next.js frontend
│   └── .env.example
└── server/                       # Express 5 + TypeScript REST API
    ├── src/
    │   ├── config/               # Zod env validation & Supabase clients
    │   ├── database/migrations/  # SQL schema, triggers, and RLS policies
    │   ├── middlewares/          # Auth, Zod validation, global error handler
    │   ├── modules/              # Feature modules (workspaces, projects, tasks, etc.)
    │   └── utils/                # Custom ApiError & shared helpers
    └── .env.example
```

## Local Setup

### Prerequisites
* Node.js (v20+)
* Access to the shared **Flux** Supabase project (Developer role)
* Shared Gemini API key

### 1. Clone & Install Dependencies
```bash
git clone <your-repo-url>
cd Flux

cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables
Copy the example templates from the project root:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env.local
```

Fill in the keys from the shared **Flux** Supabase dashboard (**Connect** button or **Project Settings → API Keys**):
* **`server/.env`**: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (Publishable key), and `GOOGLE_GENERATIVE_AI_API_KEY`.
* **`client/.env.local`**: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

*(Never commit `.env` or `.env.local` files.)*

### 3. Run Locally
Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Express API (http://localhost:3003)
cd server
npm run dev

# Terminal 2 — Next.js App (http://localhost:3000)
cd client
npm run dev
```

Verify the backend and Supabase connection:
```bash
curl http://localhost:3003/api/health
```

## Database Migrations

The database schema is versioned in `server/src/database/migrations/` and applied in order:
1. `01_tables_and_indexes.sql` — 9 core tables, enums, and indexes
2. `02_triggers.sql` — Automated profile creation and timestamp updates
3. `03_rls_policies.sql` — Row-Level Security policies across all tables

## Team Workflow

1. Pull the latest `main` before starting new work.
2. Create a feature branch: `git checkout -b feat/<module-name>` (e.g., `feat/workspaces`).
3. Open a Pull Request into `main` once tested locally.