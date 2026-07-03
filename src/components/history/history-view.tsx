"use client";

import type { Route } from "next";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { PencilLine, Search, Trash2 } from "lucide-react";

import { useAppData } from "@/components/providers/app-provider";
import { Panel } from "@/components/ui/panel";
import { ScreenHeader } from "@/components/ui/screen-header";
import { getOpponentSlots } from "@/lib/game-logic";

export function HistoryView() {
  const { games, deleteGame, isReady } = useAppData();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const filteredGames = games.filter((game) => {
    const haystack = [
      game.partnerName,
      ...game.opponents,
      game.notes,
      game.playedOn,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(deferredQuery.toLowerCase());
  });

  if (!isReady) {
    return (
      <Panel className="px-5 py-6">
        <p className="text-sm text-[color:var(--ink-soft)]">
          Loading your saved game history...
        </p>
      </Panel>
    );
  }

  return (
    <>
      <ScreenHeader
        eyebrow="History"
        title="Review your games"
        subtitle="Search opponents, notes, and partner combinations to spot patterns in how you are playing."
      />

      <Panel className="px-4 py-4">
        <label className="field-label">Search games</label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by player, note, or date"
            className="field-input pl-11"
          />
        </div>
      </Panel>

      {filteredGames.length === 0 ? (
        <Panel className="px-5 py-6">
          <p className="text-sm leading-6 text-[color:var(--ink-soft)]">
            No matches found yet. Once you log a few games, this list will let you
            edit or delete entries fast.
          </p>
          <Link
            href="/log"
            className="mt-4 inline-flex rounded-full bg-[color:var(--accent)] px-4 py-2 text-sm font-semibold text-white"
          >
            Log your first game
          </Link>
        </Panel>
      ) : (
        filteredGames.map((game) => (
          (() => {
            const { opponentOne, opponentTwo } = getOpponentSlots(game.opponents);

            return (
          <Panel key={game.id} className="px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {new Date(game.playedOn).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
                  Partner: {game.partnerName || "Solo entry"}
                </p>
                <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
                  Opponent 1: {opponentOne || "Not recorded"}
                </p>
                <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
                  Opponent 2: {opponentTwo || "Not recorded"}
                </p>
                {game.notes ? (
                  <p className="mt-3 rounded-2xl bg-[color:var(--surface-muted)] px-3 py-2 text-sm leading-6 text-slate-700">
                    {game.notes}
                  </p>
                ) : null}
              </div>
              <span
                className={`pill ${
                  game.result === "win"
                    ? "bg-[color:var(--accent-soft)] text-[color:var(--accent)]"
                    : "bg-[color:var(--warning-soft)] text-[color:var(--warning)]"
                }`}
              >
                {game.scoreFor}-{game.scoreAgainst}
              </span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <Link
                href={`/log/${game.id}` as Route}
                className="inline-flex items-center gap-2 rounded-full bg-[color:var(--surface-muted)] px-4 py-2 text-sm font-semibold text-slate-800"
              >
                <PencilLine className="h-4 w-4" />
                Edit
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Delete this game from your history?")) {
                    void deleteGame(game.id);
                  }
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[color:var(--warning-soft)] px-4 py-2 text-sm font-semibold text-[color:var(--warning)]"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          </Panel>
            );
          })()
        ))
      )}
    </>
  );
}
