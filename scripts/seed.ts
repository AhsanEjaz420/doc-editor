/**
 * Seed demo users and a shared welcome document.
 * Run: npm run db:seed  (reads .env.local via dotenv-cli is not needed here —
 * we load it manually so the script works standalone too)
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";

import { documentShares, documents, users } from "../src/db/schema";

const DEMO_USERS = [
  { name: "Alex Morgan", email: "alex@doceditor.test" },
  { name: "Sam Rivera", email: "sam@doceditor.test" },
  { name: "Jordan Lee", email: "jordan@doceditor.test" },
];

const WELCOME_HTML =
  "<h1>Welcome to Doc Editor</h1>" +
  "<p>This document is shared with <strong>Sam Rivera</strong> as an editor. " +
  "Try typing — changes save automatically.</p>" +
  "<h2>What you can do</h2>" +
  "<ul><li>Create and rename documents from the dashboard</li>" +
  "<li>Format text with the toolbar: <strong>bold</strong>, <em>italic</em>, <u>underline</u>, headings and lists</li>" +
  "<li>Import <code>.txt</code>, <code>.md</code> or <code>.docx</code> files</li>" +
  "<li>Share documents with view or edit permissions</li></ul>" +
  "<p>Sign in as a different demo user to see the same document under " +
  "<em>Shared with me</em>.</p>";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set (check .env.local)");

  const client = postgres(url, { prepare: false });
  const db = drizzle(client);

  const userIds: string[] = [];
  for (const u of DEMO_USERS) {
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, u.email)).limit(1);
    if (existing[0]) {
      userIds.push(existing[0].id);
      continue;
    }
    const inserted = await db.insert(users).values(u).returning({ id: users.id });
    userIds.push(inserted[0].id);
  }

  const [ownerId, editorId] = userIds;
  const existingDoc = await db
    .select({ id: documents.id })
    .from(documents)
    .where(eq(documents.title, "Welcome to Doc Editor"))
    .limit(1);

  let docId = existingDoc[0]?.id;
  if (!docId) {
    const inserted = await db
      .insert(documents)
      .values({ ownerId, title: "Welcome to Doc Editor", content: WELCOME_HTML })
      .returning({ id: documents.id });
    docId = inserted[0].id;
    await db
      .insert(documentShares)
      .values({ documentId: docId, userId: editorId, role: "editor" })
      .onConflictDoNothing();
  }

  console.log("Seeded users:");
  for (const u of DEMO_USERS) console.log(`  ${u.name} <${u.email}>`);
  console.log(`Welcome document id: ${docId}`);
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
