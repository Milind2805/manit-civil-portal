import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/auth";
import type { Extraction } from "@/lib/gemini";
import { saveQuestions, discardDraft } from "../actions";

export default async function ReviewDraft({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, isStaff } = await getUserAndRole();
  if (!user) redirect("/login");
  if (!isStaff) return <p className="text-slate-600">Moderators only.</p>;

  const { data: draft } = await supabase
    .from("extraction_drafts")
    .select("resource_id, subject_id, result, model")
    .eq("resource_id", id)
    .maybeSingle();
  if (!draft) notFound();

  const [{ data: resource }, { data: topicRows }] = await Promise.all([
    supabase.from("resources").select("title, subjects(name)").eq("id", id).maybeSingle(),
    supabase.from("topics").select("name").eq("subject_id", draft.subject_id).order("position"),
  ]);
  const topics = (topicRows ?? []).map((t) => t.name as string);
  const result = draft.result as Extraction;
  const subject = (resource?.subjects as unknown as { name: string } | null)?.name ?? "";

  const field = "rounded border bg-white px-2 py-1 text-sm";

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/extract" className="text-sm text-slate-500 hover:underline">
          ← Digitise PYQs
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Check the questions</h1>
        <p className="text-sm text-slate-600">
          {resource?.title} · {subject} · suggested by {draft.model}. Compare each one with the original paper, fix
          anything wrong, untick any that should not be saved, then save.
        </p>
      </div>

      <form action={saveQuestions} className="space-y-4">
        <input type="hidden" name="resource_id" value={draft.resource_id} />
        <input type="hidden" name="subject_id" value={draft.subject_id} />
        <input type="hidden" name="count" value={result.questions.length} />

        <div className="flex flex-wrap gap-3 rounded-lg border bg-white p-3">
          <label className="text-sm font-medium">
            Paper name
            <input
              name="source"
              required
              maxLength={60}
              defaultValue={result.source}
              placeholder="e.g. End Term Nov 2025"
              className={`${field} mt-1 block w-64`}
            />
          </label>
          <label className="text-sm font-medium">
            Year
            <input name="exam_year" type="number" defaultValue={result.exam_year ?? ""} className={`${field} mt-1 block w-24`} />
          </label>
        </div>

        <ul className="space-y-3">
          {result.questions.map((q, i) => (
            <li key={i} className="space-y-2 rounded-lg border bg-white p-3">
              <input type="hidden" name={`orig_${i}`} value={q.topic ?? ""} />
              <input type="hidden" name={`conf_${i}`} value={q.confidence} />
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <label className="flex items-center gap-1">
                  <input type="checkbox" name={`include_${i}`} defaultChecked /> Save
                </label>
                <label>
                  Q no.{" "}
                  <input name={`q_no_${i}`} defaultValue={q.q_no} maxLength={12} className={`${field} w-16`} />
                </label>
                <label>
                  Marks{" "}
                  <input name={`marks_${i}`} type="number" defaultValue={q.marks ?? ""} className={`${field} w-16`} />
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" name={`review_${i}`} defaultChecked={q.needs_review} /> Needs checking
                </label>
                <span
                  className={`rounded px-2 py-0.5 text-xs ${
                    q.confidence === "high"
                      ? "bg-green-100 text-green-800"
                      : q.confidence === "medium"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                  }`}
                >
                  {q.confidence} confidence
                </span>
              </div>
              <textarea name={`text_${i}`} defaultValue={q.text} rows={4} className={`${field} w-full`} />
              <div className="flex flex-wrap gap-3 text-sm">
                <label>
                  Topic{" "}
                  <select name={`topic_${i}`} defaultValue={q.topic ?? ""} className={field}>
                    <option value="">(none, do not tag)</option>
                    {topics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Also covers{" "}
                  <select name={`other_${i}`} defaultValue={q.other_topic ?? ""} className={field}>
                    <option value="">(nothing)</option>
                    {topics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex gap-3">
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Save to question bank</button>
        </div>
      </form>

      <form action={discardDraft}>
        <input type="hidden" name="resource_id" value={draft.resource_id} />
        <button className="rounded border px-3 py-1 text-sm text-slate-600 hover:bg-slate-100">Discard this draft</button>
      </form>
    </div>
  );
}
