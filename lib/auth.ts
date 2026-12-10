import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Who is signed in, plus their role. Wrapped in cache() so the layout and the page
 * share one result per request instead of each asking Supabase again.
 * getClaims() checks the token locally when Supabase uses asymmetric signing keys
 * (no network round trip); actions that change data still call getUser().
 */
export const getUserAndRole = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return { supabase, user: null, isStaff: false, name: null as string | null };

  const user = { id: claims.sub as string, email: (claims.email as string | undefined) ?? null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    supabase,
    user,
    isStaff: profile?.role === "admin" || profile?.role === "moderator",
    name: (profile?.name as string | null) ?? user.email ?? null,
  };
});
