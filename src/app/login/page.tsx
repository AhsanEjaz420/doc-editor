import type { Metadata } from "next";

import { login } from "@/app/actions/session";
import { listUsers } from "@/lib/users";

export const metadata: Metadata = { title: "Sign in · Doc Editor" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  const users = await listUsers();

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-semibold tracking-tight">Doc Editor</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Choose a demo account to continue. No password needed.
        </p>

        {error ? (
          <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            Please choose a valid account.
          </p>
        ) : null}

        <ul className="mt-6 space-y-2">
          {users.map((user) => (
            <li key={user.id}>
              <form action={login}>
                <input type="hidden" name="userId" value={user.id} />
                <button
                  type="submit"
                  className="flex w-full items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50"
                >
                  <span>
                    <span className="block text-sm font-medium text-zinc-900">{user.name}</span>
                    <span className="block text-xs text-zinc-500">{user.email}</span>
                  </span>
                  <span className="text-xs font-medium text-zinc-400">Sign in →</span>
                </button>
              </form>
            </li>
          ))}
        </ul>

        {users.length === 0 ? (
          <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            No accounts found. Run <code>npm run db:push</code> then{" "}
            <code>npm run db:seed</code> to create the demo users.
          </p>
        ) : null}
      </div>
    </main>
  );
}
