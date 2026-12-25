import type { Metadata } from "next";
import { Feather } from "lucide-react";

import { login } from "@/app/actions/session";
import { listUsers } from "@/lib/users";

export const metadata: Metadata = { title: "Sign in · Doc Editor" };

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  const users = await listUsers();

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="page-in w-full max-w-md">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-paper shadow-md">
            <Feather size={22} strokeWidth={2} />
          </span>
          <h1 className="mt-4 font-[family-name:var(--font-lora)] text-3xl font-semibold tracking-tight text-ink">
            Doc Editor
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Pick a demo account to start writing. No password needed.
          </p>
        </div>

        {error ? (
          <p className="mt-5 rounded-lg border border-[#ecc9c2] bg-[#faf0ee] px-3.5 py-2.5 text-sm text-danger">
            That account isn&apos;t available — please pick one below.
          </p>
        ) : null}

        <ul className="mt-7 space-y-2.5">
          {users.map((user) => (
            <li key={user.id}>
              <form action={login}>
                <input type="hidden" name="userId" value={user.id} />
                <button
                  type="submit"
                  className="group flex w-full items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3.5 text-left shadow-sm transition-all duration-150 hover:-translate-y-px hover:border-accent/40 hover:shadow-md"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink transition-colors group-hover:bg-accent group-hover:text-paper">
                    {initials(user.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
                    <span className="block truncate text-xs text-ink-faint">{user.email}</span>
                  </span>
                  <span className="text-xs font-medium text-ink-faint transition-colors group-hover:text-accent">
                    Continue →
                  </span>
                </button>
              </form>
            </li>
          ))}
        </ul>

        {users.length === 0 ? (
          <p className="mt-6 rounded-lg border border-[#e8d9a8] bg-[#faf5e4] px-3.5 py-2.5 text-sm text-saving">
            No accounts found. Run <code>npm run db:push</code> then{" "}
            <code>npm run db:seed</code> to create the demo users.
          </p>
        ) : null}
      </div>
    </main>
  );
}
