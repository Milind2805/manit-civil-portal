import { redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/auth";

type Day = { day: string; n: number };
type Stats = {
  users_total: number;
  users_new_7d: number;
  active_7d: number;
  active_30d: number;
  resources: Record<string, number>;
  downloads_total: number;
  downloads_7d: number;
  downloaders_7d: number;
  downloads_by_day: Day[];
  signups_by_day: Day[];
  top_resources: { title: string; subject: string | null; download_count: number }[];
};

function Card({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-sm text-slate-600">{label}</div>
      {hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>}
    </div>
  );
}

function Bars({ title, data }: { title: string; data: Day[] }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  return (
    <section>
      <h2 className="mb-2 text-lg font-medium">{title}</h2>
      <div className="rounded-lg border bg-white p-4">
        <div className="flex h-32 items-end gap-1">
          {data.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center justify-end" title={`${d.day}: ${d.n}`}>
              <span className="text-[10px] text-slate-500">{d.n > 0 ? d.n : ""}</span>
              <div
                className="w-full rounded-t bg-slate-700"
                style={{ height: `${Math.max(d.n > 0 ? 4 : 1, Math.round((d.n / max) * 96))}px` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-1">
          {data.map((d) => (
            <span key={d.day} className="flex-1 text-center text-[10px] text-slate-400">
              {d.day.slice(8)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function StatsPage() {
  const { supabase, user, isStaff } = await getUserAndRole();
  if (!user) redirect("/login");
  if (!isStaff) return <p className="text-slate-600">Moderators only.</p>;

  const { data, error } = await supabase.rpc("admin_stats");
  if (error || !data) {
    return (
      <p className="text-red-600">
        Could not load stats. Run 004_analytics_and_upload_safety.sql in Supabase first.
        {error ? ` (${error.message})` : ""}
      </p>
    );
  }
  const s = data as Stats;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Usage</h1>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card label="Accounts" value={s.users_total} />
        <Card label="New in 7 days" value={s.users_new_7d} />
        <Card
          label="Signed in, last 7 days"
          value={s.active_7d}
          hint="Counts sign-ins only, so it undercounts people who stay logged in"
        />
        <Card label="Signed in, last 30 days" value={s.active_30d} />
        <Card label="Downloads, all time" value={s.downloads_total} />
        <Card label="Downloads, 7 days" value={s.downloads_7d} />
        <Card label="People who downloaded, 7 days" value={s.downloaders_7d} />
        <Card
          label="Uploads: approved / pending / rejected"
          value={`${s.resources.approved ?? 0} / ${s.resources.pending ?? 0} / ${s.resources.rejected ?? 0}`}
        />
      </div>

      <Bars title="Downloads per day (last 14 days)" data={s.downloads_by_day} />
      <Bars title="New accounts per day (last 14 days)" data={s.signups_by_day} />

      <section>
        <h2 className="mb-2 text-lg font-medium">Most downloaded</h2>
        {s.top_resources.length === 0 ? (
          <p className="text-slate-600">No downloads yet.</p>
        ) : (
          <ul className="divide-y rounded-lg border bg-white">
            {s.top_resources.map((r, i) => (
              <li key={i} className="flex items-center gap-3 p-3 text-sm">
                <span className="min-w-0 flex-1 truncate">
                  {r.title}
                  {r.subject ? <span className="text-slate-500"> · {r.subject}</span> : null}
                </span>
                <span className="text-slate-500">{r.download_count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-xs text-slate-500">
        Page views and unique visitors are in the Vercel dashboard, under Analytics.
      </p>
    </div>
  );
}
