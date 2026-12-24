"use client";

import { useState } from "react";

import { deleteDocumentAction } from "@/app/actions/documents";

export function DeleteDocumentButton({ documentId, title }: { documentId: string; title: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded px-2 py-1 text-xs text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
        aria-label={`Delete ${title}`}
      >
        Delete
      </button>
    );
  }

  return (
    <form action={deleteDocumentAction} className="flex items-center gap-1">
      <input type="hidden" name="documentId" value={documentId} />
      <span className="text-xs text-zinc-500">Delete “{title}”?</span>
      <button
        type="submit"
        className="rounded bg-red-600 px-2 py-1 text-xs font-medium text-white hover:bg-red-500"
      >
        Yes
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-100"
      >
        No
      </button>
    </form>
  );
}
