"use client";

import type { SaveStatus } from "./use-autosave";

const LABELS: Record<SaveStatus, string> = {
  idle: "",
  dirty: "Unsaved changes",
  saving: "Saving…",
  saved: "Saved",
  error: "Couldn't save",
  conflict: "Changed elsewhere",
  "too-large": "Too large to save",
};

export function SaveStatus({ status, errorMessage, onRetry }: {
  status: SaveStatus;
  errorMessage: string | null;
  onRetry: () => void;
}) {
  if (status === "idle") return null;
  const isError = status === "error" || status === "too-large";
  return (
    <span className={`flex items-center gap-2 text-xs ${isError || status === "conflict" ? "text-red-600" : "text-zinc-500"}`}>
      <span>{LABELS[status]}</span>
      {status === "error" || status === "too-large" ? (
        <button type="button" onClick={onRetry} className="font-medium text-zinc-700 underline">
          Retry
        </button>
      ) : null}
      {status === "conflict" ? (
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="font-medium text-zinc-700 underline"
        >
          Reload
        </button>
      ) : null}
      {errorMessage && status === "error" ? (
        <span className="text-zinc-400">· {errorMessage}</span>
      ) : null}
    </span>
  );
}
