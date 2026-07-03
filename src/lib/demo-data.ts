import { formatISO, subDays } from "date-fns";

import type { GameEntry } from "@/lib/types";
import { deriveResult } from "@/lib/game-logic";

function createGame(offset: number, values: Partial<GameEntry>): GameEntry {
  const playedOn = formatISO(subDays(new Date(), offset), { representation: "date" });
  const scoreFor = values.scoreFor ?? 11;
  const scoreAgainst = values.scoreAgainst ?? 8;
  const stamp = `${playedOn}T18:30:00.000Z`;

  return {
    id: crypto.randomUUID(),
    playedOn,
    partnerName: values.partnerName ?? "Jordan Lee",
    opponents: values.opponents ?? ["Patel", "Gomez"],
    scoreFor,
    scoreAgainst,
    result: deriveResult(scoreFor, scoreAgainst),
    missedBadServes: values.missedBadServes ?? 1,
    netReturnErrors: values.netReturnErrors ?? 2,
    notes: values.notes ?? "",
    createdAt: stamp,
    updatedAt: stamp,
    deletedAt: null,
    syncState: "synced",
  };
}

export function createDemoGames() {
  return [
    createGame(1, {
      scoreFor: 11,
      scoreAgainst: 8,
      missedBadServes: 1,
      netReturnErrors: 3,
      notes: "Played best when I lifted crosscourt returns.",
    }),
    createGame(3, {
      partnerName: "Kim Nguyen",
      opponents: ["Ramos", "Diaz"],
      scoreFor: 8,
      scoreAgainst: 11,
      missedBadServes: 3,
      netReturnErrors: 2,
      notes: "Serve rhythm rushed when the score got tight.",
    }),
    createGame(6, {
      partnerName: "Casey Tran",
      opponents: ["Stone", "Grant"],
      scoreFor: 11,
      scoreAgainst: 6,
      missedBadServes: 0,
      netReturnErrors: 1,
      notes: "Third shot height felt controlled.",
    }),
  ];
}
