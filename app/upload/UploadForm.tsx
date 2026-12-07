"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { RESOURCE_TYPES, type Subject } from "@/lib/types";

const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png"];

export default function UploadForm({
  subjects,
  defaultSubject,
}: {
  subjects: Subject[];
  defaultSubject?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [type, setType] = useState("pyq");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("file") as File | null;

    if (!file || file.size === 0) return setMsg({ ok: false, text: "Choose a file." });
    if (file.size > MAX_BYTES) return setMsg({ ok: false, text: "File is larger than 20 MB." });
    if (!ALLOWED.includes(file.type))
      return setMsg({ ok: false, text: "Only PDF, JPG or PNG files are allowed." });

    setBusy(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return setMsg({ ok: false, text: "You are signed out. Please log in again." });
    }

    const { data: isStaff } = await supabase.rpc("is_staff");
    const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`; // folder must be the user's id (storage policy)

    const up = await supabase.storage.from("resources").upload(path, file, { contentType: file.type });
    if (up.error) {
      setBusy(false);
      return setMsg({ ok: false, text: `Upload failed: ${up.error.message}` });
    }

    const examYear = fd.get("exam_year") ? Number(fd.get("exam_year")) : null;
    const ins = await supabase.from("resources").insert({
      subject_id: Number(fd.get("subject_id")),
      title: String(fd.get("title")).trim(),
      type: fd.get("type"),
      exam_year: type === "pyq" ? examYear : null,
      file_path: path,
      uploader_id: user.id,
      status: isStaff ? "approved" : "pending",
    });

    if (ins.error) {
      await supabase.storage.from("resources").remove([path]); // don't leave orphan files
      setBusy(false);
      return setMsg({ ok: false, text: `Could not save: ${ins.error.message}` });
    }

    form.reset();
    setType("pyq");
    setBusy(false);
    setMsg({ok: true,text: isStaff ? "Uploaded and published." : "Uploaded. A moderator will review it soon.",});
  }

  const field = "mt-1 w-full rounded border bg-white px-3 py-2";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block text-sm font-medium">
        Subject
        <select name="subject_id" required defaultValue={defaultSubject ?? ""} className={field}>
          <option value="" disabled>
            Select a subject
          </option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              Sem {s.semester} – {s.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Type
        <select
          name="type"
          required
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={field}
        >
          {RESOURCE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Title
        <input name="title" required maxLength={150} placeholder="e.g. End Sem 2024" className={field} />
      </label>

      {type === "pyq" && (
        <label className="block text-sm font-medium">
          Exam year
          <input name="exam_year" type="number" min={2000} max={2100} className={field} />
        </label>
      )}

      <label className="block text-sm font-medium">
        File (PDF / JPG / PNG, max 20 MB)
        <input name="file" type="file" accept=".pdf,image/jpeg,image/png" required className={field} />
      </label>

      <button
        disabled={busy}
        className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {busy ? "Uploading…" : "Upload"}
      </button>

      {msg && <p className={msg.ok ? "text-green-700" : "text-red-600"}>{msg.text}</p>}
    </form>
  );
}
