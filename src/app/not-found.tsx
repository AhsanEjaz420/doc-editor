import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6">
      <div className="page-in text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
          <FileQuestion size={20} strokeWidth={1.75} />
        </span>
        <h1 className="mt-4 font-[family-name:var(--font-lora)] text-xl font-semibold tracking-tight text-ink">
          Document not available
        </h1>
        <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-ink-soft">
          It doesn&apos;t exist, or it hasn&apos;t been shared with you.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-medium text-paper shadow-sm transition-colors duration-150 hover:bg-accent-ink"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
