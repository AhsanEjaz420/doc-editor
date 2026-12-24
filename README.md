# doc-editor — Collaborative Document Editor

A Google Docs–inspired document editor: create, rename, rich-text edit, import
files, autosave, and share documents with owner/viewer/editor permissions.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4**
- **Tiptap 3** rich-text editor
- **PostgreSQL** via **Drizzle ORM** (Supabase or Neon as managed providers)
- **Supabase** for managed auth; zod validation; sanitize-html
- **Vitest** for unit tests

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL and SESSION_SECRET
npm run db:push              # create tables (requires DATABASE_URL)
npm run dev                  # http://localhost:3000
```

A database is only required once persistence features are implemented; the
scaffold itself builds and runs without credentials.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Vitest unit tests |
| `npm run db:push` | Push Drizzle schema to the database |
| `npm run db:generate` | Generate SQL migrations |

## Architecture

```
src/
├── app/                  # App Router pages + API route handlers
│   ├── d/[id]/           # document editor page
│   └── api/documents/    # create/read/update/delete, shares, import
├── components/
│   ├── editor/           # Tiptap editor, toolbar, autosave hook
│   └── dashboard/        # owned / shared-with-me document lists
├── db/                   # Drizzle schema + client (server-only)
└── lib/                  # access rules, sanitization, import, session, validation
```

## Design decisions

- Documents store **sanitized HTML**; the sanitizer allowlist mirrors the
  editor schema exactly so nothing is silently dropped on save.
- Saves use **optimistic concurrency** (`version` + `baseVersion` → 409)
  rather than silent last-write-wins.
- Access control is enforced **server-side** on every read and write:
  no access → 404, insufficient role → 403, no session → 401.
- Autosave is debounced and serialized, flushed on tab hide/close.

## Deployment

Deployable to Vercel or Netlify (Next.js). Set the environment variables from
`.env.example` in the host's dashboard.
