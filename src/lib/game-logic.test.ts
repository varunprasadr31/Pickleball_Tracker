import { buildGameEntry, deriveResult, formatOpponentLabel } from "@/lib/game-logic";

describe("game logic", () => {
  it("derives a win when your score is higher", () => {
    expect(deriveResult(11, 8)).toBe("win");
    expect(deriveResult(8, 11)).toBe("loss");
  });

  it("builds a normalized game entry from form values", () => {
    const game = buildGameEntry({
      playedOn: "2026-06-28",
      partnerName: "Jordan Lee",
      opponentOne: "Patel",
      opponentTwo: "Gomez",
      scoreFor: 11,
      scoreAgainst: 9,
      missedBadServes: 2,
      netReturnErrors: 1,
      notes: "Stayed calm late in the game.",
    });

    expect(game.opponents).toEqual(["Patel", "Gomez"]);
    expect(game.result).toBe("win");
    expect(game.deletedAt).toBeNull();
  });

  it("formats opponent labels cleanly", () => {
    expect(formatOpponentLabel(["Patel", "Gomez"])).toBe("Patel / Gomez");
  });

  it("keeps opponent two optional", () => {
    const game = buildGameEntry({
      playedOn: "2026-06-28",
      partnerName: "",
      opponentOne: "Patel",
      opponentTwo: "",
      scoreFor: 11,
      scoreAgainst: 7,
      missedBadServes: 0,
      netReturnErrors: 1,
      notes: "",
    });

    expect(game.opponents).toEqual(["Patel"]);
  });
});
