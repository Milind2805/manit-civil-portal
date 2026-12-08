import Link from "next/link";
import Contours from "@/components/Contours";
import GoogleButton from "./GoogleButton";

<<<<<<< HEAD
const PERKS = [
  { dot: "bg-hivis", title: "PYQs from every semester", body: "Download past papers by subject and year." },
  { dot: "bg-loc-pink", title: "Revise by topic", body: "See which topics keep coming back in the exams." },
  { dot: "bg-loc-green", title: "Notes and books from classmates", body: "Every upload is checked by a moderator first." },
];
=======
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
>>>>>>> 848e66e (Add privacy page)

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
<<<<<<< HEAD
    <div className="mx-auto mt-2 grid max-w-4xl overflow-hidden border-2 border-ink bg-white shadow-stake md:mt-10 md:grid-cols-5">
      <section className="relative bg-ink p-6 text-white md:col-span-3 md:p-10">
        <Contours className="text-white/15" />
        <div className="relative">
          <h1 className="text-4xl font-black leading-[0.95] tracking-tight md:text-5xl">
            Your syllabus, sorted by what actually gets asked.
          </h1>
          <ul className="mt-7 space-y-4">
            {PERKS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <span aria-hidden="true" className={`mt-1.5 h-4 w-4 shrink-0 border-2 border-white ${p.dot}`} />
                <div>
                  <p className="font-extrabold">{p.title}</p>
                  <p className="text-sm font-medium text-white/75">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex flex-col justify-center p-6 md:col-span-2 md:p-8">
        <h2 className="text-2xl font-black tracking-tight">Sign in</h2>
        <p className="mt-1 font-medium text-ink/75">Use your MANIT student email.</p>

        {error && (
          <p role="alert" className="mt-4 border-2 border-loc-red bg-loc-red/10 p-3 text-sm font-semibold text-loc-red">
            That account can&apos;t sign up. Only MANIT student email accounts are allowed. Choose your college
            account, not a personal one.
          </p>
        )}

        <GoogleButton />

        <p className="mt-5 text-xs font-medium text-ink/70">
          By continuing you agree to our{" "}
          <Link href="/privacy" className="font-bold underline">
            privacy policy
          </Link>
          .
        </p>
      </section>
=======
    <div className="mx-auto mt-24 max-w-sm rounded-lg border bg-white p-8 text-center shadow-sm">
      <h1 className="text-xl font-semibold">MANIT Civil Portal</h1>
      <p className="mt-2 text-sm text-slate-600">
        PYQs, notes and books for civil engineering students.
      </p>
      <button
        onClick={signIn}
        className="mt-6 w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
      >
        Continue with Google
      </button>
      <p className="mt-4 text-xs text-slate-500">
        By continuing you agree to our{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>
        .
      </p>
>>>>>>> 848e66e (Add privacy page)
    </div>
  );
}
