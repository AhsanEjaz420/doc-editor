"use client";

import { Check, Loader2 } from "lucide-react";

import type { SaveStatus } from "./use-autosave";

const CONFIG: Record<SaveStatus, { label: string; dot: string; text: string } | null> = {
  idle: null,
  dirty: { label: "Unsaved changes", dot: "bg-saving pulse-dot", text: "text-saving" },
  saving: { label: "Saving…", dot: "bg-saving pulse-dot", text: "text-saving" },
  saved: { label: "Saved", dot: "bg-saved", text: "text-saved" },
  error: { label: "Couldn't save", dot: "bg-danger", text: "text-danger" },
  conflict: { label: "Changed elsewhere", dot: "bg-danger", text: "text-danger" },
  "too-large": { label: "Too large to save", dot: "bg-danger", text: "text-danger" },
};

export function SaveStatus({ status, errorMessage, onRetry }: {
  status: SaveStatus;
  errorMessage: string | null;
  onRetry: () => void;
}) {
  const cfg = CONFIG[status];
  if (!cfg) return <span className="w-16" />;

  return (
    <span className={`flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-xs font-medium ${cfg.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      <span>{cfg.label}</span>
      {status === "saving" ? <Loader2 size={11} className="animate-spin" /> : null}
      {status === "saved" ? <Check size={11} /> : null}
      {status === "error" || status === "too-large" ? (
        <button type="button" onClick={onRetry} className="ml-0.5 font-semibold underline underline-offset-2">
          Retry
        </button>
      ) : null}
      {status === "conflict" ? (
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="ml-0.5 font-semibold underline underline-offset-2"
        >
          Reload
        </button>
      ) : null}
      {errorMessage && status === "error" ? (
        <span className="hidden max-w-40 truncate text-ink-faint lg:inline">· {errorMessage}</span>
      ) : null}
    </span>
  );
}
