# Architecture

## What was prioritized and why

1. **A trustworthy editing loop.** Typing, formatting, autosave, reload and
   getting the same document back is the core of the product. The save model
   got the most care: debounced, serial saves, visible status, flush on tab
   hide/close, and a version check so two people cannot silently overwrite
   each other.
2. **Access control that is real, not cosmetic.** Sharing only means something
   if the server enforces it. Every document read and write goes through one
   function, `getDocumentFor(userId, docId, action)`, backed by a small pure
   rule table (`src/lib/access.ts`) that is unit-tested.
3. **A build a reviewer can test in a minute.** Seeded demo accounts with a
   one-click sign-in and a seeded document already shared between two users.

Deliberately not built: real-time co-editing/presence, real authentication,
comments, version history. See README for the cut list.

## System

```mermaid
flowchart LR
  subgraph Browser
    L[/login: account picker/]
    D[/dashboard: server-rendered/]
    E[Editor: Tiptap + useAutosave]
    S[Share dialog]
    U[Import button]
  end
  subgraph Next.js on Vercel
    SA[Server actions: login, logout, create, delete, share]
    RSC[Server components: page reads]
    API[Route handlers: PATCH doc, POST import]
    AUTH[lib/session: HMAC cookie]
    ACL[lib/access: resolveAccess + can]
    DATA[lib/documents: all document queries]
    IMP[lib/import: validate, convert, sanitize]
  end
  DB[(Neon Postgres)]
  L --> SA --> AUTH
  D --> RSC --> DATA
  E -- PATCH title/content + baseVersion --> API
  S -- server actions --> SA
  U -- multipart file --> API
  API --> AUTH
  API --> IMP
  API --> DATA --> ACL
  DATA --> DB
```

Rule: only `src/lib/documents.ts` and `src/lib/users.ts` talk to the database,
and every document function takes the acting `userId` and checks access first.

## Data model

| Table | Columns |
|---|---|
| `users` | `id uuid PK`, `name`, `email UNIQUE`, `created_at` |
| `documents` | `id uuid PK`, `owner_id → users`, `title` (1–120 chars), `content` (sanitized HTML), `version int`, `created_at`, `updated_at` |
| `document_shares` | `(document_id → documents ON DELETE CASCADE, user_id → users)` PK, `role ('viewer' \| 'editor')`, `created_at` |

## Access control

```ts
resolveAccess(ownerId, shareRole, userId) // 'owner' | 'editor' | 'viewer' | null
can(access, action)                       // owner: read/write/share/delete · editor: read/write · viewer: read
```

- **No access → 404**, so a URL never reveals that a document exists.
- **Insufficient role → 403** (editor trying to share/delete, viewer saving).
- **No session → 401** from the API, redirect to `/login` for pages.
- The UI hides controls the user cannot use (Share, Delete, toolbar for
  viewers), but the server is the gate.
- Sessions are `userId.hmacSHA256(userId)` in an httpOnly cookie. Auth is
  mocked (no passwords), but the cookie cannot be forged by editing it —
  covered by unit tests.

## Save model

- Edits mark the document dirty. 800 ms after the last change, one `PATCH` is
  sent. While it is in flight, further edits queue and go out right after —
  requests never overlap.
- Content is serialized (`editor.getHTML()`) only at send time.
- Each `PATCH` carries `baseVersion`. The update is
  `… WHERE id = $id AND version = $baseVersion` with `version + 1`. Zero rows
  updated → **409**, and the UI shows "Changed elsewhere · Reload", stops
  autosaving and locks the editor so nothing typed afterwards is lost.
- On `visibilitychange: hidden` and `pagehide`, pending edits flush with
  `fetch(…, { keepalive: true })`, falling back to a normal request above the
  64 KB keepalive limit.
- Separately, `useRemoteVersion` polls `GET /api/documents/[id]` every 10 s
  (only while the tab is visible). When the server version is newer than the
  local autosave version, a banner offers a reload — editing continues and
  the 409 flow still guards the next save.

## Dashboard

`listOwned`/`listSharedWith` return each document's stored HTML; the server
renders a plain-text excerpt via `htmlPreview()` (strip tags, decode
entities, collapse whitespace, truncate to 160 chars) instead of querying a
denormalized column. The list itself is a client component so a search box
can filter titles and excerpts without a round trip.

## Content format

Documents store **sanitized HTML**, not Tiptap JSON.

- The import pipeline is simply file → HTML → sanitize → store, with no
  server-side ProseMirror. One sanitizer allowlist guards every write.
- Tiptap re-parses through its schema on load, a second filter.
- The allowlist (`p, br, h1–h3, strong, em, u, ul, ol, li`) mirrors the
  editor schema exactly: StarterKit is configured with `heading.levels:
  [1,2,3]` and code/blockquote/strike/link/hr disabled, so nothing a user
  types is silently dropped on save.

## Import pipeline

`POST /api/documents/import` (multipart) → `validateUpload` checks extension
(`.txt/.md/.docx`), non-empty, ≤ 2 MB, and the `.docx` ZIP signature →
converters (`plainTextToHtml`, `marked`, `mammoth`) →
`sanitizeDocumentHtml` → new document owned by the uploader. Title comes from
the first H1, else the filename. Imports always create a new document; an
existing one is never overwritten.

- `@tiptap/markdown` adds `editor.getMarkdown()`; the Export button downloads
  that as `<title>.md`. Available to viewers too — it is a read operation.

## Trade-offs and known limits

- Mocked auth: anyone can pick any seeded account. Acceptable for this scope;
  a real deployment would add Supabase Auth or passwords.
- No real-time collaboration: the version check prevents silent data loss,
  but two editors still overwrite each other after a manual reload.
- `.docx` import keeps headings, lists, bold/italic/underline where mammoth
  surfaces them; images, tables and colours are dropped by design.
- No separate dev/prod databases — one Neon project for both.
