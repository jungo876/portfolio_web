"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowLeft, Eye, EyeOff, LoaderCircle, Lock } from "lucide-react";
import { login, type LoginState } from "@/app/admin/actions";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [show, setShow] = useState(false);

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4">
      <div aria-hidden className="absolute inset-0 bg-grid" />
      <div aria-hidden className="absolute top-1/4 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]" />

      <div className="relative w-full max-w-sm">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted transition hover:text-fg">
          <ArrowLeft className="size-4" /> Back to site
        </Link>
        <div className="glass rounded-3xl p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-linear-to-br from-accent to-accent-2 text-black">
            <Lock className="size-5" />
          </span>
          <h1 className="mt-6 font-display text-2xl font-semibold">Admin access</h1>
          <p className="mt-1 text-sm text-muted">Sign in to edit your portfolio.</p>

          {!configured ? (
            <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm text-amber-200">
              <p className="font-medium">No admin password set yet.</p>
              <p className="mt-2 text-amber-200/80">
                Add <code className="rounded bg-black/30 px-1">ADMIN_PASSWORD</code> to <code className="rounded bg-black/30 px-1">.env.local</code>{" "}
                (local) or to your Vercel project&apos;s Environment Variables, then restart / redeploy.
              </p>
            </div>
          ) : (
            <form action={action} className="mt-6 space-y-4">
              <div className="relative">
                <input
                  name="password"
                  type={show ? "text" : "password"}
                  required
                  autoFocus
                  autoComplete="current-password"
                  placeholder="Password"
                  className="field pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-fg"
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {state.error && <p className="text-sm text-rose-400">{state.error}</p>}
              <button
                type="submit"
                disabled={pending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-fg py-2.5 text-sm font-semibold text-bg transition hover:opacity-90 disabled:opacity-60"
              >
                {pending && <LoaderCircle className="size-4 animate-spin" />}
                {pending ? "Signing in…" : "Sign in"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
