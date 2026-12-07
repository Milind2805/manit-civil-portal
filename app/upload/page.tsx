import { createClient } from "@/lib/supabase/server";
import type { Subject } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import { sortSubjects } from "@/lib/subjects";
import UploadForm from "./UploadForm";

export default async function UploadPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const { subject } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("subjects").select("*").eq("branch", "civil");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader
        title="Upload a resource"
        subtitle="A moderator checks every upload before it appears on the site."
      />
      <UploadForm subjects={sortSubjects((data ?? []) as Subject[])} defaultSubject={subject} />
    </div>
  );
}
