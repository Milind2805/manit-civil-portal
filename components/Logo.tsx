// MANIT Civil mark: a truss arch on a hi-vis square. Original artwork (not the college emblem).
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="6" fill="#FFD60A" stroke="#0E1B4D" strokeWidth="2" />
      <path d="M5 23 Q16 4 27 23" fill="none" stroke="#0E1B4D" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M4.5 23 H27.5" stroke="#0E1B4D" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M10.2 23 V15.6 M16 23 V10.4 M21.8 23 V15.6" stroke="#0E1B4D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-xl font-black leading-none tracking-tight">
        MANIT <span className="text-loc-blue">Civil</span>
        <span className="hidden sm:inline"> Portal</span>
      </span>
    </span>
  );
}
