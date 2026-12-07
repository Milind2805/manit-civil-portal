import Link from "next/link";
import DimLine from "@/components/DimLine";

export default function PageHeader({
  title,
  subtitle,
  back,
  children,
}: {
  title: string;
  subtitle?: string;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <header className="space-y-3">
      {back && (
        <Link href={back.href} className="text-sm font-bold underline underline-offset-2 hover:text-loc-blue">
          Back to {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-black tracking-tight md:text-4xl">{title}</h1>
        {children}
      </div>
      <DimLine className="w-full" />
      {subtitle && <p className="max-w-2xl font-medium text-ink/80">{subtitle}</p>}
    </header>
  );
}
