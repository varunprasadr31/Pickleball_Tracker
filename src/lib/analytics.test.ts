import { buildWeeklyTrends, calculateWinRate, getMostCommonError } from "@/lib/analytics";
import type { GameEntry } from "@/lib/types";

function createGame(overrides: Partial<GameEntry>): GameEntry {
  return {
    id: crypto.randomUUID(),
    playedOn: "2026-06-20",
    partnerName: "Jordan Lee",
    opponents: ["Patel", "Gomez"],
    scoreFor: 11,
    scoreAgainst: 8,
    result: "win",
    missedBadServes: 1,
    netReturnErrors: 2,
    notes: "",
    createdAt: "2026-06-20T15:00:00.000Z",
    updatedAt: "2026-06-20T15:00:00.000Z",
    deletedAt: null,
    syncState: "synced",
    ...overrides,
  };
}

describe("analytics", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-28T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calculates win rate correctly", () => {
    const games = [
      createGame({ result: "win" }),
      createGame({ id: "2", result: "loss", scoreFor: 8, scoreAgainst: 11 }),
      createGame({ id: "3", result: "win" }),
    ];

    expect(calculateWinRate(games)).toBeCloseTo(66.666, 1);
  });

  it("builds weekly trends across the requested window", () => {
    const games = [
      createGame({ playedOn: "2026-06-24" }),
      createGame({
        id: "2",
        playedOn: "2026-06-10",
        missedBadServes: 3,
        netReturnErrors: 1,
      }),
    ];

    const trends = buildWeeklyTrends(games, 3);

    expect(trends).toHaveLength(3);
    expect(trends[0]).toMatchObject({
      gamesPlayed: expect.any(Number),
      winRate: expect.any(Number),
      avgMissedBadServes: expect.any(Number),
      avgNetReturnErrors: expect.any(Number),
    });
  });

  it("identifies the most common error category", () => {
    const games = [
      createGame({ missedBadServes: 1, netReturnErrors: 5 }),
      createGame({ id: "2", missedBadServes: 0, netReturnErrors: 4 }),
    ];

    expect(getMostCommonError(games).label).toBe("Net return errors");
  });
});
