"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { Logo } from "../ui/Icons";
import { inputCls } from "./fields";

export default function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-canvas px-5">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-azure/50 blur-[140px]" />
      <div className="glass-strong relative w-full max-w-sm rounded-2xl p-8">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight">Admin panel</h1>
        <p className="mt-1 text-sm text-subtle">Update members, achievements, history and events.</p>
        {configured ? (
          <form action={action} className="mt-6 space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted">Passcode</span>
              <input name="passcode" type="password" autoComplete="current-password" required autoFocus className={inputCls} />
            </label>
            {state?.error && <p className="text-sm text-danger">{state.error}</p>}
            <button type="submit" className="btn-primary w-full justify-center" disabled={pending}>
              {pending ? "Checking…" : "Log in"}
            </button>
          </form>
        ) : (
          <p className="mt-6 rounded-lg border border-gold/30 bg-gold/5 p-3 text-sm text-gold">
            The admin passcode isn&apos;t set yet. Add an <code className="font-mono">ADMIN_PASSWORD</code> environment
            variable in Vercel and redeploy.
          </p>
        )}
        <Link href="/" className="mt-6 block text-center text-xs text-subtle hover:text-ink">← Back to site</Link>
      </div>
    </main>
  );
}
