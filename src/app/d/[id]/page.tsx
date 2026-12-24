import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppHeader } from "@/components/app-header";
import { DocumentEditor } from "@/components/editor/document-editor";
import { listShares } from "@/lib/documents";
import { getDocumentFor } from "@/lib/documents";
import { isHttpError } from "@/lib/errors";
import { requirePageUser } from "@/lib/session";
import { listUsers } from "@/lib/users";

export const metadata: Metadata = { title: "Document · Doc Editor" };
export const dynamic = "force-dynamic";

export default async function DocumentPage({
  params,
  searchParams,
}: PageProps<"/d/[id]">) {
  const { id } = await params;
  const { shareError } = await searchParams;
  const user = await requirePageUser();

  let result;
  try {
    result = await getDocumentFor(user.id, id, "read");
  } catch (error) {
    if (isHttpError(error)) notFound();
    throw error;
  }
  const { doc, access } = result;

  const isOwner = access === "owner";
  const [shares, allUsers] = await Promise.all([
    isOwner ? listShares(doc.id) : Promise.resolve([]),
    isOwner ? listUsers() : Promise.resolve([]),
  ]);
  const sharedIds = new Set(shares.map((s) => s.userId));
  const candidates = allUsers.filter((u) => u.id !== doc.ownerId && !sharedIds.has(u.id));

  return (
    <>
      <AppHeader userName={user.name} />
      <DocumentEditor
        docId={doc.id}
        initialTitle={doc.title}
        initialContent={doc.content}
        initialVersion={doc.version}
        access={access}
        ownerName={doc.ownerName}
        shares={shares}
        candidates={candidates}
        shareError={typeof shareError === "string" ? shareError : undefined}
      />
    </>
  );
}
