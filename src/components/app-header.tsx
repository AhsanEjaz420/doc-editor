import Link from "next/link";

import { logout } from "@/app/actions/session";

export function AppHeader({ userName }: { userName: string }) {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
        <Link href="/" className="text-base font-semibold tracking-tight text-zinc-900">
          Doc Editor
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-500">{userName}</span>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-50"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
