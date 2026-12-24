"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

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

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function matches(doc: { title: string; preview: string }, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || doc.title.toLowerCase().includes(q) || doc.preview.toLowerCase().includes(q);
}

export function DocumentList({ owned, shared }: { owned: OwnedDoc[]; shared: SharedDoc[] }) {
  const [query, setQuery] = useState("");
  const filteredOwned = useMemo(() => owned.filter((d) => matches(d, query)), [owned, query]);
  const filteredShared = useMemo(() => shared.filter((d) => matches(d, query)), [shared, query]);

  return (
    <>
      {owned.length + shared.length > 3 ? (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search documents…"
          className="mt-4 w-full max-w-sm rounded-md border border-zinc-300 px-3 py-1.5 text-sm outline-none focus:border-zinc-500"
          aria-label="Search documents"
        />
      ) : null}

      {filteredOwned.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed border-zinc-300 px-6 py-10 text-center text-sm text-zinc-500">
          {query ? "No documents match your search." : "No documents yet. Create one or import a file to get started."}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
          {filteredOwned.map((doc) => (
            <li key={doc.id} className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Link
                  href={`/d/${doc.id}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-900 hover:underline"
                >
                  {doc.title}
                </Link>
                <span className="hidden text-xs text-zinc-400 sm:block">Edited {formatDate(doc.updatedAt)}</span>
                <DeleteDocumentButton documentId={doc.id} title={doc.title} />
              </div>
              {doc.preview ? (
                <p className="mt-1 truncate text-xs text-zinc-500">{doc.preview}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-12 text-lg font-semibold tracking-tight">Shared with me</h2>
      {filteredShared.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-zinc-300 px-6 py-8 text-center text-sm text-zinc-500">
          {query ? "No shared documents match your search." : "Nothing has been shared with you yet."}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
          {filteredShared.map((doc) => (
            <li key={doc.id} className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Link
                  href={`/d/${doc.id}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-900 hover:underline"
                >
                  {doc.title}
                </Link>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                  {doc.role === "editor" ? "Can edit" : "Can view"} · {doc.ownerName}
                </span>
                <span className="hidden text-xs text-zinc-400 sm:block">Edited {formatDate(doc.updatedAt)}</span>
              </div>
              {doc.preview ? (
                <p className="mt-1 truncate text-xs text-zinc-500">{doc.preview}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
