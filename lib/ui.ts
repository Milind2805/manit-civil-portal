// Shared class names for the staff and form pages, so buttons and fields look the same everywhere.
// Class names are written out in full so Tailwind can find them.
const btn =
  "inline-flex items-center justify-center border-2 border-ink px-3 py-1.5 text-sm font-bold shadow-stake-sm transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none disabled:opacity-50";

export const btnPrimary = `${btn} bg-hivis text-ink`;
export const btnDark = `${btn} bg-ink text-white`;
export const btnGhost = `${btn} bg-white text-ink hover:bg-paper`;
export const btnApprove = `${btn} bg-loc-green text-ink`;
export const btnDanger = `${btn} border-loc-red bg-white text-loc-red`;

export const field = "w-full border-2 border-ink bg-white px-3 py-2 font-semibold text-ink";
export const fieldSm = "border-2 border-ink bg-white px-2 py-1 text-sm font-semibold text-ink";
export const card = "border-2 border-ink bg-white";
export const emptyBox = "border-2 border-dashed border-ink bg-white p-6 text-center font-bold";
export const alertError = "border-2 border-loc-red bg-loc-red/10 p-3 text-sm font-bold text-loc-red";
export const alertOk = "border-2 border-ink bg-loc-green/20 p-3 text-sm font-bold text-ink";
