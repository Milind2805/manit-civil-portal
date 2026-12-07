"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Contours from "@/components/Contours";
import DimLine from "@/components/DimLine";
import { semTheme } from "@/lib/theme";
import { sortSubjects } from "@/lib/subjects";
import type { Subject } from "@/lib/types";

export type Counts = Record<number, { pyq: number; notes: number; book: number; total: number }>;

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export default function HomeBrowser({ subjects, counts }: { subjects: Subject[]; counts: Counts }) {
  const [query, setQuery] = useState("");
  const [sem, setSem] = useState<number | null>(null);

  const semesters = useMemo(() => Array.from(new Set(subjects.map((s) => s.semester))).sort((a, b) => a - b), [subjects]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = sortSubjects(subjects).filter((s) => {
      if (sem !== null && s.semester !== sem) return false;
      if (!q) return true;
      return `${s.name} ${s.code ?? ""} ${s.category ?? ""}`.toLowerCase().includes(q);
    });
    const map = new Map<number, Subject[]>();
    for (const s of matches) map.set(s.semester, [...(map.get(s.semester) ?? []), s]);
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [subjects, query, sem]);

  const chip = "rounded-full border-2 px-3 py-1 text-sm font-bold transition-colors";

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden border-2 border-ink bg-ink px-5 py-8 text-white shadow-stake md:px-10 md:py-12">
        <Contours className="text-white/15" />
        <div className="relative max-w-2xl">
          <h1 className="text-4xl font-black leading-[0.95] tracking-tight md:text-6xl">
            Past papers, notes and books for Civil.
          </h1>
          <p className="mt-4 max-w-xl text-base font-medium text-white/85 md:text-lg">
            Find your subject, download its PYQs, then revise the topics that keep coming back.
          </p>

          <label htmlFor="subject-search" className="sr-only">
            Search subjects
          </label>
          <div className="relative mt-6 max-w-xl">
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l5 5" />
            </svg>
            <input
              id="subject-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Fluid Mechanics, or a code like CE24235"
              className="w-full border-2 border-ink bg-white py-3 pl-11 pr-3 text-base font-semibold text-ink shadow-[4px_4px_0_0_#FFD60A] placeholder:font-medium placeholder:text-ink/50"
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by semester">
            <button
              type="button"
              onClick={() => setSem(null)}
              aria-pressed={sem === null}
              className={`${chip} ${sem === null ? "border-white bg-white text-ink" : "border-white/40 text-white hover:bg-white/10"}`}
            >
              All semesters
            </button>
            {semesters.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSem(sem === n ? null : n)}
                aria-pressed={sem === n}
                className={`${chip} ${
                  sem === n ? `border-white ${semTheme(n).band}` : "border-white/40 text-white hover:bg-white/10"
                }`}
              >
                Sem {n}
              </button>
            ))}
          </div>
        </div>
      </section>

      {groups.length === 0 ? (
        <div className="border-2 border-dashed border-ink bg-white p-8 text-center">
          <p className="text-lg font-extrabold">
            {query ? `No subject matches “${query}”.` : "No subjects here yet."}
          </p>
          <p className="mt-1 text-ink/70">Check the spelling, or search by the subject code.</p>
          {(query || sem !== null) && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSem(null);
              }}
              className="mt-4 border-2 border-ink bg-hivis px-4 py-2 font-bold shadow-stake-sm hover:bg-white"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        groups.map(([n, list]) => {
          const t = semTheme(n);
          return (
            <section key={n} aria-labelledby={`sem-${n}`}>
              <div className="mb-4 flex items-center gap-3">
                <span aria-hidden="true" className={`h-6 w-6 shrink-0 border-2 border-ink ${t.solid}`} />
                <h2 id={`sem-${n}`} className="text-2xl font-black tracking-tight">
                  Semester {n}
                </h2>
                <DimLine className="flex-1" />
                <span className="text-sm font-bold">{plural(list.length, "subject", "subjects")}</span>
              </div>

              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((s) => {
                  const c = counts[s.id];
                  return (
                    <li key={s.id}>
                      <Link
                        href={`/subjects/${s.id}`}
                        className="flex h-full flex-col border-2 border-ink bg-white shadow-stake transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-stake-sm"
                      >
                        <span className={`flex items-center justify-between gap-2 border-b-2 border-ink px-3 py-2 ${t.band}`}>
                          <span className="text-lg font-black tracking-tight">{s.code ?? "No code"}</span>
                          <span className="rounded-full border-2 border-ink bg-white px-2 py-0.5 text-xs font-bold capitalize text-ink">
                            {s.category}
                          </span>
                        </span>
                        <span className="flex-1 px-3 py-3 text-lg font-extrabold leading-snug">{s.name}</span>
                        <span className="flex flex-wrap gap-1.5 border-t-2 border-dashed border-ink/30 px-3 py-2 text-xs font-bold">
                          {c && c.total > 0 ? (
                            <>
                              {c.pyq > 0 && <span className="rounded-full bg-hivis px-2 py-0.5">{plural(c.pyq, "PYQ", "PYQs")}</span>}
                              {c.notes > 0 && (
                                <span className="rounded-full bg-loc-blue/15 px-2 py-0.5">{plural(c.notes, "note", "notes")}</span>
                              )}
                              {c.book > 0 && (
                                <span className="rounded-full bg-loc-green/20 px-2 py-0.5">{plural(c.book, "book", "books")}</span>
                              )}
                            </>
                          ) : (
                            <span className="text-ink/60">No files yet</span>
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
