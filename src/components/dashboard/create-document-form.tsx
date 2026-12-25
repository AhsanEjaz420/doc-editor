import { createDocumentAction } from "@/app/actions/documents";
import { FilePlus2 } from "lucide-react";

export function CreateDocumentForm() {
  return (
    <form action={createDocumentAction} className="h-full">
      <button
        type="submit"
        className="group flex h-full w-full flex-col items-start justify-between rounded-xl border border-line bg-paper p-4 text-left shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-paper">
          <FilePlus2 size={18} strokeWidth={1.75} />
        </span>
        <span>
          <span className="block text-sm font-medium text-ink">Blank document</span>
          <span className="mt-0.5 block text-xs text-ink-faint">Start writing from scratch</span>
        </span>
      </button>
    </form>
  );
}
