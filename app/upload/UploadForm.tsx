"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { RESOURCE_TYPES, type Subject } from "@/lib/types";
import { alertError, alertOk, btnPrimary, card, field } from "@/lib/ui";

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
      status: "pending",
    });

    if (ins.error) {
      await supabase.storage.from("resources").remove([path]); // don't leave orphan files
      setBusy(false);
      return setMsg({ ok: false, text: `Could not save: ${ins.error.message}` });
    }

    form.reset();
    setType("pyq");
    setBusy(false);
    setMsg({ ok: true, text: "Uploaded. A moderator will review it soon." });
  }

  const label = "block text-sm font-extrabold";
  const input = `${field} mt-1`;
  const semesters = Array.from(new Set(subjects.map((s) => s.semester))).sort((a, b) => a - b);

  return (
    <form onSubmit={onSubmit} className={`${card} space-y-5 p-5`}>
      <label className={label}>
        Subject
        <select name="subject_id" required defaultValue={defaultSubject ?? ""} className={input}>
          <option value="" disabled>
            Select a subject
          </option>
          {semesters.map((n) => (
            <optgroup key={n} label={`Semester ${n}`}>
              {subjects
                .filter((s) => s.semester === n)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>

      <label className={label}>
        Type
        <select
          name="type"
          required
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={input}
        >
          {RESOURCE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className={label}>
        Title
        <input name="title" required maxLength={150} placeholder="e.g. End Sem 2024" className={input} />
      </label>

      {type === "pyq" && (
        <label className={label}>
          Exam year
          <input name="exam_year" type="number" min={2000} max={2100} placeholder="e.g. 2025" className={input} />
        </label>
      )}

      <label className={label}>
        File
        <span className="block text-xs font-semibold text-ink/70">PDF, JPG or PNG, up to 20 MB</span>
        <input
          name="file"
          type="file"
          accept=".pdf,image/jpeg,image/png"
          required
          className={`${input} file:mr-3 file:border-2 file:border-ink file:bg-hivis file:px-3 file:py-1 file:font-bold file:text-ink`}
        />
      </label>

      <button disabled={busy} className={`${btnPrimary} px-5 py-2.5 text-base`}>
        {busy ? "Uploading…" : "Upload for review"}
      </button>

      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={msg.ok ? alertOk : alertError}>
          {msg.text}
        </p>
      )}
    </form>
  );
}
