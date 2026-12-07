import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/auth";
import { reviewResource, rejectAndBlock } from "@/app/actions";

type Row = {
  id: string;
  title: string;
  type: string;
  exam_year: number | null;
  created_at: string;
  subjects: { name: string; semester: number } | null;
};
type ReportRow = {
  id: number;
  reason: string | null;
  created_at: string;
  resources: { id: string; title: string } | null;
};

export default async function AdminPage() {
  const { supabase, user, isStaff } = await getUserAndRole();
  if (!user) redirect("/login");
  if (!isStaff) return <p className="text-slate-600">Moderators only.</p>;

  const { data: pending } = await supabase
    .from("resources")
    .select("id, title, type, exam_year, created_at, subjects(name, semester)")
    .eq("status", "pending")
    .order("created_at");

  const { data: reports } = await supabase
    .from("reports")
    .select("id, reason, created_at, resources(id, title)")
    .order("created_at", { ascending: false })
    .limit(50);

  const rows = (pending ?? []) as unknown as Row[];
  const reportRows = (reports ?? []) as unknown as ReportRow[];

  return (
    <div className="space-y-10">
      <section>
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-2xl font-semibold">Pending uploads ({rows.length})</h1>
          <Link href="/admin/extract" className="text-sm text-slate-600 underline hover:text-slate-900">
            Digitise PYQs →
          </Link>
        </div>
        {rows.length === 0 ? (
          <p className="mt-2 text-slate-600">Nothing to review.</p>
        ) : (
          <ul className="mt-4 divide-y rounded-lg border bg-white">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{r.title}</div>
                  <div className="text-xs text-slate-500">
                    {r.subjects ? `Sem ${r.subjects.semester} · ${r.subjects.name} · ` : ""}
                    {r.type}
                    {r.exam_year ? ` · ${r.exam_year}` : ""}
                  </div>
                </div>
                <a
                  href={`/api/download/${r.id}`}
                  target="_blank"
                  className="rounded border px-3 py-1 text-sm hover:bg-slate-100"
                >
                  Preview
                </a>
                <form action={reviewResource} className="flex gap-2">
                  <input type="hidden" name="id" value={r.id} />
                  <button
                    name="decision"
                    value="approved"
                    className="rounded bg-green-700 px-3 py-1 text-sm text-white hover:bg-green-600"
                  >
                    Approve
                  </button>
                  <button
                    name="decision"
                    value="rejected"
                    className="rounded bg-red-700 px-3 py-1 text-sm text-white hover:bg-red-600"
                  >
                    Reject
                  </button>
                </form>
                <details className="text-sm">
                  <summary className="cursor-pointer text-slate-500">More</summary>
                  <form action={rejectAndBlock} className="mt-2">
                    <input type="hidden" name="id" value={r.id} />
                    <button className="rounded border border-red-700 px-2 py-1 text-red-700 hover:bg-red-50">
                      Reject, delete file and block uploader
                    </button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Recent reports</h2>
        {reportRows.length === 0 ? (
          <p className="mt-2 text-slate-600">No reports.</p>
        ) : (
          <ul className="mt-4 divide-y rounded-lg border bg-white">
            {reportRows.map((r) => (
              <li key={r.id} className="p-3 text-sm">
                <span className="font-medium">{r.resources?.title ?? "(deleted resource)"}</span>
                <span className="text-slate-500"> — {r.reason || "no reason given"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
