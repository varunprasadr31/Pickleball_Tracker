import { describeWeeklyMomentum } from "@/lib/analytics";
import { getVisibleGames } from "@/lib/game-logic";
import type { GameEntry, RankedError, Suggestion, WeeklyTrend } from "@/lib/types";

function buildServeSuggestion(averageMisses: number): Suggestion {
  return {
    type: "rule",
    priority: averageMisses >= 2 ? "high" : "medium",
    title: "Settle your pre-serve routine",
    body:
      averageMisses >= 2
        ? "Serve misses are costing free points. Slow down your toss, pick one target, and rehearse the same starting rhythm every game."
        : "Your serve is mostly solid. Keep the same routine and aim a little deeper to start points on your terms.",
  };
}

function buildNetSuggestion(averageNetErrors: number): Suggestion {
  return {
    type: "rule",
    priority: averageNetErrors >= 3 ? "high" : "medium",
    title: "Lift more on the return",
    body:
      averageNetErrors >= 3
        ? "Net return errors are the biggest leak right now. Aim 3 to 4 feet above the net and prioritize depth over pace."
        : "Your return shape looks manageable. Keep favoring height first, then add pace once the ball is clearing cleanly.",
  };
}

export function generateRuleSuggestions(
  games: GameEntry[],
  weeklyTrends: WeeklyTrend[],
  topError: RankedError,
): Suggestion[] {
  const visibleGames = getVisibleGames(games);
  const recentGames = visibleGames.slice(0, 5);
  const averageMisses =
    recentGames.reduce((sum, game) => sum + game.missedBadServes, 0) /
    Math.max(recentGames.length, 1);
  const averageNetErrors =
    recentGames.reduce((sum, game) => sum + game.netReturnErrors, 0) /
    Math.max(recentGames.length, 1);

  const suggestions = [
    topError.label === "Missed bad serves"
      ? buildServeSuggestion(averageMisses)
      : buildNetSuggestion(averageNetErrors),
    {
      type: "rule" as const,
      priority: "medium" as const,
      title: "Track one theme this week",
      body: describeWeeklyMomentum(weeklyTrends),
    },
  ];

  if (averageMisses > 0 && topError.label !== "Missed bad serves") {
    suggestions.push(buildServeSuggestion(averageMisses));
  }

  if (averageNetErrors > 0 && topError.label !== "Net return errors") {
    suggestions.push(buildNetSuggestion(averageNetErrors));
  }

  return suggestions.slice(0, 3);
}
