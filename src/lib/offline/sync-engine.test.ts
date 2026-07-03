import type { GameEntry, SyncMutation } from "@/lib/types";

import { stageMutation } from "@/lib/offline/sync-engine";

function createGame(): GameEntry {
  return {
    id: "game-1",
    playedOn: "2026-06-28",
    partnerName: "",
    opponents: ["Patel"],
    scoreFor: 11,
    scoreAgainst: 7,
    result: "win",
    missedBadServes: 1,
    netReturnErrors: 2,
    notes: "",
    createdAt: "2026-06-28T16:00:00.000Z",
    updatedAt: "2026-06-28T16:00:00.000Z",
    deletedAt: null,
    syncState: "pending",
  };
}

function mutation(kind: SyncMutation["kind"], snapshot = createGame()): SyncMutation {
  return {
    id: crypto.randomUUID(),
    kind,
    gameId: snapshot.id,
    snapshot,
    queuedAt: snapshot.updatedAt,
  };
}

describe("sync queue compaction", () => {
  it("keeps a create mutation when it is followed by an update", () => {
    const game = createGame();
    const queued = stageMutation(
      [mutation("create", game)],
      mutation("update", { ...game, notes: "Updated note" }),
    );

    expect(queued).toHaveLength(1);
    expect(queued[0]?.kind).toBe("create");
    expect(queued[0]?.snapshot.notes).toBe("Updated note");
  });

  it("removes an unsynced create when the same game is deleted before syncing", () => {
    const queued = stageMutation(
      [mutation("create")],
      mutation("delete", { ...createGame(), deletedAt: "2026-06-28T17:00:00.000Z" }),
    );

    expect(queued).toEqual([]);
  });
});
