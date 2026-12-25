"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FileUp, Loader2 } from "lucide-react";

import { MAX_UPLOAD_BYTES } from "@/lib/import/limits";

const ACCEPT = ".txt,.md,.docx";

export function ImportButton() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File) {
    setError(null);
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("File is too large — the limit is 4 MB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/documents/import", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Import failed.");
        return;
      }
      router.push(`/d/${data.id}`);
      router.refresh();
    } catch {
      setError("Import failed. Check your connection and try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="relative h-full">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void onFile(file);
        }}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="group flex h-full w-full flex-col items-start justify-between rounded-xl border border-line bg-paper p-4 text-left shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md disabled:opacity-60"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#efeadd] text-ink-soft transition-colors group-hover:bg-accent-soft group-hover:text-accent">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <FileUp size={18} strokeWidth={1.75} />}
        </span>
        <span>
          <span className="block text-sm font-medium text-ink">{busy ? "Importing…" : "Import a file"}</span>
          <span className="mt-0.5 block text-xs text-ink-faint">.txt · .md · .docx · max 4 MB</span>
        </span>
      </button>
      {error ? (
        <span className="absolute left-0 top-full z-10 mt-1.5 whitespace-nowrap rounded-md border border-[#ecc9c2] bg-[#faf0ee] px-2.5 py-1.5 text-xs text-danger shadow-sm">
          {error}
        </span>
      ) : null}
    </div>
  );
}
