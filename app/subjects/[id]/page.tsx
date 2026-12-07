import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reportResource } from "@/app/actions";
import DimLine from "@/components/DimLine";
import { semTheme } from "@/lib/theme";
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
  const t = semTheme(s.semester);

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

  const pill = "rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-sm font-bold text-ink";

  return (
    <div className="space-y-10">
      <header className={`border-2 border-ink p-5 shadow-stake md:p-8 ${t.band}`}>
        <Link href="/" className="text-sm font-bold underline underline-offset-4">
          Back to all subjects
        </Link>
        <h1 className="mt-3 text-3xl font-black leading-[0.98] tracking-tight md:text-5xl">{s.name}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className={pill}>Semester {s.semester}</span>
          {s.code && <span className={pill}>{s.code}</span>}
          <span className={`${pill} capitalize`}>{s.category}</span>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/subjects/${s.id}/topics`}
            className="border-2 border-ink bg-ink px-4 py-2.5 font-black text-white shadow-[4px_4px_0_0_#FFD60A] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_#FFD60A]"
          >
            Revise by topic
          </Link>
          <Link
            href={`/upload?subject=${s.id}`}
            className="border-2 border-ink bg-white px-4 py-2.5 font-bold text-ink hover:bg-hivis"
          >
            Upload a resource
          </Link>
        </div>
      </header>

      {RESOURCE_TYPES.map(({ value, label }) => {
        const list = approved.filter((r) => r.type === value);
        if (list.length === 0) return null;
        return (
          <section key={value} aria-labelledby={`type-${value}`}>
            <div className="mb-3 flex items-center gap-3">
              <h2 id={`type-${value}`} className="text-2xl font-black tracking-tight">
                {label}
              </h2>
              <DimLine className="flex-1" />
              <span className="text-sm font-bold">{list.length}</span>
            </div>
            <ul className="divide-y-2 divide-ink/15 border-2 border-ink bg-white">
              {list.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 md:p-4">
                  <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
                    <div className="font-extrabold leading-snug">{r.title}</div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm font-semibold text-ink/70">
                      {r.exam_year && (
                        <span className="rounded-full bg-hivis px-2.5 py-0.5 font-bold text-ink">{r.exam_year}</span>
                      )}
                      <span>{r.download_count === 1 ? "1 download" : `${r.download_count} downloads`}</span>
                    </div>
                  </div>
                  <a
                    href={`/api/download/${r.id}`}
                    className="border-2 border-ink bg-ink px-4 py-2 font-bold text-white transition-colors hover:bg-loc-blue"
                  >
                    Download
                  </a>
                  <details className="text-sm">
                    <summary className="cursor-pointer font-semibold text-ink/70 hover:text-ink">Report a problem</summary>
                    <form action={reportResource} className="mt-2 flex gap-2">
                      <input type="hidden" name="resource_id" value={r.id} />
                      <input
                        name="reason"
                        placeholder="What's wrong?"
                        className="min-w-0 border-2 border-ink bg-white px-2 py-1"
                        required
                      />
                      <button className="border-2 border-ink px-3 py-1 font-bold hover:bg-hivis">Send report</button>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {approved.length === 0 && (
        <div className="border-2 border-dashed border-ink bg-white p-8 text-center">
          <p className="text-lg font-extrabold">Nothing approved for this subject yet.</p>
          <p className="mt-1 text-ink/70">Have a paper, notes or a book? Upload it and a moderator will check it.</p>
          <Link
            href={`/upload?subject=${s.id}`}
            className="mt-4 inline-block border-2 border-ink bg-hivis px-4 py-2 font-bold shadow-stake-sm hover:bg-white"
          >
            Upload the first one
          </Link>
        </div>
      )}

      {mine.length > 0 && (
        <section aria-labelledby="mine">
          <div className="mb-3 flex items-center gap-3">
            <h2 id="mine" className="text-2xl font-black tracking-tight">
              Your uploads awaiting review
            </h2>
            <DimLine className="flex-1" />
          </div>
          <ul className="divide-y-2 divide-ink/15 border-2 border-ink bg-white">
            {mine.map((r) => (
              <li key={r.id} className="flex items-center gap-3 p-3">
                <span className="flex-1 truncate font-semibold">{r.title}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                    r.status === "rejected" ? "bg-loc-red/15 text-loc-red" : "bg-hivis text-ink"
                  }`}
                >
                  {r.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
