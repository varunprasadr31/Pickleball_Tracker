import type { SessionProfile, GameEntry } from "@/lib/types";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface SupabaseGameRow {
  id: string;
  user_id: string;
  played_on: string;
  partner_name: string | null;
  opponents: string[];
  score_for: number;
  score_against: number;
  result: "win" | "loss";
  missed_bad_serves: number;
  net_return_errors: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export function mapRowToGame(row: SupabaseGameRow): GameEntry {
  return {
    id: row.id,
    playedOn: row.played_on,
    partnerName: row.partner_name ?? "",
    opponents: row.opponents,
    scoreFor: row.score_for,
    scoreAgainst: row.score_against,
    result: row.result,
    missedBadServes: row.missed_bad_serves,
    netReturnErrors: row.net_return_errors,
    notes: row.notes ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
    syncState: "synced",
  };
}

export function mapGameToRow(game: GameEntry, userId: string) {
  return {
    id: game.id,
    user_id: userId,
    played_on: game.playedOn,
    partner_name: game.partnerName || null,
    opponents: game.opponents,
    score_for: game.scoreFor,
    score_against: game.scoreAgainst,
    result: game.result,
    missed_bad_serves: game.missedBadServes,
    net_return_errors: game.netReturnErrors,
    notes: game.notes || null,
    created_at: game.createdAt,
    updated_at: game.updatedAt,
    deleted_at: game.deletedAt,
  };
}

export async function getSessionProfile(): Promise<SessionProfile> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return { email: "demo@pickleball.local", userId: "demo-user" };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    email: user?.email ?? null,
    userId: user?.id ?? null,
  };
}

export async function fetchRemoteGames() {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("games")
    .select("*")
    .order("played_on", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row: SupabaseGameRow) => mapRowToGame(row));
}

export async function upsertRemoteGame(game: GameEntry, userId: string) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return;
  }

  const { error } = await supabase.from("games").upsert(mapGameToRow(game, userId));

  if (error) {
    throw error;
  }
}

export async function softDeleteRemoteGame(game: GameEntry, userId: string) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return;
  }

  const { error } = await supabase
    .from("games")
    .upsert(mapGameToRow(game, userId));

  if (error) {
    throw error;
  }
}
