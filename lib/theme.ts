// One survey-marker colour per semester. Class names are written out in full so Tailwind can find them.
type SemTheme = { band: string; solid: string; text: string };

const SEM_THEMES: SemTheme[] = [
  { band: "bg-loc-blue text-white", solid: "bg-loc-blue", text: "text-loc-blue" },
  { band: "bg-loc-green text-ink", solid: "bg-loc-green", text: "text-loc-green" },
  { band: "bg-loc-orange text-ink", solid: "bg-loc-orange", text: "text-loc-orange" },
  { band: "bg-loc-pink text-ink", solid: "bg-loc-pink", text: "text-loc-pink" },
  { band: "bg-loc-purple text-white", solid: "bg-loc-purple", text: "text-loc-purple" },
  { band: "bg-loc-red text-white", solid: "bg-loc-red", text: "text-loc-red" },
  { band: "bg-hivis text-ink", solid: "bg-hivis", text: "text-ink" },
  { band: "bg-loc-teal text-ink", solid: "bg-loc-teal", text: "text-loc-teal" },
];

export function semTheme(semester: number): SemTheme {
  const i = Number.isFinite(semester) ? Math.abs(Math.round(semester) - 1) % SEM_THEMES.length : 0;
  return SEM_THEMES[i];
}
