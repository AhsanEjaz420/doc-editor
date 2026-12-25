"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

import { deleteDocumentAction } from "@/app/actions/documents";

export function DeleteDocumentButton({ documentId, title }: { documentId: string; title: string }) {
  const [confirming, setConfirming] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!confirming) return;
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setConfirming(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setConfirming(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [confirming]);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-md p-1.5 text-ink-faint opacity-0 transition-all duration-150 hover:bg-[#f6e3e0] hover:text-danger group-hover:opacity-100 focus-visible:opacity-100"
        aria-label={`Delete ${title}`}
      >
        <Trash2 size={15} strokeWidth={1.75} />
      </button>
    );
  }

  return (
    <span ref={wrapRef} className="fade-in absolute right-3 top-1/2 z-10 flex -translate-y-1/2 items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-1.5 shadow-md">
      <span className="text-xs text-ink-soft">Delete?</span>
      <form action={deleteDocumentAction} className="flex items-center gap-1">
        <input type="hidden" name="documentId" value={documentId} />
        <button type="submit" className="rounded-md bg-danger px-2 py-1 text-xs font-medium text-paper hover:opacity-90">
          Yes
        </button>
      </form>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-md px-1.5 py-1 text-xs text-ink-soft hover:bg-[#efeadd]"
      >
        No
      </button>
    </span>
  );
}
