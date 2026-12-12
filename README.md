# Flux

A full-stack collaborative workspace and task management platform featuring real-time Kanban boards, role-based access control via PostgreSQL Row-Level Security (RLS), and Gemini AI-native workflows (task drafting, subtask breakdown, and thread summarization).

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Client (`client/`)** | Next.js 16 (App Router), React, TypeScript, Tailwind CSS v4, TanStack Query, `@supabase/ssr` & Realtime, Lucide Icons |
| **Server (`server/`)** | Node.js, Express 5, TypeScript, Zod, Helmet, Morgan, `express-rate-limit` |
| **Database & Auth** | Supabase (PostgreSQL, Auth, Realtime, Row-Level Security, `SECURITY DEFINER` RPCs) |
| **AI** | Google Gemini API (`@google/genai`) |

## Project Structure

```text
Flux/
├── client/                         # Next.js 16 App Router frontend
│   ├── src/
│   │   ├── app/                    # App Router pages, nested layouts & icon.svg
│   │   ├── components/ui/          # Shared obsidian UI primitives (Logo, Button, Badge, Modal, Drawer)
│   │   ├── features/               # Domain-mirrored feature modules (api, components, hooks, types)
│   │   │   ├── auth/
│   │   │   ├── workspaces/
│   │   │   ├── ai/
│   │   │   ├── comments/
│   │   │   ├── projects/
│   │   │   ├── tasks/
│   │   │   └── profiles/
│   │   ├── lib/
│   │   │   ├── supabase/           # Browser & SSR Supabase clients
│   │   │   ├── api-client.ts       # Authenticated Express fetch wrapper
│   │   │   ├── query-keys.ts       # Centralized TanStack Query cache keys
│   │   │   └── cn.ts               # Tailwind class merge helper
│   │   ├── providers/              # Client-side context & TanStack Query providers
│   │   ├── types/                  # Shared API & domain TypeScript definitions
│   │   └── proxy.ts                # Session refresh & protected route guard
│   └── .env.example
└── server/                         # Express 5 + TypeScript REST API
    ├── src/
    │   ├── config/                 # Zod env validation & Supabase clients
    │   ├── database/migrations/    # SQL schema, triggers, and RLS policies
    │   ├── middlewares/            # Auth, Zod validation, global error handler
    │   ├── modules/                # Feature modules (workspaces, projects, tasks, ai, comments, etc.)
    │   └── utils/                  # Custom ApiError & shared helpers
    └── .env.example
```

## Module Ownership & Architecture

Both the Express backend (`server/src/modules/`) and Next.js frontend (`client/src/features/`) follow identical domain boundaries to keep parallel development isolated:

| Domain Modules | Frontend Routes & Features | Core Capabilities |
| :--- | :--- | :--- |
| **`auth`, `workspaces`, `members`, `invitations`, `ai`, `comments`** | `/`, `/login`, `/register`, `/invitations/[token]`, `/workspaces`, `/workspaces/[workspaceId]/members`, `/workspaces/[workspaceId]/ai-history` | Email/OAuth onboarding, workspace switcher & shell, RBAC member/invite management, task comments, and Gemini AI (`draft-task`, `breakdown`, `summarize`, audit history) |
| **`projects`, `tasks`, `subtasks`, `profiles`** | `/workspaces/[workspaceId]`, `/workspaces/[workspaceId]/projects/[projectId]`, `/settings/profile` | Project sidebar & creation, Kanban/List views, real-time task sync, task detail drawer, subtask checklists, and user profile settings |

## Local Setup

### Prerequisites
- Node.js (v20+)
- Access to the shared **Flux** Supabase project (Developer role)
- Shared Gemini API key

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
- **`server/.env`**: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `GOOGLE_GENERATIVE_AI_API_KEY`.
- **`client/.env.local`**: `NEXT_PUBLIC_API_BASE_URL` (`http://localhost:3003/api`), `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

*(Do not commit `.env` or `.env.local` files.)*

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
1. `01_tables_and_indexes.sql` — Core tables, enums, foreign keys, and indexes
2. `02_triggers.sql` — Automated profile creation and timestamp updates
3. `03_rls_policies.sql` — Row-Level Security policies and RPC functions across all tables

## Team Workflow

1. Pull the latest `main` before starting new work.
2. Create a scoped feature branch: `git checkout -b feat/client-<module>` or `git checkout -b feat/server-<module>` (e.g., `feat/client-workspaces`).
3. Keep shared query keys in `client/src/lib/query-keys.ts` updated whenever adding cross-feature cache invalidations.
4. Open a Pull Request into `main` once tested locally.