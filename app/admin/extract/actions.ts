"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { extractQuestions, GeminiError, type Extraction } from "@/lib/gemini";

const MAX_INLINE_BYTES = 14 * 1024 * 1024; // Gemini inline limit is ~20 MB after base64

const MIME: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

function back(message: string): never {
  redirect(`/admin/extract?error=${encodeURIComponent(message.slice(0, 300))}`);
}

export async function runExtraction(formData: FormData) {
  const supabase = await createClient();
  const { data: isStaff } = await supabase.rpc("is_staff");
  if (!isStaff) return;
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const id = String(formData.get("resource_id") ?? "");
  if (!id) return;

  const { data: resource } = await supabase
    .from("resources")
    .select("id, subject_id, file_path, subjects(name)")
    .eq("id", id)
    .maybeSingle();
  if (!resource) back("Resource not found.");

  const subjectName = (resource.subjects as unknown as { name: string } | null)?.name ?? "this subject";
  const { data: topicRows } = await supabase
    .from("topics")
    .select("name")
    .eq("subject_id", resource.subject_id)
    .order("position");
  const topics = (topicRows ?? []).map((t) => t.name as string);
  if (topics.length === 0) back(`No topics exist for ${subjectName} yet. Add its syllabus topics first.`);

  const ext = resource.file_path.split(".").pop()?.toLowerCase() ?? "";
  const mimeType = MIME[ext];
  if (!mimeType) back("Only PDF, JPG and PNG files can be read.");

  const admin = createAdminClient();
  const { data: blob, error: dlError } = await admin.storage.from("resources").download(resource.file_path);
  if (dlError || !blob) back("Could not read the file from storage.");
  const bytes = Buffer.from(await blob.arrayBuffer());
  if (bytes.length > MAX_INLINE_BYTES) back("This file is too large for automatic reading (limit about 14 MB).");

  let extraction: Extraction;
  let model: string;
  try {
    const out = await extractQuestions({ base64: bytes.toString("base64"), mimeType }, subjectName, topics);
    extraction = out.result;
    model = out.model;
  } catch (e) {
    back(e instanceof GeminiError ? e.message : "Extraction failed unexpectedly. Try again.");
  }

  const { error } = await admin.from("extraction_drafts").upsert({
    resource_id: resource.id,
    subject_id: resource.subject_id,
    result: extraction,
    model,
    created_by: user?.id ?? null,
    created_at: new Date().toISOString(),
  });
  if (error) back("Could not save the draft. Did you run 005_extraction_drafts.sql?");

  redirect(`/admin/extract/${resource.id}`);
}

export async function discardDraft(formData: FormData) {
  const supabase = await createClient();
  const { data: isStaff } = await supabase.rpc("is_staff");
  if (!isStaff) return;
  const id = String(formData.get("resource_id") ?? "");
  if (id) await supabase.from("extraction_drafts").delete().eq("resource_id", id);
  revalidatePath("/admin/extract");
  redirect("/admin/extract");
}

export async function saveQuestions(formData: FormData) {
  const supabase = await createClient();
  const { data: isStaff } = await supabase.rpc("is_staff");
  if (!isStaff) return;

  const resourceId = String(formData.get("resource_id") ?? "");
  const subjectId = Number(formData.get("subject_id"));
  const source = String(formData.get("source") ?? "").trim().slice(0, 60);
  const yearRaw = Number(formData.get("exam_year"));
  const examYear = Number.isInteger(yearRaw) && yearRaw >= 2000 && yearRaw <= 2100 ? yearRaw : null;
  const count = Math.min(Number(formData.get("count")) || 0, 60);
  if (!resourceId || !Number.isInteger(subjectId) || !source || count < 1) {
    back("Give the paper a name such as 'End Term Nov 2025' before saving.");
  }

  const { data: topicRows } = await supabase.from("topics").select("id, name").eq("subject_id", subjectId);
  const topicId = new Map((topicRows ?? []).map((t) => [t.name as string, t.id as number]));

  type Row = {
    q_no: string;
    marks: number | null;
    body: string;
    needs_review: boolean;
    topic: string;
    other: string;
    orig: string;
    conf: string;
  };
  const rows: Row[] = [];
  for (let i = 0; i < count; i++) {
    if (formData.get(`include_${i}`) !== "on") continue;
    const body = String(formData.get(`text_${i}`) ?? "").trim().slice(0, 4000);
    const q_no = String(formData.get(`q_no_${i}`) ?? "").trim().slice(0, 12);
    if (!body || !q_no) continue;
    const marksRaw = Number(formData.get(`marks_${i}`));
    rows.push({
      q_no,
      marks: Number.isFinite(marksRaw) && marksRaw > 0 ? Math.round(marksRaw) : null,
      body,
      needs_review: formData.get(`review_${i}`) === "on",
      topic: String(formData.get(`topic_${i}`) ?? ""),
      other: String(formData.get(`other_${i}`) ?? ""),
      orig: String(formData.get(`orig_${i}`) ?? ""),
      conf: String(formData.get(`conf_${i}`) ?? "low"),
    });
  }
  if (rows.length === 0) back("No questions were selected.");

  const { error: qErr } = await supabase.from("questions").upsert(
    rows.map((r) => ({
      subject_id: subjectId,
      resource_id: resourceId,
      source,
      exam_year: examYear,
      q_no: r.q_no,
      marks: r.marks,
      body: r.body,
      needs_review: r.needs_review,
    })),
    { onConflict: "subject_id,source,q_no", ignoreDuplicates: true },
  );
  if (qErr) back(`Could not save questions: ${qErr.message}`);

  const { data: saved } = await supabase
    .from("questions")
    .select("id, q_no")
    .eq("subject_id", subjectId)
    .eq("source", source)
    .in("q_no", rows.map((r) => r.q_no));
  const qid = new Map((saved ?? []).map((q) => [q.q_no as string, q.id as number]));

  const tags: { question_id: number; topic_id: number; is_primary: boolean; confidence: string; tagged_by: string }[] = [];
  for (const r of rows) {
    const id = qid.get(r.q_no);
    const primary = topicId.get(r.topic);
    if (!id || !primary) continue;
    const confirmed = r.topic === r.orig;
    tags.push({
      question_id: id,
      topic_id: primary,
      is_primary: true,
      confidence: confirmed ? r.conf : "high",
      tagged_by: confirmed ? "model" : "staff",
    });
    const other = topicId.get(r.other);
    if (other && other !== primary) {
      tags.push({ question_id: id, topic_id: other, is_primary: false, confidence: "medium", tagged_by: "staff" });
    }
  }
  if (tags.length) {
    await supabase.from("question_topics").upsert(tags, { onConflict: "question_id,topic_id", ignoreDuplicates: true });
  }

  await supabase.from("extraction_drafts").delete().eq("resource_id", resourceId);
  revalidatePath(`/subjects/${subjectId}/topics`);
  revalidatePath("/admin/extract");
  redirect(`/subjects/${subjectId}/topics`);
}
