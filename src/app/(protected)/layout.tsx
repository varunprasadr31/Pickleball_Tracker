import { AppProvider } from "@/components/providers/app-provider";
import { MobileShell } from "@/components/mobile-shell";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { SessionProfile } from "@/lib/types";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await getSupabaseServerClient();
  const mode = hasSupabaseConfig() ? "cloud" : "demo";
  let profile: SessionProfile = { email: null, userId: null };

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    profile = {
      email: user?.email ?? null,
      userId: user?.id ?? null,
    };
  }

  return (
    <AppProvider initialMode={mode} initialProfile={profile}>
      <MobileShell>{children}</MobileShell>
    </AppProvider>
  );
}
