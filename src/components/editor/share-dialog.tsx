"use client";

import { useState } from "react";

import {
  removeShareAction,
  shareDocumentAction,
  updateShareRoleAction,
} from "@/app/actions/documents";
import type { ShareCandidate, ShareEntry } from "./document-editor";

const selectClass =
  "h-8 rounded-md border border-zinc-200 bg-white px-2 text-sm text-zinc-700 outline-none focus:border-zinc-400";

export function ShareDialog({
  docId,
  shares,
  candidates,
  shareError,
}: {
  docId: string;
  shares: ShareEntry[];
  candidates: ShareCandidate[];
  shareError?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-8 shrink-0 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
      >
        Share
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Share document"
            className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-zinc-900">Share document</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded px-2 py-1 text-sm text-zinc-400 hover:bg-zinc-100"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {shareError ? (
              <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {shareError}
              </p>
            ) : null}

            <ul className="mt-4 divide-y divide-zinc-100">
              {shares.length === 0 ? (
                <li className="py-3 text-sm text-zinc-400">Not shared with anyone yet.</li>
              ) : (
                shares.map((s) => (
                  <li key={s.userId} className="flex items-center gap-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-900">{s.name}</p>
                      <p className="truncate text-xs text-zinc-400">{s.email}</p>
                    </div>
                    <form action={updateShareRoleAction} className="flex items-center gap-1">
                      <input type="hidden" name="documentId" value={docId} />
                      <input type="hidden" name="targetUserId" value={s.userId} />
                      <select name="role" defaultValue={s.role} className={selectClass} aria-label={`Role for ${s.name}`}>
                        <option value="viewer">Can view</option>
                        <option value="editor">Can edit</option>
                      </select>
                      <button type="submit" className="h-8 rounded-md px-2 text-xs text-zinc-500 hover:bg-zinc-100">
                        Save
                      </button>
                    </form>
                    <form action={removeShareAction}>
                      <input type="hidden" name="documentId" value={docId} />
                      <input type="hidden" name="targetUserId" value={s.userId} />
                      <button
                        type="submit"
                        className="h-8 rounded-md px-2 text-xs text-red-500 hover:bg-red-50"
                        aria-label={`Remove access for ${s.name}`}
                      >
                        Remove
                      </button>
                    </form>
                  </li>
                ))
              )}
            </ul>

            {candidates.length > 0 ? (
              <form action={shareDocumentAction} className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-4">
                <input type="hidden" name="documentId" value={docId} />
                <select name="targetUserId" required className={`${selectClass} min-w-0 flex-1`} aria-label="Person to share with">
                  <option value="">Add people…</option>
                  {candidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
                <select name="role" defaultValue="viewer" className={selectClass} aria-label="Role">
                  <option value="viewer">Can view</option>
                  <option value="editor">Can edit</option>
                </select>
                <button
                  type="submit"
                  className="h-9 shrink-0 rounded-md bg-zinc-900 px-3 text-sm font-medium text-white hover:bg-zinc-700"
                >
                  Share
                </button>
              </form>
            ) : (
              <p className="mt-4 border-t border-zinc-100 pt-4 text-xs text-zinc-400">
                Everyone else already has access.
              </p>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
