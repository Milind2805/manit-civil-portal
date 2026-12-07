"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; icon: React.ReactNode };

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const ICONS = {
  home: (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
      <path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" />
    </svg>
  ),
  upload: (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
      <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
    </svg>
  ),
  admin: (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
      <path d="M12 3l8 3v6c0 4.5-3.3 7.8-8 9-4.7-1.2-8-4.5-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  stats: (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
      <path d="M5 20V10M12 20V4M19 20v-7" />
    </svg>
  ),
};

export default function MobileNav({ isStaff }: { isStaff: boolean }) {
  const pathname = usePathname();
  const items: Item[] = [
    { href: "/", label: "Subjects", icon: ICONS.home },
    { href: "/upload", label: "Upload", icon: ICONS.upload },
    ...(isStaff
      ? [
          { href: "/admin", label: "Review", icon: ICONS.admin },
          { href: "/admin/stats", label: "Stats", icon: ICONS.stats },
        ]
      : []),
  ];

  function active(href: string) {
    if (href === "/") return pathname === "/" || pathname.startsWith("/subjects");
    if (href === "/admin") return pathname === "/admin" || pathname.startsWith("/admin/extract");
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto flex max-w-md">
        {items.map((it) => {
          const on = active(it.href);
          return (
            <li key={it.href} className="flex-1">
              <Link
                href={it.href}
                aria-current={on ? "page" : undefined}
                className="flex flex-col items-center gap-0.5 px-2 py-2 text-xs font-bold"
              >
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full border-2 ${
                    on ? "border-ink bg-hivis" : "border-transparent"
                  }`}
                >
                  {it.icon}
                </span>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
