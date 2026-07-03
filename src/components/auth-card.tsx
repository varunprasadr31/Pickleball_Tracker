"use client";

import { useState } from "react";
import { Mail, Sparkles } from "lucide-react";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Panel } from "@/components/ui/panel";

export function AuthCard() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  return (
    <Panel className="px-5 py-6">
      <div className="rounded-3xl bg-[linear-gradient(135deg,#0f6b59_0%,#195d50_100%)] px-5 py-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
          Magic-link sign in
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">
          Keep your game history synced.
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/78">
          Use email magic links to open the tracker on any phone and keep your stats in
          one place.
        </p>
      </div>

      <div className="mt-5">
        <label className="field-label">Email address</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="field-input pl-11"
          />
        </div>
        <button
          type="button"
          disabled={isSending}
          onClick={() => {
            setIsSending(true);
            void (async () => {
              const supabase = getSupabaseBrowserClient();

              if (!supabase) {
                setMessage("Supabase is not configured yet.");
                setIsSending(false);
                return;
              }

              const { error } = await supabase.auth.signInWithOtp({
                email,
                options: {
                  emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
              });

              setMessage(
                error
                  ? error.message
                  : "Check your inbox for the magic link to finish signing in.",
              );
              setIsSending(false);
            })();
          }}
          className="mt-4 w-full rounded-2xl bg-[color:var(--accent)] px-5 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-[color:var(--accent-alt)] disabled:cursor-wait disabled:opacity-75"
        >
          {isSending ? "Sending magic link..." : "Email me a sign-in link"}
        </button>
        {message ? (
          <p className="mt-4 text-sm leading-6 text-[color:var(--ink-soft)]">{message}</p>
        ) : null}
      </div>

      <div className="mt-6 rounded-3xl border border-dashed border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Sparkles className="h-4 w-4 text-[color:var(--accent)]" />
          Quick note
        </p>
        <p className="mt-2 text-sm leading-6 text-[color:var(--ink-soft)]">
          Magic-link auth only needs your email. Once you finish setup, the same account can
          sync this tracker across multiple devices.
        </p>
      </div>
    </Panel>
  );
}
