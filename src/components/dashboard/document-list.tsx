"use client";

import Link from "next/link";
import { FileText, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { relativeTime } from "@/lib/time";
import { DeleteDocumentButton } from "./delete-document-button";

export interface OwnedDoc {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
}

export interface SharedDoc {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
  ownerName: string;
  role: "viewer" | "editor";
}

function matches(doc: { title: string; preview: string }, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || doc.title.toLowerCase().includes(q) || doc.preview.toLowerCase().includes(q);
}

function DocRow({
  doc,
  trailing,
}: {
  doc: { id: string; title: string; preview: string; updatedAt: string };
  trailing?: React.ReactNode;
}) {
  return (
    <li className="group relative flex items-center gap-3.5 px-4 py-3.5 transition-colors duration-150 hover:bg-[#faf7f0]">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
        <FileText size={17} strokeWidth={1.75} />
      </span>
      <Link href={`/d/${doc.id}`} className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-ink transition-colors group-hover:text-accent-ink">
          {doc.title}
        </span>
        {doc.preview ? (
          <span className="mt-0.5 block truncate text-xs text-ink-faint">{doc.preview}</span>
        ) : null}
      </Link>
      <span className="hidden shrink-0 text-xs text-ink-faint sm:block" suppressHydrationWarning>
        Edited {relativeTime(doc.updatedAt)}
      </span>
      {trailing}
    </li>
  );
}

export function DocumentList({ owned, shared }: { owned: OwnedDoc[]; shared: SharedDoc[] }) {
  const [query, setQuery] = useState("");
  const filteredOwned = useMemo(() => owned.filter((d) => matches(d, query)), [owned, query]);
  const filteredShared = useMemo(() => shared.filter((d) => matches(d, query)), [shared, query]);
  const searching = query.trim().length > 0;

  return (
    <>
      <div className="mt-7 flex items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your documents…"
            className="h-9 w-full rounded-lg border border-line bg-paper pl-9 pr-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent/50"
            aria-label="Search documents"
          />
        </div>
      </div>

      <section className="mt-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Yours</h2>
        {filteredOwned.length === 0 ? (
          searching ? (
            <p className="mt-3 rounded-lg border border-dashed border-line-strong bg-card/60 px-4 py-6 text-center text-sm text-ink-faint">
              No documents match “{query.trim()}”.
            </p>
          ) : (
            <EmptyState
              icon={FileText}
              title="No documents yet"
              hint="Create a blank document or import a file to get started."
            />
          )
        ) : (
          <ul className="mt-3 divide-y divide-line/70 overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
            {filteredOwned.map((doc) => (
              <DocRow
                key={doc.id}
                doc={doc}
                trailing={<DeleteDocumentButton documentId={doc.id} title={doc.title} />}
              />
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-faint">
          <Users size={13} /> Shared with you
        </h2>
        {filteredShared.length === 0 ? (
          searching ? (
            <p className="mt-3 rounded-lg border border-dashed border-line-strong bg-card/60 px-4 py-6 text-center text-sm text-ink-faint">
              Nothing shared matches “{query.trim()}”.
            </p>
          ) : (
            <EmptyState
              icon={Users}
              title="Nothing shared yet"
              hint="Documents other people share with you will show up here."
            />
          )
        ) : (
          <ul className="mt-3 divide-y divide-line/70 overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
            {filteredShared.map((doc) => (
              <DocRow
                key={doc.id}
                doc={doc}
                trailing={
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="hidden text-xs text-ink-faint md:block">{doc.ownerName}</span>
                    <Badge tone={doc.role === "editor" ? "accent" : "neutral"}>
                      {doc.role === "editor" ? "Can edit" : "Can view"}
                    </Badge>
                  </span>
                }
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
