export interface AccessDecision {
  allow: boolean;
  redirectTo?: string;
}

const PROTECTED_PREFIXES = ["/dashboard", "/history", "/log"];

export function resolveAccess(
  pathname: string,
  hasSupabaseConfig: boolean,
  isAuthenticated: boolean,
): AccessDecision {
  if (!hasSupabaseConfig) {
    return { allow: true };
  }

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (pathname === "/auth" && isAuthenticated) {
    return { allow: false, redirectTo: "/dashboard" };
  }

  if (isProtected && !isAuthenticated) {
    return { allow: false, redirectTo: "/auth" };
  }

  return { allow: true };
}
