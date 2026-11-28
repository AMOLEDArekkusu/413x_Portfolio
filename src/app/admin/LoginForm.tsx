"use client";

import { useActionState } from "react";
import { useTheme } from "@/lib/useTheme";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  useTheme(); // apply the saved dark/light preference
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: null });

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-bg p-6">
      <form action={action} className="w-full max-w-sm rounded-md border border-line bg-surface p-6 shadow-lg">
        <p className="mb-1 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-amber">{"// restricted"}</p>
        <h1 className="mb-5 font-display text-3xl text-fg">Admin sign in</h1>
        <label className="mb-1.5 block font-mono text-[0.72rem] uppercase tracking-wide text-muted" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          className="mb-4 w-full rounded-[3px] border border-line bg-surface-2 px-3 py-2 font-mono text-sm text-fg outline-none focus:border-cyan"
        />
        {state.error && <p className="mb-4 font-mono text-[0.78rem] text-violet">{state.error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-[3px] border border-cyan bg-cyan px-4 py-2 font-mono text-sm font-semibold text-surface transition-opacity disabled:opacity-60"
        >
          {pending ? "Checking…" : "$ sign-in"}
        </button>
      </form>
    </main>
  );
}
