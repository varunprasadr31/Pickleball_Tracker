import { openDB } from "idb";

import type { GameEntry, OfflineSnapshot, SyncMutation } from "@/lib/types";

const DB_NAME = "pickleball-tracker";
const DB_VERSION = 1;
const GAMES_STORE = "games";
const MUTATIONS_STORE = "mutations";
const META_STORE = "meta";

async function getDb() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(GAMES_STORE)) {
        database.createObjectStore(GAMES_STORE, { keyPath: "id" });
      }

      if (!database.objectStoreNames.contains(MUTATIONS_STORE)) {
        database.createObjectStore(MUTATIONS_STORE, { keyPath: "id" });
      }

      if (!database.objectStoreNames.contains(META_STORE)) {
        database.createObjectStore(META_STORE);
      }
    },
  });
}

export async function loadOfflineSnapshot(): Promise<OfflineSnapshot> {
  const db = await getDb();
  const games = (await db.getAll(GAMES_STORE)) as GameEntry[];
  const mutations = (await db.getAll(MUTATIONS_STORE)) as SyncMutation[];
  const lastSyncedAt = (await db.get(META_STORE, "lastSyncedAt")) as
    | string
    | null
    | undefined;

  return {
    games,
    mutations,
    lastSyncedAt: lastSyncedAt ?? null,
  };
}

export async function persistGames(games: GameEntry[]) {
  const db = await getDb();
  const transaction = db.transaction(GAMES_STORE, "readwrite");
  await transaction.store.clear();

  for (const game of games) {
    await transaction.store.put(game);
  }

  await transaction.done;
}

export async function persistMutations(mutations: SyncMutation[]) {
  const db = await getDb();
  const transaction = db.transaction(MUTATIONS_STORE, "readwrite");
  await transaction.store.clear();

  for (const mutation of mutations) {
    await transaction.store.put(mutation);
  }

  await transaction.done;
}

export async function persistLastSyncedAt(lastSyncedAt: string | null) {
  const db = await getDb();

  if (!lastSyncedAt) {
    await db.delete(META_STORE, "lastSyncedAt");
    return;
  }

  await db.put(META_STORE, lastSyncedAt, "lastSyncedAt");
}
