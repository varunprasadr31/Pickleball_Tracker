"use client";

import { CloudOff, RefreshCw, Wifi, WifiOff } from "lucide-react";

import { useAppData } from "@/components/providers/app-provider";
import { Panel } from "@/components/ui/panel";

export function StatusBanner() {
  const { mode, isOnline, isSyncing, pendingCount, lastSyncedAt, statusMessage } =
    useAppData();

  return (
    <Panel className="mt-4 px-4 py-3">
      <div className="flex items-start gap-3">
        <div className="mt-1 rounded-full bg-[color:var(--surface-muted)] p-2 text-[color:var(--accent)]">
          {mode === "demo" ? (
            <CloudOff className="h-4 w-4" />
          ) : isOnline ? (
            isSyncing ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Wifi className="h-4 w-4" />
            )
          ) : (
            <WifiOff className="h-4 w-4" />
          )}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-900">{statusMessage}</p>
          <p className="mt-1 text-xs text-[color:var(--ink-soft)]">
            {mode === "demo"
              ? "No sign-in required yet. Add Supabase keys when you want cloud sync and magic-link auth."
              : pendingCount > 0
                ? `${pendingCount} change${pendingCount === 1 ? "" : "s"} waiting to sync.`
                : lastSyncedAt
                  ? `Last synced ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.`
                  : "Your data will sync after the first successful connection."}
          </p>
        </div>
      </div>
    </Panel>
  );
}
