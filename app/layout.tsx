import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { getUserAndRole } from "@/lib/auth";
import { signOut } from "@/app/actions";

export const metadata: Metadata = {
  title: "MANIT Civil Portal",
  description: "PYQs, notes and books for civil engineering students",
  verification: { google: "eceVz-Z1nVBR0vR25gtrbavx7BoUBK9zIAR9oki2pIc" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { user, isStaff, name } = await getUserAndRole();

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 text-sm">
            <Link href="/" className="font-semibold">
              MANIT Civil Portal
            </Link>
            {user && (
              <>
                <Link href="/upload" className="text-slate-600 hover:text-slate-900">
                  Upload
                </Link>
                {isStaff && (
                  <>
                    <Link href="/admin" className="text-slate-600 hover:text-slate-900">
                      Admin
                    </Link>
                    <Link href="/admin/stats" className="text-slate-600 hover:text-slate-900">
                      Stats
                    </Link>
                  </>
                )}
                <span className="ml-auto text-slate-500">{name}</span>
                <form action={signOut}>
                  <button className="rounded border px-2 py-1 hover:bg-slate-100">Sign out</button>
                </form>
              </>
            )}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <Analytics />
      </body>
    </html>
  );
}
