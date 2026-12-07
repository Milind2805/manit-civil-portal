import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reportResource } from "@/app/actions";
import { RESOURCE_TYPES, type Resource, type Subject } from "@/lib/types";

export default async function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const subjectId = Number(id);
  if (!Number.isInteger(subjectId)) notFound();

  const supabase = await createClient();
  const { data: subject } = await supabase
    .from("subjects")
    .select("*")
    .eq("id", subjectId)
    .maybeSingle();
  if (!subject) notFound();
  const s = subject as Subject;

  // RLS already limits this to approved resources + your own uploads (+ everything for staff)
  const { data } = await supabase
    .from("resources")
    .select("*")
    .eq("subject_id", subjectId)
    .order("exam_year", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  const all = (data ?? []) as Resource[];

  const approved = all.filter((r) => r.status === "approved");
  const mine = all.filter((r) => r.status !== "approved");

  return (
    <div className="space-y-8">
      <div>
        <Link href="/" className="text-sm text-slate-500 hover:underline">
          ← All subjects
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{s.name}</h1>
        <p className="text-sm text-slate-600">
          {s.code} · Semester {s.semester} · {s.category}
        </p>
        <Link
          href={`/upload?subject=${s.id}`}
          className="mt-3 inline-block rounded border px-3 py-1 text-sm hover:bg-slate-100"
        >
          Upload a resource
        </Link>
        <Link
          href={`/subjects/${s.id}/topics`}
          className="ml-2 mt-3 inline-block rounded border px-3 py-1 text-sm hover:bg-slate-100"
        >
          Revise by topic
        </Link>
      </div>

      {RESOURCE_TYPES.map(({ value, label }) => {
        const list = approved.filter((r) => r.type === value);
        if (list.length === 0) return null;
        return (
          <section key={value}>
            <h2 className="mb-2 text-lg font-medium">{label}</h2>
            <ul className="divide-y rounded-lg border bg-white">
              {list.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{r.title}</div>
                    <div className="text-xs text-slate-500">
                      {r.exam_year ? `${r.exam_year} · ` : ""}
                      {r.download_count} downloads
                    </div>
                  </div>
                  <a
                    href={`/api/download/${r.id}`}
                    className="rounded bg-slate-900 px-3 py-1 text-sm text-white hover:bg-slate-700"
                  >
                    Download
                  </a>
                  <details className="text-sm">
                    <summary className="cursor-pointer text-slate-500">Report</summary>
                    <form action={reportResource} className="mt-2 flex gap-2">
                      <input type="hidden" name="resource_id" value={r.id} />
                      <input
                        name="reason"
                        placeholder="What's wrong?"
                        className="rounded border px-2 py-1"
                        required
                      />
                      <button className="rounded border px-2 py-1 hover:bg-slate-100">Send</button>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {approved.length === 0 && (
        <p className="text-slate-600">Nothing approved here yet. Be the first to upload.</p>
      )}

      {mine.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-medium">Your uploads awaiting review</h2>
          <ul className="divide-y rounded-lg border bg-white">
            {mine.map((r) => (
              <li key={r.id} className="flex items-center gap-3 p-3 text-sm">
                <span className="flex-1 truncate">{r.title}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">{r.status}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
