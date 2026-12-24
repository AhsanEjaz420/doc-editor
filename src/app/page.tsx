import type { Metadata } from "next";
import Link from "next/link";

import { AppHeader } from "@/components/app-header";
import { CreateDocumentForm } from "@/components/dashboard/create-document-form";
import { DeleteDocumentButton } from "@/components/dashboard/delete-document-button";
import { ImportButton } from "@/components/dashboard/import-button";
import { listOwned, listSharedWith } from "@/lib/documents";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard · Doc Editor" };
export const dynamic = "force-dynamic";

function formatDate(value: Date | string): string {
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default async function DashboardPage() {
  const user = await requirePageUser();
  const [owned, shared] = await Promise.all([listOwned(user.id), listSharedWith(user.id)]);

  return (
    <>
      <AppHeader userName={user.name} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">My documents</h1>
          <div className="flex items-center gap-2">
            <ImportButton />
            <CreateDocumentForm />
          </div>
        </div>

        {owned.length === 0 ? (
          <p className="mt-8 rounded-lg border border-dashed border-zinc-300 px-6 py-10 text-center text-sm text-zinc-500">
            No documents yet. Create one or import a file to get started.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
            {owned.map((doc) => (
              <li key={doc.id} className="flex items-center gap-3 px-4 py-3">
                <Link
                  href={`/d/${doc.id}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-900 hover:underline"
                >
                  {doc.title}
                </Link>
                <span className="hidden text-xs text-zinc-400 sm:block">
                  Edited {formatDate(doc.updatedAt)}
                </span>
                <DeleteDocumentButton documentId={doc.id} title={doc.title} />
              </li>
            ))}
          </ul>
        )}

        <h2 className="mt-12 text-lg font-semibold tracking-tight">Shared with me</h2>
        {shared.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-zinc-300 px-6 py-8 text-center text-sm text-zinc-500">
            Nothing has been shared with you yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
            {shared.map((doc) => (
              <li key={doc.id} className="flex items-center gap-3 px-4 py-3">
                <Link
                  href={`/d/${doc.id}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-900 hover:underline"
                >
                  {doc.title}
                </Link>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                  {doc.role === "editor" ? "Can edit" : "Can view"} · {doc.ownerName}
                </span>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
