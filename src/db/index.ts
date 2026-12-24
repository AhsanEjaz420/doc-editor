import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pgClient?: postgres.Sql;
};

function getClient(): postgres.Sql {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  }
  // prepare:false keeps the driver compatible with transaction-mode poolers
  // (Neon pooler, Supabase pooler). The client connects lazily on first query.
  globalForDb.pgClient ??= postgres(process.env.DATABASE_URL, { prepare: false });
  return globalForDb.pgClient;
}

export function getDb() {
  return drizzle(getClient(), { schema });
}

export { schema };
