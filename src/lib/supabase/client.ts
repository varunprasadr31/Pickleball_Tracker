"use client";

import { createBrowserClient } from "@supabase/ssr";

import { hasSupabaseConfig, publicSupabaseAnonKey, publicSupabaseUrl } from "@/lib/supabase/env";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export function getSupabaseBrowserClient() {
  if (!hasSupabaseConfig()) {
    return null;
  }

  if (!browserClient) {
    browserClient = createBrowserClient(publicSupabaseUrl, publicSupabaseAnonKey);
  }

  return browserClient;
}
