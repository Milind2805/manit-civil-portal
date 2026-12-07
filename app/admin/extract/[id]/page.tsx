import { notFound, redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/auth";
import type { Extraction } from "@/lib/gemini";
import { saveQuestions, discardDraft } from "../actions";
import PageHeader from "@/components/PageHeader";
import { btnDanger, btnPrimary, card, fieldSm } from "@/lib/ui";

export default async function ReviewDraft({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, isStaff } = await getUserAndRole();
  if (!user) redirect("/login");
  if (!isStaff) return <p className="font-bold">Moderators only.</p>;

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

  const field = fieldSm;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Check the questions"
        back={{ href: "/admin/extract", label: "Digitise PYQs" }}
        subtitle={`${[resource?.title, subject].filter(Boolean).join(", ")}${resource?.title || subject ? ". " : ""}Suggested by ${draft.model}. Compare each one with the original paper, fix anything wrong, untick any that should not be saved, then save.`}
      />

      <form action={saveQuestions} className="space-y-4">
        <input type="hidden" name="resource_id" value={draft.resource_id} />
        <input type="hidden" name="subject_id" value={draft.subject_id} />
        <input type="hidden" name="count" value={result.questions.length} />

        <div className={`${card} flex flex-wrap gap-3 p-3`}>
          <label className="text-sm font-extrabold">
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
          <label className="text-sm font-extrabold">
            Year
            <input name="exam_year" type="number" defaultValue={result.exam_year ?? ""} className={`${field} mt-1 block w-24`} />
          </label>
        </div>

        <ul className="space-y-3">
          {result.questions.map((q, i) => (
            <li key={i} className={`${card} space-y-2 p-3`}>
              <input type="hidden" name={`orig_${i}`} value={q.topic ?? ""} />
              <input type="hidden" name={`conf_${i}`} value={q.confidence} />
              <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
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
                  className={`rounded-full border-2 px-2 py-0.5 text-xs font-bold ${
                    q.confidence === "high"
                      ? "border-ink bg-loc-green/25"
                      : q.confidence === "medium"
                        ? "border-ink bg-hivis"
                        : "border-loc-red bg-loc-red/10 text-loc-red"
                  }`}
                >
                  {q.confidence} confidence
                </span>
              </div>
              <textarea name={`text_${i}`} defaultValue={q.text} rows={4} className={`${field} w-full`} />
              <div className="flex flex-wrap gap-3 text-sm font-bold">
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
          <button className={`${btnPrimary} px-5 py-2.5 text-base`}>Save to question bank</button>
        </div>
      </form>

      <form action={discardDraft}>
        <input type="hidden" name="resource_id" value={draft.resource_id} />
        <button className={btnDanger}>Discard this draft</button>
      </form>
    </div>
  );
}
