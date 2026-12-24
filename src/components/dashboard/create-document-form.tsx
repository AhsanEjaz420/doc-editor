import { createDocumentAction } from "@/app/actions/documents";

export function CreateDocumentForm() {
  return (
    <form action={createDocumentAction} className="flex items-center gap-2">
      <input
        name="title"
        placeholder="Untitled document"
        maxLength={120}
        className="h-9 w-44 rounded-md border border-zinc-200 px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400"
      />
      <button
        type="submit"
        className="h-9 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
      >
        New
      </button>
    </form>
  );
}
