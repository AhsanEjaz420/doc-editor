"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { SESSION_COOKIE } from "@/lib/session";
import { createSessionToken } from "@/lib/session-token";
import { idSchema } from "@/lib/validation";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

export async function login(formData: FormData) {
  const userId = String(formData.get("userId") ?? "");
  const parsed = idSchema.safeParse(userId);
  if (!parsed.success) redirect("/login?error=pick");

  const rows = await getDb()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);
  if (!rows[0]) redirect("/login?error=pick");

  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: THIRTY_DAYS,
  });
  redirect("/");
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}
