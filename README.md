# Doc Editor

A lightweight, Google Docs–inspired collaborative document editor: create,
rename, rich-text edit, import files, autosave, and share documents with
owner / viewer / editor permissions.

## Features

- **Documents** — create, inline rename, edit, delete (owner only, confirmed), reopen
- **Rich text** — bold, italic, underline, headings H1–H3, bulleted and
  numbered lists, undo/redo
- **Autosave** — debounced (800 ms) with a visible *Unsaved changes / Saving…
  / Saved / Couldn't save · Retry* status; pending edits flush on tab hide/close
- **Conflict protection** — every save carries the document version; a stale
  save returns 409 and the editor locks with "Changed elsewhere · Reload"
  instead of silently overwriting
- **Remote-change notice** — the editor polls the document version; if
  someone else saved, a banner offers a reload without interrupting typing
- **Search + previews** — filter documents by title or content; each row
  shows a short plain-text excerpt
- **Markdown export** — download any document (even view-only) as `.md`
- **File import** — `.txt`, `.md`, `.docx` (≤ 2 MB) become new editable
  documents; headings, lists and inline marks are preserved where possible
- **Sharing** — owner shares with any user as *Can view* or *Can edit*,
  changes roles, removes access; dashboard separates **My documents** from
  **Shared with me**
- **Access control (server-side)** — no access → 404, wrong role → 403,
  no session → 401
- **Demo accounts** — seeded users, one-click sign-in, no password

## Stack

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 ·
Tiptap 3 · PostgreSQL (Neon) + Drizzle ORM · Vitest · Vercel

## Local setup

Requirements: Node.js 20+ and a PostgreSQL database (a free
[Neon](https://neon.tech) project works).

```bash
npm install
cp .env.example .env.local   # fill DATABASE_URL and SESSION_SECRET
npm run db:push              # create tables
npm run db:seed              # 3 demo users + a pre-shared welcome document
npm run dev                  # http://localhost:3000
```

`SESSION_SECRET`: any 32+ random characters, e.g.
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### Demo accounts (no password)

| Account | Email | What you'll see |
|---|---|---|
| Alex Morgan | alex@doceditor.test | Owns "Welcome to Doc Editor", shared with Sam |
| Sam Rivera | sam@doceditor.test | Same doc under **Shared with me** (can edit) |
| Jordan Lee | jordan@doceditor.test | Empty account — good for testing denied access |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | dev server / production build / production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright end-to-end suite (needs `.env.local`, seeded DB, and `npx playwright install chromium` once) |
| `npm run db:push` | Push schema directly (dev shortcut) |
| `npm run db:generate` / `db:migrate` | Generate / apply versioned SQL migrations (preferred for production) |
| `node scripts/verify/smoke-api.mjs <baseUrl> .env.local` | 12-case API smoke test |

## Project structure

```
src/
├── app/
│   ├── actions/          # server actions: auth, create/delete, share
│   ├── api/documents/    # PATCH document (autosave), POST import
│   ├── d/[id]/           # editor page
│   └── login/            # account picker
├── components/
│   ├── editor/           # Tiptap editor, toolbar, autosave, share dialog
│   └── dashboard/        # document lists, create/import/delete controls
├── db/                   # Drizzle schema + client (server-only)
└── lib/                  # access rules, session, sanitize, import, validation
```

See `ARCHITECTURE.md` for design decisions and `AI_WORKFLOW.md` for how the
project was built.

## Deployment

Deploys to Vercel (or any Node host): set `DATABASE_URL` and `SESSION_SECRET`
in the host's environment variables, run `npm run db:migrate` (versioned
migrations in `drizzle/`) once against the production database — or
`db:push` for a quick start — then `npm run db:seed`, then deploy.

## Known limitations

- Mocked auth (seeded accounts) — real auth is a deliberate scope cut
- No real-time co-editing; version checks + a remote-change banner prevent silent overwrites
- `.docx` import keeps structure/inline marks but drops images, tables, colours
- No comments or version history
