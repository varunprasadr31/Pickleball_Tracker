"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, Bot, Sparkles, Target, TrendingUp } from "lucide-react";

import { useAppData } from "@/components/providers/app-provider";
import { MetricCard } from "@/components/dashboard/metric-card";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { Panel } from "@/components/ui/panel";
import { ScreenHeader } from "@/components/ui/screen-header";
import { getOpponentSlots } from "@/lib/game-logic";
import type { CoachRequestPayload, Suggestion } from "@/lib/types";
import { formatPercent } from "@/lib/utils";

export function DashboardView({ canRequestAiCoach }: { canRequestAiCoach: boolean }) {
  const { dashboard, games, isReady } = useAppData();
  const [aiSuggestion, setAiSuggestion] = useState<Suggestion | null>(null);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const requestCoach = () => {
    const payload: CoachRequestPayload = {
      summary: {
        totalGames: dashboard.totalGames,
        winRate: dashboard.winRate,
        gamesThisWeek: dashboard.gamesThisWeek,
        topError: dashboard.mostCommonError.label,
        recentTrend:
          dashboard.weeklyTrends.at(-1)?.winRate && dashboard.weeklyTrends.at(-2)?.winRate
            ? dashboard.weeklyTrends.at(-1)!.winRate >
              dashboard.weeklyTrends.at(-2)!.winRate
              ? "improving"
              : "slipping"
            : "early baseline",
      },
      weeklyTrends: dashboard.weeklyTrends,
      recentGames: dashboard.recentGames.map((game) => ({
        playedOn: game.playedOn,
        partnerName: game.partnerName,
        opponents: game.opponents,
        scoreFor: game.scoreFor,
        scoreAgainst: game.scoreAgainst,
        missedBadServes: game.missedBadServes,
        netReturnErrors: game.netReturnErrors,
        notes: game.notes,
      })),
      notes: dashboard.recentGames.map((game) => game.notes).filter(Boolean),
    };

    startTransition(() => {
      void (async () => {
        setAiMessage(null);

        const response = await fetch("/api/coach", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const result = (await response.json()) as
          | { suggestion?: Suggestion; error?: string }
          | undefined;

        if (!response.ok || !result?.suggestion) {
          setAiSuggestion(null);
          setAiMessage(
            result?.error ??
              "AI coaching is not configured yet, so the built-in rule-based tips are still leading the way.",
          );
          return;
        }

        setAiSuggestion(result.suggestion);
      })();
    });
  };

  if (!isReady) {
    return (
      <Panel className="px-5 py-6">
        <p className="text-sm text-[color:var(--ink-soft)]">
          Loading your latest games and trend data...
        </p>
      </Panel>
    );
  }

  return (
    <>
      <Panel className="overflow-hidden bg-[linear-gradient(135deg,#0f6b59_0%,#195d50_100%)] px-5 py-6 text-white">
        <ScreenHeader
          eyebrow="This Week"
          title="Win cleaner points"
          subtitle="Quickly spot what is improving, what is leaking points, and what to tighten before your next run."
          tone="inverse"
          actions={
            <Link
              href="/log"
              className="inline-flex items-center gap-2 rounded-full bg-white/16 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/22"
            >
              Log game
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-white/14 px-4 py-4 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
              Overall win rate
            </p>
            <p className="mt-3 font-display text-4xl font-semibold">
              {formatPercent(dashboard.winRate)}
            </p>
          </div>
          <div className="rounded-3xl bg-white/14 px-4 py-4 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
              Games this week
            </p>
            <p className="mt-3 font-display text-4xl font-semibold">
              {dashboard.gamesThisWeek}
            </p>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricCard
          label="Win rate"
          value={formatPercent(dashboard.winRate)}
          helper={`${dashboard.totalGames} total games tracked`}
        />
        <MetricCard
          label="Top error"
          value={dashboard.mostCommonError.label}
          helper={`${dashboard.mostCommonError.count} total recent errors`}
          tone="warning"
        />
        <MetricCard
          label="Focus"
          value={
            dashboard.mostCommonError.trend === "worsening"
              ? "Urgent"
              : dashboard.mostCommonError.trend === "improving"
                ? "Working"
                : "Steady"
          }
          helper="How your main leak is trending"
          tone="neutral"
        />
      </div>

      <WeeklyChart trends={dashboard.weeklyTrends} />

      <Panel className="px-4 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)]">
              Recent Games
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-slate-900">
              Match log
            </h2>
          </div>
          <Link
            href="/history"
            className="text-sm font-semibold text-[color:var(--accent)]"
          >
            View all
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {games.slice(0, 4).map((game) => (
            (() => {
              const { opponentOne, opponentTwo } = getOpponentSlots(game.opponents);

              return (
            <div
              key={game.id}
              className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-4"
            >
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
                    with {game.partnerName || "No partner recorded"}
                  </p>
                  <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
                    Opponent 1: {opponentOne || "Not recorded"}
                  </p>
                  {opponentTwo ? (
                    <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
                      Opponent 2: {opponentTwo}
                    </p>
                  ) : null}
                  {!opponentTwo ? (
                    <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
                      Opponent 2: Not recorded
                    </p>
                  ) : null}
                  <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
                    Format: {opponentTwo ? "Doubles" : "Singles"}
                  </p>
                </div>
                <span
                  className={`pill ${
                    game.result === "win"
                      ? "bg-[color:var(--accent-soft)] text-[color:var(--accent)]"
                      : "bg-[color:var(--warning-soft)] text-[color:var(--warning)]"
                  }`}
                >
                  {game.scoreFor}-{game.scoreAgainst} {game.result}
                </span>
              </div>
            </div>
              );
            })()
          ))}
        </div>
      </Panel>

      <Panel className="px-4 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)]">
              Suggestions
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-slate-900">
              Improvement ideas
            </h2>
          </div>
          <div className="rounded-full bg-[color:var(--surface-muted)] p-2 text-[color:var(--accent)]">
            <Sparkles className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {dashboard.suggestions.map((suggestion) => (
            <div
              key={suggestion.title}
              className="rounded-3xl border border-[color:var(--border)] bg-white px-4 py-4"
            >
              <div className="flex items-center gap-2 text-[color:var(--accent)]">
                {suggestion.priority === "high" ? (
                  <Target className="h-4 w-4" />
                ) : (
                  <TrendingUp className="h-4 w-4" />
                )}
                <p className="text-sm font-semibold">{suggestion.title}</p>
              </div>
              <p className="mt-2 text-sm leading-6 text-[color:var(--ink-soft)]">
                {suggestion.body}
              </p>
            </div>
          ))}

          <div className="rounded-3xl border border-dashed border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Bot className="h-4 w-4 text-[color:var(--accent)]" />
                  AI coaching
                </p>
                <p className="mt-2 text-sm leading-6 text-[color:var(--ink-soft)]">
                  {canRequestAiCoach
                    ? "Ask for a fresh coaching read based on your last few games and notes."
                    : "The button is wired up, but no OpenAI key is configured yet, so fallback tips stay active."}
                </p>
              </div>
              <button
                type="button"
                onClick={requestCoach}
                disabled={isPending}
                className="rounded-full bg-[color:var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[color:var(--accent-alt)] disabled:cursor-wait disabled:opacity-70"
              >
                {isPending ? "Thinking..." : "Get insight"}
              </button>
            </div>
            {aiSuggestion ? (
              <div className="mt-4 rounded-3xl bg-white px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">
                  {aiSuggestion.title}
                </p>
                <p className="mt-2 text-sm leading-6 text-[color:var(--ink-soft)]">
                  {aiSuggestion.body}
                </p>
              </div>
            ) : null}
            {aiMessage ? (
              <p className="mt-4 text-sm leading-6 text-[color:var(--ink-soft)]">
                {aiMessage}
              </p>
            ) : null}
          </div>
        </div>
      </Panel>
    </>
  );
}
