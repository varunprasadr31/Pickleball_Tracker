import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { resolveAccess } from "@/lib/navigation-access";
import { hasSupabaseConfig, publicSupabaseAnonKey, publicSupabaseUrl } from "@/lib/supabase/env";

export async function updateSession(request: NextRequest) {
  if (!hasSupabaseConfig()) {
    return NextResponse.next();
  }

  const response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(publicSupabaseUrl, publicSupabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const access = resolveAccess(
    request.nextUrl.pathname,
    true,
    Boolean(user),
  );

  if (!access.allow && access.redirectTo) {
    const redirectResponse = NextResponse.redirect(
      new URL(access.redirectTo, request.url),
    );

    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    return redirectResponse;
  }

  return response;
}
