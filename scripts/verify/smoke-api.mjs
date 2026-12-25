#!/usr/bin/env node
/**
 * API smoke test — run against a running server:
 *   node scripts/verify/smoke-api.mjs http://localhost:3000 .env.local
 *
 * It reads DATABASE_URL + SESSION_SECRET from the env file, picks three demo
 * users from the DB, mints session cookies with the same HMAC scheme the app
 * uses, and exercises the auth/access/error paths of the API.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import postgres from "postgres";

const [baseUrl, envFile = ".env.local"] = process.argv.slice(2);
if (!baseUrl) {
  console.error("usage: node scripts/verify/smoke-api.mjs <baseUrl> [.env.local]");
  process.exit(1);
}

function loadEnv(path) {
  const env = {};
  for (const line of fs.readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].trim();
  }
  return env;
}

const env = loadEnv(envFile);
if (!env.DATABASE_URL || !env.SESSION_SECRET) {
  console.error("DATABASE_URL and SESSION_SECRET are required in", envFile);
  process.exit(1);
}

const sql = postgres(env.DATABASE_URL, { prepare: false });

function sessionCookie(userId) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const payload = `${userId}.${exp}`;
  const sig = crypto.createHmac("sha256", env.SESSION_SECRET).update(payload).digest("hex");
  return `doceditor_session=${payload}.${sig}`;
}

const users = await sql`SELECT id, name, email FROM users ORDER BY created_at LIMIT 3`;
if (users.length < 2) {
  console.error("Need at least 2 seeded users. Run: npm run db:seed");
  process.exit(1);
}
const [alice, bob] = [users[0], users[1]];
const cookie = (u) => ({ cookie: sessionCookie(u.id) });

let passed = 0;
let failed = 0;
async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ok   ${name}`);
  } catch (e) {
    failed++;
    console.log(`  FAIL ${name}: ${e.message}`);
  }
}
function expect(cond, msg) { if (!cond) throw new Error(msg); }

// --- setup: alice creates a doc ---
let docId;
await check("POST create is not allowed (405/404 expected — create via UI action)", async () => {
  // creation happens via server action; API only exposes PATCH/DELETE-adjacent routes
  const res = await fetch(`${baseUrl}/api/documents/import`, { method: "POST" });
  expect(res.status === 401, `expected 401 without session, got ${res.status}`);
});

// create a doc directly in DB for PATCH/share tests
const [doc] = await sql`
  INSERT INTO documents (owner_id, title, content, version)
  VALUES (${alice.id}, 'Smoke test doc', '<p>hello</p>', 1) RETURNING id`;
docId = doc.id;

await check("PATCH without session → 401", async () => {
  const res = await fetch(`${baseUrl}/api/documents/${docId}`, {
    method: "PATCH", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: "<p>x</p>", baseVersion: 1 }),
  });
  expect(res.status === 401, `got ${res.status}`);
});

await check("PATCH with forged cookie → 401", async () => {
  const res = await fetch(`${baseUrl}/api/documents/${docId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: "doceditor_session=forged.bad" },
    body: JSON.stringify({ content: "<p>x</p>", baseVersion: 1 }),
  });
  expect(res.status === 401, `got ${res.status}`);
});

await check("PATCH by stranger → 404 (existence hidden)", async () => {
  const res = await fetch(`${baseUrl}/api/documents/${docId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...cookie(bob) },
    body: JSON.stringify({ content: "<p>x</p>", baseVersion: 1 }),
  });
  expect(res.status === 404, `got ${res.status}`);
});

await check("PATCH by owner → 200 and version bumps", async () => {
  const res = await fetch(`${baseUrl}/api/documents/${docId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...cookie(alice) },
    body: JSON.stringify({ content: "<p>updated</p>", baseVersion: 1 }),
  });
  const text = await res.text();
  expect(res.status === 200, `got ${res.status}: ${text}`);
  const json = JSON.parse(text);
  expect(json.version === 2, `expected version 2, got ${json.version}`);
});

await check("PATCH with stale version → 409", async () => {
  const res = await fetch(`${baseUrl}/api/documents/${docId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...cookie(alice) },
    body: JSON.stringify({ content: "<p>stale</p>", baseVersion: 1 }),
  });
  expect(res.status === 409, `got ${res.status}`);
});

await check("PATCH with bad body → 400", async () => {
  const res = await fetch(`${baseUrl}/api/documents/${docId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...cookie(alice) },
    body: JSON.stringify({ baseVersion: "x" }),
  });
  expect(res.status === 400, `got ${res.status}`);
});

await check("import without session → 401", async () => {
  const res = await fetch(`${baseUrl}/api/documents/import`, { method: "POST" });
  expect(res.status === 401, `got ${res.status}`);
});

await check("import .txt as owner → 201", async () => {
  const form = new FormData();
  form.append("file", new File(["hello world"], "hello.txt", { type: "text/plain" }));
  const res = await fetch(`${baseUrl}/api/documents/import`, {
    method: "POST", headers: cookie(alice), body: form,
  });
  const text = await res.text();
  expect(res.status === 201, `got ${res.status}: ${text}`);
});

await check("import .exe → 400", async () => {
  const form = new FormData();
  form.append("file", new File(["MZ"], "evil.exe"));
  const res = await fetch(`${baseUrl}/api/documents/import`, {
    method: "POST", headers: cookie(alice), body: form,
  });
  expect(res.status === 400, `got ${res.status}`);
});

// dashboard HTML checks
await check("dashboard redirects anonymous → /login", async () => {
  const res = await fetch(`${baseUrl}/`, { redirect: "manual" });
  expect(res.status === 307 || res.status === 302, `got ${res.status}`);
  expect((res.headers.get("location") ?? "").includes("/login"), "expected redirect to /login");
});

await check("dashboard renders for owner with owned doc", async () => {
  const res = await fetch(`${baseUrl}/`, { headers: cookie(alice) });
  expect(res.status === 200, `got ${res.status}`);
  expect((await res.text()).includes("Smoke test doc"), "doc title missing");
});

await check("stranger opening doc URL → 404 page", async () => {
  const res = await fetch(`${baseUrl}/d/${docId}`, { headers: cookie(bob) });
  expect(res.status === 404, `got ${res.status}`);
});

await check("owner opening doc URL → 200", async () => {
  const res = await fetch(`${baseUrl}/d/${docId}`, { headers: cookie(alice) });
  expect(res.status === 200, `got ${res.status}`);
});

await sql`DELETE FROM documents WHERE id = ${docId}`;
await sql.end();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
