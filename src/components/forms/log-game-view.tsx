"use client";

import Link from "next/link";

import { useAppData } from "@/components/providers/app-provider";
import { GameForm } from "@/components/forms/game-form";
import { Panel } from "@/components/ui/panel";

export function LogGameView({ gameId }: { gameId?: string }) {
  const { getGame, isReady } = useAppData();
  const game = gameId ? getGame(gameId) : undefined;

  if (!isReady) {
    return (
      <Panel className="px-5 py-6">
        <p className="text-sm text-[color:var(--ink-soft)]">
          Preparing your match form...
        </p>
      </Panel>
    );
  }

  if (gameId && !game) {
    return (
      <Panel className="px-5 py-6">
        <p className="text-sm leading-6 text-[color:var(--ink-soft)]">
          That game could not be found in the current cache. It may have been deleted
          already or not synced to this device yet.
        </p>
        <Link
          href="/history"
          className="mt-4 inline-flex rounded-full bg-[color:var(--accent)] px-4 py-2 text-sm font-semibold text-white"
        >
          Back to history
        </Link>
      </Panel>
    );
  }

  return <GameForm game={game} mode={game ? "edit" : "create"} />;
}
