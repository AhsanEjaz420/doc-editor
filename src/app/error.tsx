"use client";

import { TriangleAlert } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center px-6">
      <div className="page-in text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#f6e3e0] text-danger">
          <TriangleAlert size={20} strokeWidth={1.75} />
        </span>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-ink">Something went wrong</h1>
        <p className="mt-1.5 text-sm text-ink-soft">An unexpected error occurred while loading this page.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-paper shadow-sm transition-colors duration-150 hover:bg-accent-ink"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
