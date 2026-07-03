"use client";

import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
} from "react";

import { buildWeeklyTrends, getMostCommonError, summarizeDashboard } from "@/lib/analytics";
import { createDemoGames } from "@/lib/demo-data";
import { buildGameEntry, getVisibleGames, sortGamesByDate } from "@/lib/game-logic";
import {
  loadOfflineSnapshot,
  persistGames,
  persistLastSyncedAt,
  persistMutations,
} from "@/lib/offline/db";
import {
  applyOptimisticGame,
  markGameDeleted,
  mergeRemoteGames,
  stageMutation,
} from "@/lib/offline/sync-engine";
import {
  fetchRemoteGames,
  getSessionProfile,
  softDeleteRemoteGame,
  upsertRemoteGame,
} from "@/lib/supabase/repository";
import { generateRuleSuggestions } from "@/lib/suggestions";
import type {
  AppMode,
  DashboardSummary,
  GameEntry,
  GameFormValues,
  SessionProfile,
  SyncMutation,
} from "@/lib/types";

interface AppContextValue {
  mode: AppMode;
  profile: SessionProfile;
  games: GameEntry[];
  allGames: GameEntry[];
  dashboard: DashboardSummary;
  isReady: boolean;
  isSyncing: boolean;
  isOnline: boolean;
  pendingCount: number;
  statusMessage: string | null;
  lastSyncedAt: string | null;
  saveGame: (values: GameFormValues, existingId?: string) => Promise<string>;
  deleteGame: (gameId: string) => Promise<void>;
  getGame: (gameId: string) => GameEntry | undefined;
  refreshRemote: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof window === "undefined" ? true : window.navigator.onLine,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

export function AppProvider({
  children,
  initialMode,
  initialProfile,
}: {
  children: React.ReactNode;
  initialMode: AppMode;
  initialProfile: SessionProfile;
}) {
  const [games, setGames] = useState<GameEntry[]>([]);
  const [mutations, setMutations] = useState<SyncMutation[]>([]);
  const [profile, setProfile] = useState<SessionProfile>(initialProfile);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(
    initialMode === "demo"
      ? "Demo mode is active. Your games stay on this device until Supabase is configured."
      : "Ready to sync your latest matches.",
  );
  const [isReady, setIsReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const isOnline = useOnlineStatus();

  async function syncNow(
    candidateGames: GameEntry[] = games,
    candidateMutations: SyncMutation[] = mutations,
  ) {
    if (initialMode !== "cloud" || !isOnline || !isReady || isSyncing) {
      return;
    }

    const nextProfile = await getSessionProfile();

    if (!nextProfile.userId) {
      return;
    }

    setIsSyncing(true);

    try {
      for (const mutation of candidateMutations) {
        if (mutation.kind === "delete") {
          await softDeleteRemoteGame(mutation.snapshot, nextProfile.userId);
        } else {
          await upsertRemoteGame(mutation.snapshot, nextProfile.userId);
        }
      }

      const remoteGames = await fetchRemoteGames();
      const syncedGames = mergeRemoteGames(candidateGames, remoteGames).map((game) =>
        game.deletedAt
          ? game
          : {
              ...game,
              syncState: "synced" as const,
            },
      );
      const syncedAt = new Date().toISOString();

      startTransition(() => {
        setGames(syncedGames);
        setMutations([]);
        setLastSyncedAt(syncedAt);
        setStatusMessage("Synced with Supabase.");
      });

      await Promise.all([
        persistGames(syncedGames),
        persistMutations([]),
        persistLastSyncedAt(syncedAt),
      ]);
    } catch (error) {
      console.error(error);
      setStatusMessage(
        "Your updates are saved locally and will retry automatically when the connection settles.",
      );
    } finally {
      setIsSyncing(false);
    }
  }

  useEffect(() => {
    let isCancelled = false;

    void (async () => {
      const snapshot = await loadOfflineSnapshot();
      let cachedGames = snapshot.games;

      if (initialMode === "demo" && cachedGames.length === 0) {
        cachedGames = createDemoGames();
        await persistGames(cachedGames);
      }

      const nextProfile = await getSessionProfile();

      if (isCancelled) {
        return;
      }

      startTransition(() => {
        setGames(sortGamesByDate(cachedGames));
        setMutations(snapshot.mutations);
        setLastSyncedAt(snapshot.lastSyncedAt);
        setProfile(nextProfile);
        setIsReady(true);
      });
    })();

    return () => {
      isCancelled = true;
    };
  }, [initialMode]);

  useEffect(() => {
    if (!isReady || initialMode !== "cloud" || !isOnline) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void syncNow();
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
    // `syncNow` intentionally stays out of the dependency list so we only trigger
    // background sync from connectivity/readiness changes and queue length changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMode, isOnline, isReady, mutations.length]);

  const saveGame = async (values: GameFormValues, existingId?: string) => {
    const existingGame = games.find((game) => game.id === existingId);
    const builtGame = buildGameEntry(values, existingGame);
    const nextGame =
      initialMode === "demo"
        ? { ...builtGame, syncState: "synced" as const }
        : builtGame;
    const nextGames = applyOptimisticGame(games, nextGame);
    const nextMutation: SyncMutation | null =
      initialMode === "cloud"
        ? {
            id: crypto.randomUUID(),
            kind: existingGame ? "update" : "create",
            gameId: nextGame.id,
            snapshot: nextGame,
            queuedAt: new Date().toISOString(),
          }
        : null;
    const nextMutations = nextMutation
      ? stageMutation(mutations, nextMutation)
      : mutations;

    startTransition(() => {
      setGames(nextGames);
      setMutations(nextMutations);
      setStatusMessage(
        initialMode === "demo"
          ? "Saved on this device."
          : isOnline
            ? "Saving and syncing your game..."
            : "Saved offline. It will sync when you reconnect.",
      );
    });

    await Promise.all([persistGames(nextGames), persistMutations(nextMutations)]);

    if (initialMode === "cloud" && isOnline) {
      void syncNow(nextGames, nextMutations);
    }

    return nextGame.id;
  };

  const deleteGame = async (gameId: string) => {
    const existingGame = games.find((game) => game.id === gameId);

    if (!existingGame) {
      return;
    }

    const deletedAt = new Date().toISOString();
    const nextGames = markGameDeleted(games, gameId, deletedAt).map((game) =>
      game.id === gameId && initialMode === "demo"
        ? { ...game, syncState: "synced" as const }
        : game,
    );
    const deletedSnapshot = {
      ...existingGame,
      deletedAt,
      updatedAt: deletedAt,
      syncState: initialMode === "cloud" ? ("pending" as const) : ("synced" as const),
    };
    const deleteMutation: SyncMutation | null =
      initialMode === "cloud"
        ? {
            id: crypto.randomUUID(),
            kind: "delete",
            gameId,
            snapshot: deletedSnapshot,
            queuedAt: deletedAt,
          }
        : null;
    const nextMutations = deleteMutation
      ? stageMutation(mutations, deleteMutation)
      : mutations;

    startTransition(() => {
      setGames(nextGames);
      setMutations(nextMutations);
      setStatusMessage(
        initialMode === "demo"
          ? "Game removed from this device."
          : isOnline
            ? "Removing the game and syncing..."
            : "Game removed locally. The delete will sync later.",
      );
    });

    await Promise.all([persistGames(nextGames), persistMutations(nextMutations)]);

    if (initialMode === "cloud" && isOnline) {
      void syncNow(nextGames, nextMutations);
    }
  };

  const refreshRemote = async () => {
    if (initialMode === "cloud") {
      await syncNow();
    }
  };

  const signOut = async () => {
    if (initialMode === "demo") {
      return;
    }

    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
    window.location.href = "/auth";
  };

  const visibleGames = getVisibleGames(games);
  const weeklyTrends = buildWeeklyTrends(visibleGames);
  const topError = getMostCommonError(visibleGames);
  const dashboard = summarizeDashboard(
    visibleGames,
    generateRuleSuggestions(visibleGames, weeklyTrends, topError),
  );

  return (
    <AppContext.Provider
      value={{
        mode: initialMode,
        profile,
        games: visibleGames,
        allGames: sortGamesByDate(games),
        dashboard,
        isReady,
        isSyncing,
        isOnline,
        pendingCount: mutations.length,
        statusMessage,
        lastSyncedAt,
        saveGame,
        deleteGame,
        getGame: (gameId) => games.find((game) => game.id === gameId),
        refreshRemote,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppData must be used within the AppProvider.");
  }

  return context;
}
