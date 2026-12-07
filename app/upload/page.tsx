import { createClient } from "@/lib/supabase/server";
import type { Subject } from "@/lib/types";
import UploadForm from "./UploadForm";

export default async function UploadPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const { subject } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("subjects")
    .select("*")
    .eq("branch", "civil")
    .order("semester")
    .order("name");

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold">Upload a resource</h1>
      <p className="mb-6 text-sm text-slate-600">
        Uploads are reviewed by a moderator before they appear on the site.
      </p>
      <UploadForm subjects={(data ?? []) as Subject[]} defaultSubject={subject} />
    </div>
  );
}
