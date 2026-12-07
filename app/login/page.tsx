"use client";

import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  async function signIn() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  return (
    <div className="mx-auto mt-24 max-w-sm rounded-lg border bg-white p-8 text-center shadow-sm">
      <h1 className="text-xl font-semibold">MANIT Civil Portal</h1>
      <p className="mt-2 text-sm text-slate-600">
        PYQs, notes and books for civil engineering students.
      </p>
      <button
        onClick={signIn}
        className="mt-6 w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
      >
        Continue with Google
      </button>
      <p className="mt-4 text-xs text-slate-500">
        By continuing you agree to our{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>
        .
      </p>
    </div>
  );
}
