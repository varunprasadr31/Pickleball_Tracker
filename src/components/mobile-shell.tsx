"use client";

import { LogOut, Sparkles } from "lucide-react";

import { useAppData } from "@/components/providers/app-provider";
import { BottomNav } from "@/components/bottom-nav";
import { StatusBanner } from "@/components/ui/status-banner";

export function MobileShell({ children }: { children: React.ReactNode }) {
  const { mode, profile, signOut } = useAppData();

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-28 pt-5">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[color:var(--accent)]">
              Performance Tracker
            </p>
            <h1 className="mt-2 font-display text-xl font-semibold text-slate-900">
              Pickleball Tracker
            </h1>
            <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
              {mode === "demo"
                ? "Local-first preview"
                : profile.email ?? "Signed in"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              void signOut();
            }}
            disabled={mode === "demo"}
            className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/88 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-white disabled:cursor-default disabled:opacity-80"
          >
            {mode === "demo" ? (
              <>
                <Sparkles className="h-4 w-4 text-[color:var(--accent)]" />
                Demo
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4" />
                Sign out
              </>
            )}
          </button>
        </header>

        <StatusBanner />

        <main className="mt-5 flex flex-1 flex-col gap-4">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
