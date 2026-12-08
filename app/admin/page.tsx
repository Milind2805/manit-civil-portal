import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/auth";
import { reviewResource, rejectAndBlock } from "@/app/actions";
import PageHeader from "@/components/PageHeader";
import DimLine from "@/components/DimLine";
import { btnApprove, btnDanger, btnGhost, btnPrimary, card, emptyBox } from "@/lib/ui";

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
  if (!isStaff) return <p className="font-bold">Moderators only.</p>;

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
      <PageHeader
        title={`Pending uploads (${rows.length})`}
        subtitle="Preview each file, then approve or reject it. Nothing is shown to students until you approve it."
      >
        <Link href="/admin/extract" className={btnPrimary}>
          Digitise PYQs
        </Link>
      </PageHeader>

      <section>
        {rows.length === 0 ? (
          <div className={emptyBox}>Nothing to review. New uploads will show up here.</div>
        ) : (
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.id} className={`${card} flex flex-wrap items-center gap-3 p-3`}>
                <div className="min-w-0 flex-1 basis-56">
                  <div className="font-extrabold">{r.title}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded-full bg-hivis px-2 py-0.5 capitalize">{r.type === "pyq" ? "PYQ" : r.type}</span>
                    {r.exam_year ? <span className="rounded-full bg-loc-blue/15 px-2 py-0.5">{r.exam_year}</span> : null}
                    {r.subjects && (
                      <span className="text-ink/70">
                        Sem {r.subjects.semester}, {r.subjects.name}
                      </span>
                    )}
                  </div>
                </div>
                <a href={`/api/download/${r.id}`} target="_blank" className={btnGhost}>
                  Preview
                </a>
                <form action={reviewResource} className="flex gap-2">
                  <input type="hidden" name="id" value={r.id} />
                  <button name="decision" value="approved" className={btnApprove}>
                    Approve
                  </button>
                  <button name="decision" value="rejected" className={btnDanger}>
                    Reject
                  </button>
                </form>
                <details className="w-full text-sm">
                  <summary className="cursor-pointer font-bold underline underline-offset-2">More options</summary>
                  <form action={rejectAndBlock} className="mt-2">
                    <input type="hidden" name="id" value={r.id} />
                    <button className={btnDanger}>Reject, delete file and block uploader</button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-2xl font-black tracking-tight">Recent reports</h2>
          <DimLine className="flex-1" />
          <span className="text-sm font-bold">{reportRows.length}</span>
        </div>
        {reportRows.length === 0 ? (
          <div className={emptyBox}>No reports. Students can report a problem from any file.</div>
        ) : (
          <ul className="space-y-3">
            {reportRows.map((r) => (
              <li key={r.id} className={`${card} p-3 text-sm`}>
                <span className="font-extrabold">{r.resources?.title ?? "(deleted resource)"}</span>
                <span className="text-ink/70">: {r.reason || "no reason given"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
