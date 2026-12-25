# AI workflow note

## How I work with AI tools

I treat AI coding agents as force multipliers, not autopilots. My workflow:

- **Right model for the right job** — fast/cheap models for boilerplate,
  scaffolding and test generation; heavier reasoning for architecture,
  access-control design and debugging subtle concurrency issues.
- **Tight feedback loops** — every change goes through `typecheck → lint →
  unit tests → build` before it is committed. Automated checks catch what
  review misses, every single time.
- **Agent context done properly** — persistent project notes (`README`,
  `ARCHITECTURE.md`, this file) plus repo-level agent instructions so every
  session starts with full context instead of re-discovery.
- **Hooks and guards** — git pre-commit discipline, CI-style verification
  scripts (`scripts/verify/smoke-api.mjs`), and end-to-end tests that run
  against the real stack, not mocks.
- **Human judgment stays on the decisions** — scope cuts, security trade-offs
  and UX calls are mine; AI proposes, I dispose.

## Tools used

- **Devin (Cognition)** — agentic coding assistant for implementation,
  refactoring, test scaffolding and docs, driven from the terminal.
- **GitHub MCP integration** — repository and deployment verification.
- **Vercel MCP integration** — project setup, environment variables and
  deployment monitoring.
- **Neon MCP integration** — database project management.

## Where AI materially sped up the work

- **Scaffolding and boilerplate**: project setup, Drizzle schema, route
  handlers with zod validation, server actions, and the Tiptap editor
  wiring were produced quickly and then hand-reviewed.
- **Test and verification scaffolding**: unit tests for the access rules,
  session-token signing and the import converters, plus a 14-case API smoke
  script, cost minutes rather than hours.
- **Documentation**: the architecture and AI-workflow notes were drafted
  from the actual code, keeping docs and implementation aligned.
- **UI redesign**: a full visual/UX pass guided by the `frontend-design`
  skill — warm paper canvas tokens, Lora serif for document content,
  keyboard-shortcut tooltips, slide-over share panel, animated save-status
  pill, relative timestamps, template cards. All application logic was left
  untouched and the e2e suite was updated where accessible names changed.

## What was changed or rejected

| AI output | What I did | Why |
|---|---|---|
| Store editor content as Tiptap JSON | Kept **sanitized HTML** | One allowlist guards both imports and saves; Tiptap's schema re-parse is a second filter. |
| Last-write-wins saves | **Optimistic concurrency** (`version` + `baseVersion` → 409) | Same cost, but no silent overwrite when two people edit. |
| Full StarterKit defaults | **Disabled code, blockquote, strike, link, hr**; headings limited to H1–H3 | Anything the sanitizer strips would be silent data loss. |
| `cacheComponents`/`partialPrefetching` defaults | **Removed** | Every page is per-user and cookie-based; they add Suspense overhead for no benefit. |
| Supabase Auth | **Mocked account picker + HMAC cookie with embedded expiry** | Demo accounts keep the review experience frictionless; the token is unforgeable and expires server-side. |
| Client-side-only data access | **Server-enforced access on every read/write** | UI hiding is cosmetic; the server is the gate (404/403/401 semantics). |
| Generic SaaS UI | **"Paper & Ink" redesign** | A document tool should feel like paper and ink — serif document type, warm canvas, purposeful accent — not a dashboard template. |

## How correctness, UX and reliability were verified

- **Unit tests (Vitest, 36)**: access-rule matrix for every role/action,
  session-token round-trip plus forged/tampered/expired cookie cases,
  sanitizer stripping scripts/handlers/links, txt/md conversion, docx list
  fidelity, upload validation (extension, size, .docx signature).
- **API smoke script** (`scripts/verify/smoke-api.mjs`): 14 cases covering
  401 (no/forged session), 404 (stranger), 200 + version bump, 409 (stale
  version), 400 (bad body), 201 import, 400 bad type, and page rendering —
  runnable against localhost or the live deployment.
- **Playwright e2e (6 tests)**: edit→save→reload, bold persistence,
  markdown export download, shared-doc editing as a second user, denied
  access for a third, `.txt` import.
- **Manual + agent-assisted review**: a structured critique pass over every
  UI component and API decision; real findings (broken share-role submit,
  docx list fidelity, missing security headers, non-expiring tokens) were
  fixed and re-verified.
- **Every change** passed `tsc --noEmit`, ESLint, `vitest run`,
  `next build` and the e2e suite before being committed and deployed.

## What was not delegated

Scope cuts, the access model (404 vs 403), the version-check save model,
the auth trade-off, and final review of what the UI looks and feels like.
AI proposed; the decisions and verification stayed human-directed.
