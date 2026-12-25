import "server-only";

import { and, asc, desc, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { getDb, schema } from "@/db";
import { can, resolveAccess, type Access, type Action, type ShareRole } from "./access";
import { ForbiddenError, HttpError, NotFoundError } from "./errors";
import { idSchema } from "./validation";

const { documents, documentShares, users } = schema;

/**
 * The single gate for document access. Every page and route handler that
 * touches a document goes through here:
 *   - malformed id or no access  → 404 (existence is never revealed)
 *   - access but wrong role      → 403
 */
export async function getDocumentFor(userId: string, docId: string, action: Action) {
  if (!idSchema.safeParse(docId).success) throw new NotFoundError();

  const owner = alias(users, "owner");
  const rows = await getDb()
    .select({
      id: documents.id,
      ownerId: documents.ownerId,
      ownerName: owner.name,
      title: documents.title,
      content: documents.content,
      version: documents.version,
      updatedAt: documents.updatedAt,
      shareRole: documentShares.role,
    })
    .from(documents)
    .innerJoin(owner, eq(owner.id, documents.ownerId))
    .leftJoin(
      documentShares,
      and(eq(documentShares.documentId, documents.id), eq(documentShares.userId, userId)),
    )
    .where(eq(documents.id, docId))
    .limit(1);

  const row = rows[0];
  if (!row) throw new NotFoundError();
  const access = resolveAccess(row.ownerId, row.shareRole, userId);
  if (!access) throw new NotFoundError();
  if (!can(access, action)) throw new ForbiddenError();
  return { doc: row, access };
}

export type DocumentWithAccess = Awaited<ReturnType<typeof getDocumentFor>>;

/**
 * Plain-text preview computed in Postgres: strips tags and entities and
 * collapses whitespace, so dashboards never ship full document bodies.
 */
const excerptSql = sql<string>`left(regexp_replace(regexp_replace(regexp_replace(${documents.content}, '<[^>]*>', ' ', 'g'), '&[a-zA-Z#][a-zA-Z0-9]*;', ' ', 'g'), '[[:space:]]+', ' ', 'g'), 400)`;

export async function listOwned(userId: string) {
  return getDb()
    .select({
      id: documents.id,
      title: documents.title,
      excerpt: excerptSql,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .where(eq(documents.ownerId, userId))
    .orderBy(desc(documents.updatedAt));
}

export async function listSharedWith(userId: string) {
  return getDb()
    .select({
      id: documents.id,
      title: documents.title,
      excerpt: excerptSql,
      updatedAt: documents.updatedAt,
      ownerName: users.name,
      role: documentShares.role,
    })
    .from(documentShares)
    .innerJoin(documents, eq(documents.id, documentShares.documentId))
    .innerJoin(users, eq(users.id, documents.ownerId))
    .where(eq(documentShares.userId, userId))
    .orderBy(desc(documents.updatedAt));
}

export async function createDocument(
  ownerId: string,
  input: { title?: string; content?: string } = {},
) {
  const rows = await getDb()
    .insert(documents)
    .values({
      ownerId,
      title: input.title ?? "Untitled document",
      content: input.content ?? "",
    })
    .returning({ id: documents.id });
  return rows[0];
}

/**
 * Optimistic concurrency: the write only lands if nobody saved since
 * `baseVersion`. Zero updated rows → 409 instead of a silent overwrite.
 */
export async function updateDocument(
  userId: string,
  docId: string,
  patch: { title?: string; content?: string; baseVersion: number },
) {
  await getDocumentFor(userId, docId, "write");
  const rows = await getDb()
    .update(documents)
    .set({
      ...(patch.title !== undefined && { title: patch.title }),
      ...(patch.content !== undefined && { content: patch.content }),
      version: sql`${documents.version} + 1`,
      updatedAt: sql`now()`,
    })
    .where(and(eq(documents.id, docId), eq(documents.version, patch.baseVersion)))
    .returning({ version: documents.version, updatedAt: documents.updatedAt });

  if (rows.length === 0) {
    const current = await getDocumentFor(userId, docId, "read");
    throw new HttpError(409, "This document was changed elsewhere. Reload to get the latest version.", {
      currentVersion: current.doc.version,
    });
  }
  return rows[0];
}

export async function deleteDocument(userId: string, docId: string) {
  await getDocumentFor(userId, docId, "delete");
  await getDb().delete(documents).where(eq(documents.id, docId));
}

export async function listShares(docId: string) {
  return getDb()
    .select({
      userId: users.id,
      name: users.name,
      email: users.email,
      role: documentShares.role,
    })
    .from(documentShares)
    .innerJoin(users, eq(users.id, documentShares.userId))
    .where(eq(documentShares.documentId, docId))
    .orderBy(asc(users.name));
}

export async function addShare(ownerId: string, docId: string, targetUserId: string, role: ShareRole) {
  const { doc } = await getDocumentFor(ownerId, docId, "share");
  if (targetUserId === doc.ownerId) {
    throw new HttpError(400, "You already own this document.");
  }

  const target = await getDb()
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, targetUserId))
    .limit(1);
  if (!target[0]) throw new HttpError(404, "User not found.");

  const inserted = await getDb()
    .insert(documentShares)
    .values({ documentId: docId, userId: targetUserId, role })
    .onConflictDoNothing()
    .returning({ userId: documentShares.userId });
  if (inserted.length === 0) {
    throw new HttpError(409, `Already shared with ${target[0].name}.`);
  }

  return listShares(docId);
}

export async function updateShareRole(ownerId: string, docId: string, targetUserId: string, role: ShareRole) {
  await getDocumentFor(ownerId, docId, "share");
  if (!idSchema.safeParse(targetUserId).success) throw new NotFoundError("User not found.");
  const rows = await getDb()
    .update(documentShares)
    .set({ role })
    .where(and(eq(documentShares.documentId, docId), eq(documentShares.userId, targetUserId)))
    .returning({ userId: documentShares.userId });
  if (rows.length === 0) throw new NotFoundError("Share not found.");
  return listShares(docId);
}

export async function removeShare(ownerId: string, docId: string, targetUserId: string) {
  await getDocumentFor(ownerId, docId, "share");
  if (!idSchema.safeParse(targetUserId).success) throw new NotFoundError("User not found.");
  await getDb()
    .delete(documentShares)
    .where(and(eq(documentShares.documentId, docId), eq(documentShares.userId, targetUserId)));
  return listShares(docId);
}

export type { Access };
