import type { Metadata } from "next";

import { AppHeader } from "@/components/app-header";
import { CreateDocumentForm } from "@/components/dashboard/create-document-form";
import { DocumentList } from "@/components/dashboard/document-list";
import { ImportButton } from "@/components/dashboard/import-button";
import { listOwned, listSharedWith } from "@/lib/documents";
import { htmlPreview } from "@/lib/html-preview";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard · Doc Editor" };
export const dynamic = "force-dynamic";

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

        <DocumentList
          owned={owned.map((d) => ({
            id: d.id,
            title: d.title,
            preview: htmlPreview(d.content),
            updatedAt: d.updatedAt.toISOString(),
          }))}
          shared={shared.map((d) => ({
            id: d.id,
            title: d.title,
            preview: htmlPreview(d.content),
            updatedAt: d.updatedAt.toISOString(),
            ownerName: d.ownerName,
            role: d.role,
          }))}
        />
      </main>
    </>
  );
}
