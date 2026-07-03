import Link from "next/link";

import { AuthCard } from "@/components/auth-card";
import { Panel } from "@/components/ui/panel";
import { hasSupabaseConfig } from "@/lib/supabase/env";

export default function AuthPage() {
  if (!hasSupabaseConfig()) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 py-6">
        <Panel className="px-5 py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--accent)]">
            Setup needed
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-slate-900">
            Supabase keys are not configured yet.
          </h1>
          <p className="mt-4 text-sm leading-6 text-[color:var(--ink-soft)]">
            Add the values from <code>.env.example</code> to enable email magic links and
            cloud sync. Until then, the rest of the app still works in local demo mode.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex rounded-full bg-[color:var(--accent)] px-4 py-2 text-sm font-semibold text-white"
          >
            Continue in demo mode
          </Link>
        </Panel>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 py-6">
      <AuthCard />
    </div>
  );
}
