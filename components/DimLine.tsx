// A drafting "dimension line": a line with a tick at each end. Used to show how much of something there is.
export default function DimLine({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative block h-3 border-x-2 border-ink before:absolute before:left-0 before:right-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-ink ${className}`}
    />
  );
}
