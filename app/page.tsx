import { createClient } from "@/lib/supabase/server";
import type { Subject } from "@/lib/types";
import HomeBrowser, { type Counts } from "@/components/HomeBrowser";
import Landing from "@/components/Landing";
import Link from "next/link";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Visitors who are not signed in see a public page that explains what the site is (Google checks this page).
  if (!user) return <Landing />;

  const [{ data, error }, { data: res }] = await Promise.all([
    supabase.from("subjects").select("*").eq("branch", "civil").order("semester").order("category").order("name"),
    // Approved files only (RLS), used for the little "4 PYQs" chips. Fine for a few thousand files.
    supabase.from("resources").select("subject_id, type").eq("status", "approved").limit(5000),
  ]);

  if (error) {
    return <p role="alert" className="border-2 border-loc-red bg-loc-red/10 p-3 font-bold text-loc-red">Could not load subjects: {error.message}</p>;
  }

  const counts: Counts = {};
  for (const r of (res ?? []) as { subject_id: number; type: string }[]) {
    const c = (counts[r.subject_id] ??= { pyq: 0, notes: 0, book: 0, total: 0 });
    c.total++;
    if (r.type === "pyq") c.pyq++;
    else if (r.type === "notes") c.notes++;
    else if (r.type === "book") c.book++;
  }

  return (
    <>
      <HomeBrowser subjects={(data ?? []) as Subject[]} counts={counts} />
      <p className="mt-12 border-t-2 border-ink/15 pt-5 text-center text-sm font-semibold text-ink/70">
        Created by <span className="font-extrabold text-ink">Milind Kumar Singh</span>, Civil Engineering, MANIT Bhopal
        {" | "}
        <Link href="/privacy" className="font-bold underline">
          Privacy policy
        </Link>
      </p>
    </>
  );
}
