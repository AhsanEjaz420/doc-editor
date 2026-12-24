import "server-only";

import { eq } from "drizzle-orm";

import { getDb, schema } from "@/db";

export async function listUsers() {
  return getDb()
    .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email })
    .from(schema.users)
    .orderBy(schema.users.name);
}

export async function getUserById(id: string) {
  const rows = await getDb()
    .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email })
    .from(schema.users)
    .where(eq(schema.users.id, id))
    .limit(1);
  return rows[0] ?? null;
}
