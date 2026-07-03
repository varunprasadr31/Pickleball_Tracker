import type { GameEntry, SyncMutation } from "@/lib/types";
import { sortGamesByDate } from "@/lib/game-logic";

export function upsertGame(games: GameEntry[], nextGame: GameEntry): GameEntry[] {
  const remaining = games.filter((game) => game.id !== nextGame.id);
  return sortGamesByDate([...remaining, nextGame]);
}

export function removePendingCreate(
  queue: SyncMutation[],
  gameId: string,
): SyncMutation[] {
  return queue.filter(
    (mutation) => !(mutation.gameId === gameId && mutation.kind === "create"),
  );
}

export function stageMutation(
  queue: SyncMutation[],
  next: SyncMutation,
): SyncMutation[] {
  const existing = queue.filter((mutation) => mutation.gameId === next.gameId);
  const last = existing.at(-1);

  if (!last) {
    return [...queue, next];
  }

  const withoutExisting = queue.filter((mutation) => mutation.gameId !== next.gameId);

  if (last.kind === "create" && next.kind === "update") {
    return [
      ...withoutExisting,
      {
        ...next,
        kind: "create" as const,
      },
    ];
  }

  if (last.kind === "create" && next.kind === "delete") {
    return removePendingCreate(queue, next.gameId);
  }

  if (last.kind === "update" && next.kind === "update") {
    return [...withoutExisting, next];
  }

  if (last.kind === "delete") {
    return queue;
  }

  return [...withoutExisting, next];
}

export function applyOptimisticGame(
  games: GameEntry[],
  nextGame: GameEntry,
): GameEntry[] {
  return upsertGame(games, nextGame);
}

export function markGameDeleted(
  games: GameEntry[],
  gameId: string,
  deletedAt: string,
): GameEntry[] {
  return games.map((game) =>
    game.id === gameId
      ? {
          ...game,
          deletedAt,
          updatedAt: deletedAt,
          syncState: "pending" as const,
        }
      : game,
  );
}

export function mergeRemoteGames(
  localGames: GameEntry[],
  remoteGames: GameEntry[],
): GameEntry[] {
  const gameMap = new Map<string, GameEntry>();

  [...localGames, ...remoteGames].forEach((game) => {
    const existing = gameMap.get(game.id);

    if (!existing) {
      gameMap.set(game.id, game);
      return;
    }

    const existingTime = new Date(existing.updatedAt).getTime();
    const candidateTime = new Date(game.updatedAt).getTime();

    gameMap.set(game.id, candidateTime >= existingTime ? game : existing);
  });

  return sortGamesByDate([...gameMap.values()]);
}
