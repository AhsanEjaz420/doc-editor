# AI workflow note

## Tools used

- **Devin (Cognition)** — an AI coding agent — for planning, implementation,
  verification commands and documentation drafting inside the terminal.
- **GitHub MCP integration** — used to verify the remote repository after
  pushing.

## Where AI materially sped up the work

- **Scaffolding and boilerplate**: project setup, Drizzle schema, route
  handlers with zod validation, server actions, and the Tiptap editor
  wiring were produced quickly and then hand-reviewed.
- **Test and verification scaffolding**: unit tests for the access rules,
  session-token signing and the import converters, plus a 12-case API smoke
  script, cost minutes rather than hours.
- **Documentation**: the architecture and AI-workflow notes were drafted
  from the actual code, keeping docs and implementation aligned.

## What was changed or rejected

| AI output | What I did | Why |
|---|---|---|
| Store editor content as Tiptap JSON | Kept **sanitized HTML** | One allowlist guards both imports and saves; Tiptap's schema re-parse is a second filter. |
| Last-write-wins saves | **Optimistic concurrency** (`version` + `baseVersion` → 409) | Same cost, but no silent overwrite when two people edit. |
| Full StarterKit defaults | **Disabled code, blockquote, strike, link, hr**; headings limited to H1–H3 | Anything the sanitizer strips would be silent data loss. |
| `cacheComponents`/`partialPrefetching` defaults | **Removed** | Every page is per-user and cookie-based; they add Suspense overhead for no benefit. |
| Supabase Auth | **Mocked account picker + HMAC cookie** | The brief allows simulated users; reviewers can switch accounts in seconds and there is no external auth dependency. |
| Client-side-only data access | **Server-enforced access on every read/write** | UI hiding is cosmetic; the server is the gate (404/403/401 semantics). |

## How correctness, UX and reliability were verified

- **Unit tests (Vitest)**: access-rule matrix for every role/action,
  session-token round-trip plus forged/tampered cookie cases, sanitizer
  stripping scripts/handlers/links, txt/md conversion and title selection,
  upload validation (extension, size, .docx signature).
- **API smoke script** (`scripts/verify/smoke-api.mjs`): exercises 401
  (no/forged session), 404 (stranger), 200 + version bump, 409 (stale
  version), 400 (bad body), 201 import, 400 bad type, and dashboard/doc-page
  rendering — runnable against localhost or the deployment.
- **Every step** passed `tsc --noEmit`, ESLint, `vitest run` and
  `next build` before being committed.

## Polish pass additions

- **Markdown export** via the official `@tiptap/markdown` extension
  (`editor.getMarkdown()` → client-side `.md` download); chosen over the paid
  Tiptap Pro exporter to keep the stack free.
- **Dashboard search + excerpts**: `htmlPreview()` strips stored HTML to a
  plain-text snippet; filtering happens client-side over the fetched list.
- **Remote-change notice**: `GET /api/documents/[id]` exposes the version
  for a 10 s visibility-gated poll; the banner is advisory so the 409 flow
  remains the authoritative conflict guard.
- **Playwright e2e suite** covering the full two-user flow plus import and
  denied access; kept out of `npm test` so unit tests stay fast.
- **Hardening**: server-side title validation on create, consistent
  error-redirect UX for share mutations, removal of unused dependencies.

## UI redesign ("Paper & Ink")

A full visual/UX pass guided by the `frontend-design` skill (installed
globally, not part of this repo): warm paper canvas tokens, Lora serif for
document content and display headings, deep blue accent, lucide icons,
keyboard-shortcut tooltips, a Google-Docs-style right slide-over share
panel, status pill with animated save dot, word-count footer, relative
timestamps, and template cards on the dashboard. All application logic —
autosave, access control, API contracts — was left untouched; the e2e
suite was updated where accessible names legitimately changed.

## What was not delegated

Scope cuts, the access model (404 vs 403), the version-check save model,
the auth trade-off, and final review of what the UI looks and feels like.
AI proposed; the decisions and verification stayed human-directed.
