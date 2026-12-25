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
      <main className="page-in mx-auto w-full max-w-4xl flex-1 px-6 pb-16 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-lora)] text-3xl font-semibold tracking-tight text-ink">
              Documents
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              {owned.length === 0 && shared.length === 0
                ? "Everything you write lives here."
                : `${owned.length} yours · ${shared.length} shared with you`}
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:max-w-md">
          <CreateDocumentForm />
          <ImportButton />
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
