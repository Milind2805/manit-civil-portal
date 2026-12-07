"use client";

import { createClient } from "@/lib/supabase/client";

export default function GoogleButton() {
  async function signIn() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        // always show the account chooser so people pick their college account, not a personal one
        queryParams: { prompt: "select_account" },
      },
    });
  }

  return (
    <button
      onClick={signIn}
      className="mt-6 w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
    >
      Continue with Google
    </button>
  );
}
