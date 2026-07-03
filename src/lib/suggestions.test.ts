import { generateRuleSuggestions } from "@/lib/suggestions";
import type { GameEntry, RankedError, WeeklyTrend } from "@/lib/types";

const games: GameEntry[] = [
  {
    id: "1",
    playedOn: "2026-06-26",
    partnerName: "Jordan Lee",
    opponents: ["Patel", "Gomez"],
    scoreFor: 11,
    scoreAgainst: 8,
    result: "win",
    missedBadServes: 0,
    netReturnErrors: 4,
    notes: "",
    createdAt: "2026-06-26T15:00:00.000Z",
    updatedAt: "2026-06-26T15:00:00.000Z",
    deletedAt: null,
    syncState: "synced",
  },
];

const weeklyTrends: WeeklyTrend[] = [
  {
    weekStart: "2026-06-16",
    gamesPlayed: 2,
    winRate: 40,
    avgMissedBadServes: 2,
    avgNetReturnErrors: 2,
  },
  {
    weekStart: "2026-06-23",
    gamesPlayed: 2,
    winRate: 65,
    avgMissedBadServes: 1,
    avgNetReturnErrors: 3,
  },
];

describe("rule-based suggestions", () => {
  it("prioritizes the top tracked error", () => {
    const topError: RankedError = {
      label: "Net return errors",
      count: 4,
      trend: "worsening",
    };

    const suggestions = generateRuleSuggestions(games, weeklyTrends, topError);

    expect(suggestions[0]?.title).toMatch(/return/i);
    expect(suggestions.length).toBeGreaterThanOrEqual(2);
  });
});
