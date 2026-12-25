"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

export function LoginButton({
  name,
  email,
  initials,
}: {
  name: string;
  email: string;
  initials: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group flex w-full items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3.5 text-left shadow-sm transition-all duration-150 hover:-translate-y-px hover:border-accent/40 hover:shadow-md disabled:cursor-wait disabled:opacity-70"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink transition-colors group-hover:bg-accent group-hover:text-paper">
        {initials}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-ink">{name}</span>
        <span className="block truncate text-xs text-ink-faint">{email}</span>
      </span>
      {pending ? (
        <Loader2 size={15} className="animate-spin text-accent" />
      ) : (
        <span className="text-xs font-medium text-ink-faint transition-colors group-hover:text-accent">
          Continue →
        </span>
      )}
    </button>
  );
}
