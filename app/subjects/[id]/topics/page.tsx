import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Subject } from "@/lib/types";

type Q = {
  id: number;
  source: string;
  exam_year: number | null;
  q_no: string;
  marks: number | null;
  body: string;
  needs_review: boolean;
};
type Link_ = { is_primary: boolean; confidence: string; questions: Q | null };
type Topic = {
  id: number;
  unit: string | null;
  name: string;
  position: number;
  question_topics: Link_[];
};

export default async function TopicsPage({ params }: { params: Promise<{ id: string }> }) {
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

  const [{ data: topicRows }, { data: paperRows }] = await Promise.all([
    supabase
      .from("topics")
      .select(
        "id, unit, name, position, question_topics(is_primary, confidence, questions(id, source, exam_year, q_no, marks, body, needs_review))",
      )
      .eq("subject_id", subjectId)
      .order("position"),
    supabase.from("questions").select("source").eq("subject_id", subjectId),
  ]);

  const topics = (topicRows ?? []) as unknown as Topic[];
  const totalPapers = new Set((paperRows ?? []).map((r: { source: string }) => r.source)).size;

  const stats = topics.map((t) => {
    const qs = t.question_topics.map((l) => l.questions).filter((q): q is Q => !!q);
    return {
      topic: t,
      qs,
      count: qs.length,
      marks: qs.reduce((sum, q) => sum + (q.marks ?? 0), 0),
      papers: new Set(qs.map((q) => q.source)).size,
    };
  });

  const ranked = stats
    .filter((x) => x.count > 0)
    .sort((a, b) => b.papers - a.papers || b.marks - a.marks || b.count - a.count);
  const maxMarks = Math.max(1, ...ranked.map((x) => x.marks));

  const units = Array.from(new Set(stats.map((x) => x.topic.unit ?? "Other")));

  return (
    <div className="space-y-8">
      <div>
        <Link href={`/subjects/${s.id}`} className="text-sm text-slate-500 hover:underline">
          ← {s.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Revise by topic</h1>
        <p className="text-sm text-slate-600">
          {s.name} · {stats.reduce((n, x) => n + x.count, 0) > 0 ? `${totalPapers} past papers analysed` : "no questions tagged yet"}
        </p>
      </div>

      {ranked.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-medium">Most asked first</h2>
          <ul className="divide-y rounded-lg border bg-white">
            {ranked.map(({ topic, count, marks, papers }) => (
              <li key={topic.id} className="p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium">{topic.name}</span>
                  <span className="text-xs text-slate-500">
                    in {papers} of {totalPapers} papers · {count} question{count === 1 ? "" : "s"} · {marks} marks
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded bg-slate-100">
                  <div
                    className="h-1.5 rounded bg-slate-700"
                    style={{ width: `${Math.round((marks / maxMarks) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {units.map((unit) => (
        <section key={unit}>
          <h2 className="mb-2 text-lg font-medium">{unit}</h2>
          <div className="space-y-2">
            {stats
              .filter((x) => (x.topic.unit ?? "Other") === unit)
              .map(({ topic, qs, count }) => (
                <details key={topic.id} className="rounded-lg border bg-white">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 p-3">
                    <span className="font-medium">{topic.name}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-xs ${
                        count > 0 ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count > 0 ? `${count} Q` : "not asked yet"}
                    </span>
                  </summary>
                  {count > 0 && (
                    <ul className="divide-y border-t">
                      {qs
                        .slice()
                        .sort((a, b) => (b.exam_year ?? 0) - (a.exam_year ?? 0))
                        .map((q) => (
                          <li key={q.id} className="p-3 text-sm">
                            <div className="mb-1 text-xs text-slate-500">
                              {q.source} · Q{q.q_no}
                              {q.marks ? ` · ${q.marks} marks` : ""}
                              {q.needs_review ? " · check figure or equations in the original paper" : ""}
                            </div>
                            <p className="whitespace-pre-line">{q.body}</p>
                          </li>
                        ))}
                    </ul>
                  )}
                </details>
              ))}
          </div>
        </section>
      ))}

      <p className="text-xs text-slate-500">
        Topics follow the course lecture plan. Questions were typed out from photos of the papers and tagged
        automatically, so a tag or a number can be wrong. Check against the original paper.
      </p>
    </div>
  );
}
