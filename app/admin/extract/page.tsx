import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/auth";
import { runExtraction } from "./actions";
import PageHeader from "@/components/PageHeader";
import { alertError, btnDark, btnGhost, card, emptyBox } from "@/lib/ui";

// Reading a paper with Gemini can take a while
export const maxDuration = 60;

type Row = {
  id: string;
  title: string;
  exam_year: number | null;
  subjects: { name: string } | null;
};

export default async function ExtractIndex({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { supabase, user, isStaff } = await getUserAndRole();
  if (!user) redirect("/login");
  if (!isStaff) return <p className="font-bold">Moderators only.</p>;

  const { data } = await supabase
    .from("resources")
    .select("id, title, exam_year, subjects(name)")
    .eq("type", "pyq")
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as unknown as Row[];
  const ids = rows.map((r) => r.id);

  const [{ data: qs }, { data: drafts }] = await Promise.all([
    ids.length
      ? supabase.from("questions").select("resource_id").in("resource_id", ids)
      : Promise.resolve({ data: [] as { resource_id: string }[] }),
    supabase.from("extraction_drafts").select("resource_id"),
  ]);
  const counts = new Map<string, number>();
  (qs ?? []).forEach((q) => counts.set(q.resource_id, (counts.get(q.resource_id) ?? 0) + 1));
  const draftIds = new Set((drafts ?? []).map((d) => d.resource_id as string));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Digitise PYQs"
        back={{ href: "/admin", label: "Admin" }}
        subtitle="Gemini reads an approved PYQ file and suggests the questions and topic tags. You check them before anything is saved. Each file sent uses one request from the free Gemini quota."
      />

      {error && (
        <p role="alert" className={alertError}>
          {error}
        </p>
      )}

      {rows.length === 0 ? (
        <div className={emptyBox}>No approved PYQ files yet. Approve an upload first.</div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => {
            const n = counts.get(r.id) ?? 0;
            return (
              <li key={r.id} className={`${card} flex flex-wrap items-center gap-3 p-3`}>
                <div className="min-w-0 flex-1 basis-56">
                  <div className="font-extrabold">{r.title}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="text-ink/70">{r.subjects?.name ?? ""}</span>
                    {r.exam_year ? <span className="rounded-full bg-loc-blue/15 px-2 py-0.5">{r.exam_year}</span> : null}
                    {n > 0 && <span className="rounded-full bg-loc-green/20 px-2 py-0.5">{n} questions saved</span>}
                  </div>
                </div>
                {draftIds.has(r.id) && (
                  <Link href={`/admin/extract/${r.id}`} className={btnGhost}>
                    Continue review
                  </Link>
                )}
                <form action={runExtraction}>
                  <input type="hidden" name="resource_id" value={r.id} />
                  <button className={btnDark}>
                    {n > 0 || draftIds.has(r.id) ? "Extract again" : "Extract questions"}
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
