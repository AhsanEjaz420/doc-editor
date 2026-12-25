import Link from "next/link";
import { Feather } from "lucide-react";

import { logout } from "@/app/actions/session";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function AppHeader({ userName }: { userName: string }) {
  return (
    <header className="border-b border-line bg-paper/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-paper shadow-sm transition-transform duration-200 group-hover:-rotate-6">
            <Feather size={15} strokeWidth={2} />
          </span>
          <span className="font-[family-name:var(--font-lora)] text-lg font-semibold tracking-tight text-ink">
            Doc Editor
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e8edfb] text-[11px] font-semibold text-accent-ink">
              {initials(userName)}
            </span>
            <span className="hidden text-sm text-ink-soft sm:block">{userName}</span>
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-line bg-card px-3 py-1.5 text-sm text-ink-soft transition-colors duration-150 hover:border-line-strong hover:bg-[#f4efe4] hover:text-ink"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
