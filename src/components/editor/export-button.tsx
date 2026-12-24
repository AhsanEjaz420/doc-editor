"use client";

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
      className="rounded-md px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 disabled:opacity-40"
      title="Download as Markdown"
    >
      Export .md
    </button>
  );
}
