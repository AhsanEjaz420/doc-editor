"use client";

import { Download } from "lucide-react";
import type { Editor } from "@tiptap/react";

/**
 * Downloads the document as Markdown. Read-only operation, so it is
 * available to viewers as well as editors.
 */
export function ExportButton({ editor, title }: { editor: Editor | null; title: string }) {
  function onExport() {
    if (!editor) return;
    const markdown = editor.getMarkdown();
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.trim() || "document"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={onExport}
      disabled={!editor}
      aria-label="Export .md"
      className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm font-medium text-ink-soft transition-colors duration-150 hover:border-accent/40 hover:bg-accent-soft/60 hover:text-accent-ink disabled:opacity-40"
    >
      <Download size={14} strokeWidth={2} />
      <span className="hidden sm:inline">Export .md</span>
      <span className="sm:hidden">.md</span>
    </button>
  );
}
