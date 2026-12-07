import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/auth";
import { runExtraction } from "./actions";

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
  if (!isStaff) return <p className="text-slate-600">Moderators only.</p>;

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
      <div>
        <Link href="/admin" className="text-sm text-slate-500 hover:underline">
          ← Admin
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Digitise PYQs</h1>
        <p className="text-sm text-slate-600">
          Gemini reads an approved PYQ file and suggests the questions and topic tags. You check them before
          anything is saved. Each file sent uses one request from the free Gemini quota.
        </p>
      </div>

      {error && <p className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {rows.length === 0 ? (
        <p className="text-slate-600">No approved PYQ files yet.</p>
      ) : (
        <ul className="divide-y rounded-lg border bg-white">
          {rows.map((r) => {
            const n = counts.get(r.id) ?? 0;
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{r.title}</div>
                  <div className="text-xs text-slate-500">
                    {r.subjects?.name ?? ""}
                    {r.exam_year ? ` · ${r.exam_year}` : ""}
                    {n > 0 ? ` · ${n} questions saved` : ""}
                  </div>
                </div>
                {draftIds.has(r.id) && (
                  <Link href={`/admin/extract/${r.id}`} className="rounded border px-3 py-1 text-sm hover:bg-slate-100">
                    Continue review
                  </Link>
                )}
                <form action={runExtraction}>
                  <input type="hidden" name="resource_id" value={r.id} />
                  <button className="rounded bg-slate-900 px-3 py-1 text-sm text-white hover:bg-slate-700">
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
