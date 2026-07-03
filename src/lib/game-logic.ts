import { gameFormSchema } from "@/lib/validation";
import type { GameEntry, GameFormValues, GameResult } from "@/lib/types";

export function deriveResult(scoreFor: number, scoreAgainst: number): GameResult {
  return scoreFor > scoreAgainst ? "win" : "loss";
}

export function formatOpponentLabel(opponents: string[]) {
  return opponents.join(" / ");
}

export function getOpponentSlots(opponents: string[]) {
  return {
    opponentOne: opponents[0] ?? "",
    opponentTwo: opponents[1] ?? "",
  };
}

export function buildOpponentList(opponentOne: string, opponentTwo: string) {
  return [opponentOne.trim(), opponentTwo.trim()].filter(Boolean);
}

export function toFormValues(game?: GameEntry): GameFormValues {
  if (!game) {
    return {
      playedOn: new Date().toISOString().slice(0, 10),
      partnerName: "",
      opponentOne: "",
      opponentTwo: "",
      scoreFor: 11,
      scoreAgainst: 8,
      missedBadServes: 0,
      netReturnErrors: 0,
      notes: "",
    };
  }

  const { opponentOne, opponentTwo } = getOpponentSlots(game.opponents);

  return {
    playedOn: game.playedOn,
    partnerName: game.partnerName,
    opponentOne,
    opponentTwo,
    scoreFor: game.scoreFor,
    scoreAgainst: game.scoreAgainst,
    missedBadServes: game.missedBadServes,
    netReturnErrors: game.netReturnErrors,
    notes: game.notes,
  };
}

export function buildGameEntry(
  values: GameFormValues,
  existing?: GameEntry,
): GameEntry {
  const parsed = gameFormSchema.parse(values);
  const now = new Date().toISOString();

  return {
    id: existing?.id ?? crypto.randomUUID(),
    playedOn: parsed.playedOn,
    partnerName: parsed.partnerName.trim(),
    opponents: buildOpponentList(parsed.opponentOne, parsed.opponentTwo),
    scoreFor: parsed.scoreFor,
    scoreAgainst: parsed.scoreAgainst,
    result: deriveResult(parsed.scoreFor, parsed.scoreAgainst),
    missedBadServes: parsed.missedBadServes,
    netReturnErrors: parsed.netReturnErrors,
    notes: parsed.notes.trim(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    deletedAt: existing?.deletedAt ?? null,
    syncState: "pending",
  };
}

export function sortGamesByDate(games: GameEntry[]) {
  return [...games].sort((left, right) => {
    const playedDiff =
      new Date(right.playedOn).getTime() - new Date(left.playedOn).getTime();

    if (playedDiff !== 0) {
      return playedDiff;
    }

    return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime();
  });
}

export function getVisibleGames(games: GameEntry[]) {
  return sortGamesByDate(games.filter((game) => !game.deletedAt));
}
