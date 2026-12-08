import { redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import DimLine from "@/components/DimLine";
import { alertError, card, emptyBox } from "@/lib/ui";

type Day = { day: string; n: number };
type NewUser = {
  email: string | null;
  name: string | null;
  role: string | null;
  created_at: string;
  last_sign_in_at: string | null;
};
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
    <div className={`${card} p-4`}>
      <div className="text-3xl font-black tracking-tight">{value}</div>
      <div className="mt-1 text-sm font-bold text-ink/80">{label}</div>
      {hint && <div className="mt-1 text-xs font-semibold text-ink/60">{hint}</div>}
    </div>
  );
}

function Bars({ title, data, bar }: { title: string; data: Day[]; bar: string }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  return (
    <section>
      <div className="mb-3 flex items-center gap-3">
        <h2 className="text-xl font-black tracking-tight">{title}</h2>
        <DimLine className="hidden flex-1 sm:block" />
      </div>
      <div className={`${card} p-4`}>
        <div className="flex h-32 items-end gap-1">
          {data.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center justify-end" title={`${d.day}: ${d.n}`}>
              <span className="text-xs font-bold">{d.n > 0 ? d.n : ""}</span>
              <div
                className={`w-full border-2 border-ink ${bar}`}
                style={{ height: `${Math.max(d.n > 0 ? 6 : 2, Math.round((d.n / max) * 88))}px` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-1">
          {data.map((d) => (
            <span key={d.day} className="flex-1 text-center text-xs font-semibold text-ink/60">
              {d.day.slice(8)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const when = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
    : "never";

export default async function StatsPage() {
  const { supabase, user, isStaff } = await getUserAndRole();
  if (!user) redirect("/login");
  if (!isStaff) return <p className="font-bold">Moderators only.</p>;

  const { data, error } = await supabase.rpc("admin_stats");
  if (error || !data) {
    return (
      <p role="alert" className={alertError}>
        Could not load stats. Run 004_analytics_and_upload_safety.sql in Supabase first.
        {error ? ` (${error.message})` : ""}
      </p>
    );
  }
  const s = data as Stats;

  // Only admins get rows back (009_admin_recent_users.sql); everyone else gets an empty list.
  const { data: usersData, error: usersError } = await supabase.rpc("admin_recent_users", { p_limit: 100 });
  const newUsers = Array.isArray(usersData) ? (usersData as NewUser[]) : [];

  return (
    <div className="space-y-8">
      <PageHeader title="Usage" subtitle="Who is signing in and what they download." />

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

      <Bars title="Downloads per day, last 14 days" data={s.downloads_by_day} bar="bg-loc-blue" />
      <Bars title="New accounts per day, last 14 days" data={s.signups_by_day} bar="bg-loc-pink" />

      <section>
        <div className="mb-3 flex items-center gap-3">
          <h2 className="text-xl font-black tracking-tight">Newest accounts</h2>
          <DimLine className="hidden flex-1 sm:block" />
          {newUsers.length > 0 && <span className="text-sm font-bold">{newUsers.length} shown</span>}
        </div>
        {usersError ? (
          <p role="alert" className={alertError}>
            Could not load the account list. Run 009_admin_recent_users.sql in Supabase. ({usersError.message})
          </p>
        ) : newUsers.length === 0 ? (
          <div className={emptyBox}>Only admins can see account emails. Your role is not admin.</div>
        ) : (
          <>
            <ul className={`${card} divide-y-2 divide-ink/15`}>
              {newUsers.map((u, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3 text-sm">
                  <span className="min-w-0 flex-1 basis-60 break-all font-extrabold">{u.email ?? "(no email)"}</span>
                  <span className="font-semibold text-ink/80">{u.name && u.name !== u.email ? u.name : ""}</span>
                  {u.role && u.role !== "student" && (
                    <span className="rounded-full bg-hivis px-2 py-0.5 text-xs font-bold capitalize">{u.role}</span>
                  )}
                  <span className="text-xs font-semibold text-ink/70">
                    Joined {when(u.created_at)}, last sign-in {when(u.last_sign_in_at)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm font-semibold text-ink/70">
              Only admins see this list. Please do not share these emails.
            </p>
          </>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-3">
          <h2 className="text-xl font-black tracking-tight">Most downloaded</h2>
          <DimLine className="hidden flex-1 sm:block" />
        </div>
        {s.top_resources.length === 0 ? (
          <div className={emptyBox}>No downloads yet.</div>
        ) : (
          <ul className={`${card} divide-y-2 divide-ink/15`}>
            {s.top_resources.map((r, i) => (
              <li key={i} className="flex items-center gap-3 p-3 text-sm font-bold">
                <span className="min-w-0 flex-1">
                  {r.title}
                  {r.subject ? <span className="font-semibold text-ink/70">, {r.subject}</span> : null}
                </span>
                <span className="rounded-full bg-hivis px-2 py-0.5 text-xs">{r.download_count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-sm font-semibold text-ink/70">
        Page views and unique visitors are in the Vercel dashboard, under Analytics.
      </p>
    </div>
  );
}
