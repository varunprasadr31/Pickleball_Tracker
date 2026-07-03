import {
  eachWeekOfInterval,
  endOfWeek,
  format,
  isWithinInterval,
  startOfWeek,
  subWeeks,
} from "date-fns";

import { getVisibleGames } from "@/lib/game-logic";
import type { DashboardSummary, GameEntry, RankedError, WeeklyTrend } from "@/lib/types";

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function calculateWinRate(games: GameEntry[]) {
  if (games.length === 0) {
    return 0;
  }

  const wins = games.filter((game) => game.result === "win").length;
  return (wins / games.length) * 100;
}

export function buildWeeklyTrends(games: GameEntry[], weeksToShow = 8): WeeklyTrend[] {
  const visibleGames = getVisibleGames(games);
  const currentWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
  const firstWeek = subWeeks(currentWeek, weeksToShow - 1);

  const weeks = eachWeekOfInterval({
    start: firstWeek,
    end: currentWeek,
  });

  return weeks.map((weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    const gamesInWeek = visibleGames.filter((game) =>
      isWithinInterval(new Date(game.playedOn), {
        start: weekStart,
        end: weekEnd,
      }),
    );

    return {
      weekStart: format(weekStart, "yyyy-MM-dd"),
      gamesPlayed: gamesInWeek.length,
      winRate: calculateWinRate(gamesInWeek),
      avgMissedBadServes: average(gamesInWeek.map((game) => game.missedBadServes)),
      avgNetReturnErrors: average(gamesInWeek.map((game) => game.netReturnErrors)),
    };
  });
}

export function getMostCommonError(games: GameEntry[]): RankedError {
  const visibleGames = getVisibleGames(games);
  const recentGames = visibleGames.slice(0, 4);
  const previousGames = visibleGames.slice(4, 8);

  const serveCount = visibleGames.reduce(
    (sum, game) => sum + game.missedBadServes,
    0,
  );
  const netCount = visibleGames.reduce((sum, game) => sum + game.netReturnErrors, 0);

  const currentIsServe = serveCount >= netCount;
  const label = currentIsServe ? "Missed bad serves" : "Net return errors";
  const count = currentIsServe ? serveCount : netCount;

  const recentValue = recentGames.reduce(
    (sum, game) =>
      sum + (currentIsServe ? game.missedBadServes : game.netReturnErrors),
    0,
  );
  const previousValue = previousGames.reduce(
    (sum, game) =>
      sum + (currentIsServe ? game.missedBadServes : game.netReturnErrors),
    0,
  );

  let trend: RankedError["trend"] = "steady";

  if (recentValue > previousValue) {
    trend = "worsening";
  } else if (recentValue < previousValue) {
    trend = "improving";
  }

  return { label, count, trend };
}

export function describeWeeklyMomentum(weeklyTrends: WeeklyTrend[]) {
  const recent = weeklyTrends.at(-1);
  const previous = weeklyTrends.at(-2);

  if (!recent || !previous) {
    return "You are building your baseline.";
  }

  if (recent.winRate > previous.winRate) {
    return "Win rate is trending up week over week.";
  }

  if (recent.winRate < previous.winRate) {
    return "Recent results dipped, so focus on your easiest point-saving adjustment.";
  }

  return "Your win rate is steady, which is a good time to refine one recurring error.";
}

export function summarizeDashboard(
  games: GameEntry[],
  suggestions: DashboardSummary["suggestions"],
): DashboardSummary {
  const visibleGames = getVisibleGames(games);
  const weeklyTrends = buildWeeklyTrends(visibleGames);
  const gamesThisWeek = weeklyTrends.at(-1)?.gamesPlayed ?? 0;

  return {
    totalGames: visibleGames.length,
    gamesThisWeek,
    winRate: calculateWinRate(visibleGames),
    averageMissedBadServes: average(
      visibleGames.map((game) => game.missedBadServes),
    ),
    averageNetReturnErrors: average(
      visibleGames.map((game) => game.netReturnErrors),
    ),
    mostCommonError: getMostCommonError(visibleGames),
    weeklyTrends,
    recentGames: visibleGames.slice(0, 5),
    suggestions,
  };
}
