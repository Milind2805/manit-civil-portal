import { createClient } from "@/lib/supabase/server";

export async function getUserAndRole() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isStaff: false, name: null as string | null };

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
}
