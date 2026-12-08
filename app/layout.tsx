import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { getUserAndRole } from "@/lib/auth";
import { signOut } from "@/app/actions";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";

// Overpass: lettering modelled on highway signs, self-hosted so there is no font request to Google.
const overpass = localFont({
  src: "./fonts/Overpass-latin.woff2",
  variable: "--font-overpass",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MANIT Civil Portal",
  description: "A free study website for Civil Engineering students at MANIT Bhopal: past exam papers, notes, books and topic-wise revision.",
  verification: { google: "eceVz-Z1nVBR0vR25gtrbavx7BoUBK9zIAR9oki2pIc" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { user, isStaff, name } = await getUserAndRole();
  const initial = (name ?? "?").trim().charAt(0).toUpperCase();
  const link =
    "font-bold underline-offset-8 decoration-4 decoration-hivis hover:underline focus-visible:underline";

  return (
    <html lang="en" className={overpass.variable}>
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-40 border-b-2 border-ink bg-white">
          <nav className="mx-auto flex max-w-5xl items-center gap-5 px-4 py-3">
            <Link href="/" aria-label="MANIT Civil Portal, home">
              <Logo />
            </Link>
            {user && (
              <>
                <div className="ml-4 hidden items-center gap-5 text-sm md:flex">
                  <Link href="/upload" className={link}>
                    Upload
                  </Link>
                  {isStaff && (
                    <>
                      <Link href="/admin" className={link}>
                        Admin
                      </Link>
                      <Link href="/admin/stats" className={link}>
                        Stats
                      </Link>
                    </>
                  )}
                </div>
                <span className="ml-auto hidden text-sm font-semibold md:block">{name}</span>
                <span
                  aria-hidden="true"
                  className="ml-auto flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-loc-pink text-sm font-black md:ml-0"
                >
                  {initial}
                </span>
                <form action={signOut}>
                  <button className="rounded border-2 border-ink px-2.5 py-1 text-sm font-bold hover:bg-hivis">
                    Sign out
                  </button>
                </form>
              </>
            )}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 md:pb-12 md:pt-8">{children}</main>
        {user && <MobileNav isStaff={isStaff} />}
        <Analytics />
      </body>
    </html>
  );
}
