# Submission contents

- `src/` — full application source (Next.js 16 App Router, TypeScript strict,
  Tailwind CSS 4, Tiptap 3, Drizzle ORM + PostgreSQL)
- `README.md` — features, local setup, scripts, deployment notes
- `ARCHITECTURE.md` — priorities, system design, data model, access control,
  save model, import pipeline, trade-offs
- `AI_WORKFLOW.md` — AI tools used, what was rejected, how correctness was
  verified
- `scripts/seed.ts` — seeds 3 demo users + a document pre-shared between two
  of them
- `scripts/verify/smoke-api.mjs` — 12-case API smoke test against any
  running deployment
- `e2e/` — Playwright suite covering edit→save→reload, bold persistence,
  markdown export, shared-doc access for a second user, denied access for a
  third, and `.txt` import (`npm run test:e2e`)
- Live product URL: https://doc-editor-phi-weld.vercel.app
- Walkthrough video URL: _added after recording_
- Demo accounts (seeded, no password):
  - Alex Morgan — `alex@doceditor.test` (owns the welcome doc)
  - Sam Rivera — `sam@doceditor.test` (welcome doc shared with edit access)
  - Jordan Lee — `jordan@doceditor.test` (empty account — good for testing
    denied access)

## What works end to end

- Create / rename / delete documents (delete is owner-only, confirmed)
- Rich-text editing: bold, italic, underline, H1–H3, bulleted + numbered
  lists, undo/redo
- Debounced autosave with visible status and flush on tab close
- Conflict protection: stale saves get 409 → "Changed elsewhere · Reload"
- File import: `.txt`, `.md`, `.docx` (≤ 4 MB) → new editable document
- Markdown export: download any document as `.md`
- Sharing: owner grants viewer/editor access, changes roles, removes access;
  dashboard separates "My documents" from "Shared with me"
- Server-side access control: 401/403/404 semantics on every route

## Intentionally deprioritized

- Real-time co-editing / presence (version check + remote-change banner prevents data loss instead)
- Real authentication (seeded demo accounts are a deliberate scope cut)
- Comments, version history, images/tables in the editor
- `.docx` import drops images, tables and colours by design
