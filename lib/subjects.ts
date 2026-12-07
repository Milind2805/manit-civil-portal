import type { Subject } from "@/lib/types";

// Labs are looked up less often than theory subjects, so they go last inside each semester.
const LAB = /\blab(oratory)?\b/i;

export function isLab(s: Pick<Subject, "name" | "category">): boolean {
  return LAB.test(s.category ?? "") || LAB.test(s.name);
}

export function sortSubjects<T extends Pick<Subject, "semester" | "name" | "category">>(list: T[]): T[] {
  return [...list].sort(
    (a, b) =>
      a.semester - b.semester ||
      Number(isLab(a)) - Number(isLab(b)) ||
      (a.category ?? "").localeCompare(b.category ?? "") ||
      a.name.localeCompare(b.name),
  );
}
