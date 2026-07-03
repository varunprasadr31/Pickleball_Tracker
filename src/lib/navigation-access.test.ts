import { resolveAccess } from "@/lib/navigation-access";

describe("route access rules", () => {
  it("allows everything when Supabase is not configured", () => {
    expect(resolveAccess("/dashboard", false, false)).toEqual({ allow: true });
  });

  it("redirects anonymous users away from protected routes", () => {
    expect(resolveAccess("/history", true, false)).toEqual({
      allow: false,
      redirectTo: "/auth",
    });
  });

  it("redirects authenticated users away from the auth screen", () => {
    expect(resolveAccess("/auth", true, true)).toEqual({
      allow: false,
      redirectTo: "/dashboard",
    });
  });
});
