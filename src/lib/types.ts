export type GameResult = "win" | "loss";
export type AppMode = "demo" | "cloud";
export type SyncState = "synced" | "pending";
export type SuggestionPriority = "high" | "medium" | "low";

export interface GameEntry {
  id: string;
  playedOn: string;
  partnerName: string;
  opponents: string[];
  scoreFor: number;
  scoreAgainst: number;
  result: GameResult;
  missedBadServes: number;
  netReturnErrors: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  syncState: SyncState;
}

export interface GameFormValues {
  playedOn: string;
  partnerName: string;
  opponentOne: string;
  opponentTwo: string;
  scoreFor: number;
  scoreAgainst: number;
  missedBadServes: number;
  netReturnErrors: number;
  notes: string;
}

export interface WeeklyTrend {
  weekStart: string;
  gamesPlayed: number;
  winRate: number;
  avgMissedBadServes: number;
  avgNetReturnErrors: number;
}

export interface RankedError {
  label: string;
  count: number;
  trend: "improving" | "steady" | "worsening";
}

export interface Suggestion {
  type: "rule" | "ai";
  title: string;
  body: string;
  priority: SuggestionPriority;
}

export interface DashboardSummary {
  totalGames: number;
  gamesThisWeek: number;
  winRate: number;
  averageMissedBadServes: number;
  averageNetReturnErrors: number;
  mostCommonError: RankedError;
  weeklyTrends: WeeklyTrend[];
  recentGames: GameEntry[];
  suggestions: Suggestion[];
}

export type SyncMutationKind = "create" | "update" | "delete";

export interface SyncMutation {
  id: string;
  kind: SyncMutationKind;
  gameId: string;
  snapshot: GameEntry;
  queuedAt: string;
}

export interface CoachRequestPayload {
  summary: {
    totalGames: number;
    winRate: number;
    gamesThisWeek: number;
    topError: string;
    recentTrend: string;
  };
  weeklyTrends: WeeklyTrend[];
  recentGames: Array<
    Pick<
      GameEntry,
      | "playedOn"
      | "partnerName"
      | "opponents"
      | "scoreFor"
      | "scoreAgainst"
      | "missedBadServes"
      | "netReturnErrors"
      | "notes"
    >
  >;
  notes: string[];
}

export interface CoachResponse {
  suggestion: Suggestion;
}

export interface SessionProfile {
  email: string | null;
  userId: string | null;
}

export interface OfflineSnapshot {
  games: GameEntry[];
  mutations: SyncMutation[];
  lastSyncedAt: string | null;
}
