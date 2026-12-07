import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Subject } from "@/lib/types";

export default async function Home() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subjects")
    .select("*")
    .eq("branch", "civil")
    .order("semester")
    .order("category")
    .order("name");

  if (error) {
    return <p className="text-red-600">Could not load subjects: {error.message}</p>;
  }

  const subjects = (data ?? []) as Subject[];
  const bySemester = new Map<number, Subject[]>();
  for (const s of subjects) {
    bySemester.set(s.semester, [...(bySemester.get(s.semester) ?? []), s]);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Civil Engineering – Resources</h1>
        <p className="text-sm text-slate-600">Pick a semester, then a subject.</p>
      </div>

      {[...bySemester.entries()].map(([sem, list]) => (
        <section key={sem}>
          <h2 className="mb-3 text-lg font-medium">Semester {sem}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s) => (
              <Link
                key={s.id}
                href={`/subjects/${s.id}`}
                className="rounded-lg border bg-white p-4 hover:border-slate-400"
              >
                <div className="text-xs text-slate-500">
                  {s.code} · {s.category}
                </div>
                <div className="mt-1 font-medium">{s.name}</div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
