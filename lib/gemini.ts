// Reads a photo/PDF of an exam paper with Gemini and returns the questions + suggested topic tags.
// Server-only: uses GEMINI_API_KEY (never exposed to the browser).

export type ExtractedQuestion = {
  q_no: string;
  marks: number | null;
  text: string;
  topic: string | null;
  other_topic: string | null;
  confidence: "high" | "medium" | "low";
  needs_review: boolean;
};
export type Extraction = {
  source: string;
  exam_year: number | null;
  questions: ExtractedQuestion[];
};

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const BASE = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";

export class GeminiError extends Error {
  constructor(
    message: string,
    public kind: "rate_limit" | "config" | "api" | "parse",
  ) {
    super(message);
  }
}

function buildPrompt(subject: string, topics: string[]) {
  return `You are reading a photo or scan of a university exam paper for the subject "${subject}" (MANIT Bhopal, B.Tech Civil Engineering).
The image may be rotated, cropped, or have handwriting on it.

Extract every printed exam question and return JSON.

Rules:
- One entry per numbered question (e.g. "1", "2a", "Q.3b", "I"). Keep all sub-parts (i), (ii), (iii) inside the same entry. Keep the question's own numbering for q_no, without the leading "Q.".
- "text": the full question as printed, in plain text. Write maths in plain text (x^2, sqrt(h), integral from 0 to 2 of ...). Copy numbers carefully. Include data tables as short lines like "x: 1, 2, 3, 4. y: ...".
- "marks": the marks printed for that question, as an integer, or null if not visible.
- "topic": the ONE best matching topic from the allowed list, based on what the question actually asks. Use "NONE" only if nothing fits.
- "other_topic": a second topic from the list only if the question clearly needs it as well, otherwise "NONE".
- "confidence": "high" if the topic is clear, "medium" if reasonable, "low" if you are guessing (for example the question does not say which method to use).
- "needs_review": true if the question has a figure or diagram you cannot transcribe, an equation or table you may have misread, or part of it is cut off or unreadable.
- "source": a short label for the paper such as "End Term Nov 2025", "Mid Term Oct 2025" or "Mini Test Aug 2026". Use the exam type and month/year printed on the paper.
- "exam_year": the year as an integer, or null.
- Ignore student names, scholar/roll numbers, handwritten answers and handwritten marks. Never output them.
- Do not invent questions. If something is unreadable, skip it or set needs_review to true.

Allowed topics:
${topics.map((t) => `- ${t}`).join("\n")}`;
}

function schema(topics: string[]) {
  const topicEnum = [...topics, "NONE"];
  return {
    type: "OBJECT",
    properties: {
      source: { type: "STRING" },
      exam_year: { type: "INTEGER", nullable: true },
      questions: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            q_no: { type: "STRING" },
            marks: { type: "INTEGER", nullable: true },
            text: { type: "STRING" },
            topic: { type: "STRING", enum: topicEnum },
            other_topic: { type: "STRING", enum: topicEnum },
            confidence: { type: "STRING", enum: ["high", "medium", "low"] },
            needs_review: { type: "BOOLEAN" },
          },
          required: ["q_no", "text", "topic", "other_topic", "confidence", "needs_review"],
        },
      },
    },
    required: ["source", "questions"],
  };
}

// Exported for testing: turns the raw model JSON into a safe, validated Extraction.
export function sanitize(raw: unknown, topics: string[]): Extraction {
  const allowed = new Set(topics);
  const o = (raw ?? {}) as Record<string, unknown>;
  const qs = Array.isArray(o.questions) ? o.questions : [];
  const seen = new Set<string>();
  const questions: ExtractedQuestion[] = [];

  for (const item of qs) {
    const q = (item ?? {}) as Record<string, unknown>;
    const text = String(q.text ?? "").trim().slice(0, 4000);
    if (!text) continue;
    let q_no = String(q.q_no ?? "").trim().replace(/^q\.?\s*/i, "").slice(0, 12) || String(questions.length + 1);
    while (seen.has(q_no)) q_no += "'"; // keep the unique key valid if the model repeats a number
    seen.add(q_no);

    const topic = typeof q.topic === "string" && allowed.has(q.topic) ? q.topic : null;
    let other = typeof q.other_topic === "string" && allowed.has(q.other_topic) ? q.other_topic : null;
    if (other === topic) other = null;
    const marks = Number.isFinite(Number(q.marks)) && Number(q.marks) > 0 ? Math.round(Number(q.marks)) : null;
    const confidence = q.confidence === "high" || q.confidence === "medium" || q.confidence === "low" ? q.confidence : "low";

    questions.push({
      q_no,
      marks,
      text,
      topic,
      other_topic: other,
      confidence: topic ? confidence : "low",
      needs_review: q.needs_review === true || !topic,
    });
  }

  const year = Number(o.exam_year);
  return {
    source: String(o.source ?? "").trim().slice(0, 60),
    exam_year: Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : null,
    questions,
  };
}

export async function extractQuestions(
  file: { base64: string; mimeType: string },
  subject: string,
  topics: string[],
): Promise<{ result: Extraction; model: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("GEMINI_API_KEY is not set on the server.", "config");

  let res: Response;
  try {
    res = await fetch(`${BASE}/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { inline_data: { mime_type: file.mimeType, data: file.base64 } },
              { text: buildPrompt(subject, topics) },
            ],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: schema(topics),
        },
      }),
      signal: AbortSignal.timeout(55_000),
    });
  } catch {
    throw new GeminiError("Gemini did not answer in time. Try again, or try a smaller or clearer file.", "api");
  }

  if (res.status === 429) {
    throw new GeminiError("Gemini free-tier limit reached. Wait a minute (or until tomorrow) and try again.", "rate_limit");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = json?.error?.message ?? `HTTP ${res.status}`;
    throw new GeminiError(`Gemini error: ${String(msg).slice(0, 200)} (model: ${GEMINI_MODEL}; set GEMINI_MODEL if the model name is wrong)`, "api");
  }

  const parts = json?.candidates?.[0]?.content?.parts;
  const text = Array.isArray(parts) ? parts.map((p: { text?: string }) => p.text ?? "").join("") : "";
  if (!text) {
    const why = json?.promptFeedback?.blockReason ?? json?.candidates?.[0]?.finishReason ?? "empty answer";
    throw new GeminiError(`Gemini returned nothing (${why}).`, "parse");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new GeminiError("Gemini's answer was not valid JSON. Try again.", "parse");
  }
  const result = sanitize(parsed, topics);
  if (result.questions.length === 0) throw new GeminiError("No questions were found in this file.", "parse");
  return { result, model: GEMINI_MODEL };
}
