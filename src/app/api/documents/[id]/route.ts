import { NextResponse } from "next/server";

import { getDocumentFor, updateDocument } from "@/lib/documents";
import { HttpError } from "@/lib/errors";
import { withUser } from "@/lib/http";
import { sanitizeDocumentHtml } from "@/lib/sanitize";
import { MAX_CONTENT_CHARS, updateDocumentSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Ctx = RouteContext<"/api/documents/[id]">;

// Lightweight version probe for the editor's remote-change notice.
export const GET = withUser<Ctx>(async (userId, _req, ctx) => {
  const { id } = await ctx.params;
  const { doc } = await getDocumentFor(userId, id, "read");
  return NextResponse.json(
    { version: doc.version, updatedAt: doc.updatedAt },
    { headers: { "Cache-Control": "no-store" } },
  );
});

export const PATCH = withUser<Ctx>(async (userId, req, ctx) => {
  const { id } = await ctx.params;
  const body = updateDocumentSchema.parse(await req.json());

  let content: string | undefined;
  if (body.content !== undefined) {
    if (body.content.length > MAX_CONTENT_CHARS) {
      throw new HttpError(413, "Document is too large to save.");
    }
    content = sanitizeDocumentHtml(body.content);
  }

  const saved = await updateDocument(userId, id, {
    title: body.title,
    content,
    baseVersion: body.baseVersion,
  });
  return NextResponse.json(saved);
});
