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
      className="mt-6 w-full border-2 border-ink bg-hivis px-4 py-3 text-lg font-black text-ink shadow-stake transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-stake-sm"
    >
      Continue with Google
    </button>
  );
}
