import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DimLine from "@/components/DimLine";
import { semTheme } from "@/lib/theme";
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
type TopicLink = { is_primary: boolean; confidence: string; questions: Q | null };
type Topic = {
  id: number;
  unit: string | null;
  name: string;
  position: number;
  question_topics: TopicLink[];
};

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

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
  const theme = semTheme(s.semester);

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

  function heat(papers: number) {
    const share = totalPapers ? papers / totalPapers : 0;
    return share >= 0.75 ? "bg-loc-red" : share >= 0.5 ? "bg-loc-orange" : "bg-loc-blue";
  }

  return (
    <div className="space-y-10">
      <header className={`border-2 border-ink p-5 shadow-stake md:p-8 ${theme.band}`}>
        <Link href={`/subjects/${s.id}`} className="text-sm font-bold underline underline-offset-4">
          Back to {s.name}
        </Link>
        <h1 className="mt-3 text-3xl font-black leading-[0.98] tracking-tight md:text-5xl">Revise by topic</h1>
        <p className="mt-3 max-w-xl text-lg font-bold">{s.name}</p>
        <p className="mt-1 max-w-xl font-medium">
          {totalPapers > 0
            ? `Built from ${plural(totalPapers, "past paper", "past papers")}. Start at the top of the list.`
            : "No questions have been added for this subject yet."}
        </p>
      </header>

      {ranked.length > 0 && (
        <section aria-labelledby="ranked">
          <div className="mb-2 flex items-center gap-3">
            <h2 id="ranked" className="text-2xl font-black tracking-tight">
              Most asked first
            </h2>
            <DimLine className="flex-1" />
          </div>
          <p className="mb-4 text-sm font-medium text-ink/75">
            Bar length is the total marks for that topic. A red bar means it came up in most papers.
          </p>
          <ol className="divide-y-2 divide-ink/15 border-2 border-ink bg-white">
            {ranked.map(({ topic, count, marks, papers }, i) => (
              <li key={topic.id} className="flex gap-3 p-3 md:gap-5 md:p-4">
                <span className="w-8 shrink-0 text-3xl font-black leading-none md:w-10 md:text-4xl" aria-label={`Rank ${i + 1}`}>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-extrabold leading-snug">{topic.name}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="relative h-4 flex-1">
                      <div
                        className="absolute inset-y-0 left-0"
                        style={{ width: `${Math.max(6, Math.round((marks / maxMarks) * 100))}%` }}
                      >
                        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-ink" />
                        <span aria-hidden="true" className="absolute inset-y-0 right-0 w-0.5 bg-ink" />
                        <span aria-hidden="true" className={`absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 ${heat(papers)}`} />
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-black">{marks} marks</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-ink/70">
                    Asked in {papers} of {totalPapers} papers, {plural(count, "question", "questions")} in total.
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {units.map((unit, ui) => {
        const inUnit = stats.filter((x) => (x.topic.unit ?? "Other") === unit);
        return (
          <section key={unit} aria-label={unit}>
            <div className="mb-3 flex items-center gap-3">
              <span aria-hidden="true" className={`h-6 w-6 shrink-0 border-2 border-ink ${semTheme(ui + 1).solid}`} />
              <h2 className="min-w-0 flex-1 text-xl font-black tracking-tight sm:flex-none md:text-2xl">{unit}</h2>
              <DimLine className="hidden flex-1 sm:block" />
              <span className="shrink-0 whitespace-nowrap text-sm font-bold">{plural(inUnit.length, "topic", "topics")}</span>
            </div>
            <div className="space-y-3">
              {inUnit.map(({ topic, qs, count }) => (
                <details key={topic.id} className="group border-2 border-ink bg-white open:shadow-stake">
                  <summary className="flex cursor-pointer list-none items-center gap-3 p-3 font-extrabold hover:bg-hivis/40 md:p-4">
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      aria-hidden="true"
                      className="shrink-0 transition-transform group-open:rotate-90"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                    <span className="flex-1">{topic.name}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        count > 0 ? "bg-ink text-white" : "bg-ink/10 text-ink/60"
                      }`}
                    >
                      {count > 0 ? plural(count, "question", "questions") : "Not asked yet"}
                    </span>
                  </summary>
                  {count > 0 && (
                    <ul className="divide-y-2 divide-ink/15 border-t-2 border-ink">
                      {qs
                        .slice()
                        .sort((a, b) => (b.exam_year ?? 0) - (a.exam_year ?? 0))
                        .map((q) => (
                          <li key={q.id} className="p-3 md:p-4">
                            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
                              <span className="rounded-full bg-hivis px-2.5 py-0.5">{q.source}</span>
                              <span className="rounded-full border-2 border-ink px-2 py-px">Q{q.q_no}</span>
                              {q.marks ? <span>{plural(q.marks, "mark", "marks")}</span> : null}
                              {q.needs_review && (
                                <span className="rounded-full bg-loc-orange/25 px-2.5 py-0.5">
                                  Check the figure or equations in the original paper
                                </span>
                              )}
                            </div>
                            <p className="max-w-prose whitespace-pre-line leading-relaxed">{q.body}</p>
                          </li>
                        ))}
                    </ul>
                  )}
                </details>
              ))}
            </div>
          </section>
        );
      })}

      <p className="max-w-prose text-xs font-medium text-ink/70">
        Topics follow the course lecture plan. Questions were typed out from photos of the papers and tagged
        automatically, so a tag or a number can be wrong. Check against the original paper.
      </p>
    </div>
  );
}
