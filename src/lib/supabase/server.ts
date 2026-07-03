import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { hasSupabaseConfig, publicSupabaseAnonKey, publicSupabaseUrl } from "@/lib/supabase/env";

export async function getSupabaseServerClient() {
  if (!hasSupabaseConfig()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(publicSupabaseUrl, publicSupabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Setting cookies inside a Server Component render can fail. Route handlers
          // and middleware still apply the correct session updates.
        }
      },
    },
  });
}
