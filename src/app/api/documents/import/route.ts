import { NextResponse } from "next/server";

import { createDocument } from "@/lib/documents";
import { importFile } from "@/lib/import/convert";
import { MAX_UPLOAD_BYTES } from "@/lib/import/limits";
import { withUser } from "@/lib/http";

export const runtime = "nodejs";

/**
 * POST /api/documents/import — multipart form with field `file`.
 * The import always creates a NEW document owned by the uploader; an
 * existing document is never overwritten.
 */
export const POST = withUser(async (userId, req) => {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !file.name) {
    return NextResponse.json({ error: "Choose a file to import." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "File is too large. The limit is 4 MB." }, { status: 413 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const imported = await importFile(file.name, bytes);
  const doc = await createDocument(userId, {
    title: imported.suggestedTitle,
    content: imported.contentHtml,
  });
  return NextResponse.json({ id: doc.id, title: imported.suggestedTitle }, { status: 201 });
});
