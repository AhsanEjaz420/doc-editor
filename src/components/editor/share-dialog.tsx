"use client";

import { useEffect, useRef, useState } from "react";
import { UserPlus, Users, X } from "lucide-react";

import {
  removeShareAction,
  shareDocumentAction,
  updateShareRoleAction,
} from "@/app/actions/documents";
import type { ShareCandidate, ShareEntry } from "./document-editor";

const selectClass =
  "h-8 rounded-lg border border-line bg-white px-2 text-sm text-ink outline-none transition-colors focus:border-accent/50";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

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
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-accent/40 hover:bg-accent-soft/60"
      >
        <Users size={14} strokeWidth={2} />
        Share
      </button>

      {open ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Share document">
          <div className="fade-in absolute inset-0 bg-ink/25 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <div
            ref={panelRef}
            tabIndex={-1}
            className="slide-in-right absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-line bg-paper shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-[family-name:var(--font-lora)] text-lg font-semibold text-ink">Share document</h2>
                <p className="mt-0.5 text-xs text-ink-faint">People with access can open this document.</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-ink-faint transition-colors hover:bg-[#efeadd] hover:text-ink"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {shareError ? (
                <p className="mb-3 rounded-lg border border-[#ecc9c2] bg-[#faf0ee] px-3 py-2 text-sm text-danger">
                  {shareError}
                </p>
              ) : null}

              <ul className="space-y-1">
                {shares.length === 0 ? (
                  <li className="rounded-lg border border-dashed border-line-strong px-3 py-4 text-center text-sm text-ink-faint">
                    Not shared with anyone yet.
                  </li>
                ) : (
                  shares.map((s) => (
                    <li
                      key={s.userId}
                      className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-[#faf7f0]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-ink">
                        {initials(s.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{s.name}</p>
                        <p className="truncate text-xs text-ink-faint">{s.email}</p>
                      </div>
                      <form action={updateShareRoleAction} className="flex items-center gap-1">
                        <input type="hidden" name="documentId" value={docId} />
                        <input type="hidden" name="targetUserId" value={s.userId} />
                        <select
                          name="role"
                          defaultValue={s.role}
                          className={selectClass}
                          aria-label={`Role for ${s.name}`}
                          onChange={(e) => e.currentTarget.form?.requestSubmit()}
                        >
                          <option value="viewer">Can view</option>
                          <option value="editor">Can edit</option>
                        </select>
                      </form>
                      <form action={removeShareAction}>
                        <input type="hidden" name="documentId" value={docId} />
                        <input type="hidden" name="targetUserId" value={s.userId} />
                        <button
                          type="submit"
                          className="rounded-md px-2 py-1 text-xs text-ink-faint transition-colors hover:bg-[#f6e3e0] hover:text-danger"
                          aria-label={`Remove access for ${s.name}`}
                        >
                          Remove
                        </button>
                      </form>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="border-t border-line px-5 py-4">
              {candidates.length > 0 ? (
                <form action={shareDocumentAction} className="space-y-2.5">
                  <input type="hidden" name="documentId" value={docId} />
                  <div className="relative">
                    <UserPlus
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
                    />
                    <select
                      name="targetUserId"
                      required
                      className={`${selectClass} h-10 w-full appearance-none pl-9 pr-3`}
                      aria-label="Person to share with"
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Add people…
                      </option>
                      {candidates.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <select name="role" defaultValue="viewer" className={`${selectClass} h-10 flex-1`} aria-label="Role">
                      <option value="viewer">Can view</option>
                      <option value="editor">Can edit</option>
                    </select>
                    <button
                      type="submit"
                      className="h-10 shrink-0 rounded-lg bg-accent px-4 text-sm font-medium text-paper shadow-sm transition-colors hover:bg-accent-ink"
                    >
                      Share
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-xs text-ink-faint">Everyone else already has access.</p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
