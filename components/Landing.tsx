import Link from "next/link";
import Contours from "@/components/Contours";
import DimLine from "@/components/DimLine";
import GoogleButton from "@/app/login/GoogleButton";
import { CONTACT_EMAIL, OWNER_NAME, SITE_NAME } from "@/lib/site";

const FEATURES = [
  {
    band: "bg-loc-blue",
    title: "Past exam papers",
    body: "Download previous year question papers for each civil engineering subject, sorted by semester and year.",
  },
  {
    band: "bg-loc-pink",
    title: "Revise by topic",
    body: "Questions from past papers are grouped by syllabus topic, so you can see which topics are asked most often.",
  },
  {
    band: "bg-loc-green",
    title: "Notes and books",
    body: "Share and find notes and reference books. A moderator checks every upload before other students see it.",
  },
];

export default function Landing() {
  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden border-2 border-ink bg-ink p-6 text-white shadow-stake md:p-10">
        <Contours className="text-white/15" />
        <div className="relative max-w-2xl">
          <h1 className="text-4xl font-black leading-[0.95] tracking-tight md:text-6xl">{SITE_NAME}</h1>
          <p className="mt-5 text-lg font-semibold md:text-xl">
            A free study website for Civil Engineering students at MANIT Bhopal.
          </p>
          <p className="mt-2 max-w-xl font-medium text-white/80">
            Find past exam papers, notes and books for every subject, and see which topics are asked the most.
          </p>
          <div className="mt-6 max-w-sm">
            <GoogleButton />
            <p className="mt-3 text-sm font-medium text-white/80">
              Sign in with your MANIT student email (@stu.manit.ac.in). Other Google accounts are not accepted.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="what-heading">
        <div className="mb-4 flex items-center gap-3">
          <h2 id="what-heading" className="text-2xl font-black tracking-tight">
            What you can do here
          </h2>
          <DimLine className="hidden flex-1 sm:block" />
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="border-2 border-ink bg-white">
              <div className={`h-3 border-b-2 border-ink ${f.band}`} />
              <div className="p-4">
                <h3 className="text-lg font-black">{f.title}</h3>
                <p className="mt-1 text-sm font-medium text-ink/80">{f.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="data-heading" className="border-2 border-ink bg-white p-5">
        <h2 id="data-heading" className="text-xl font-black tracking-tight">
          What happens when you sign in with Google
        </h2>
        <p className="mt-2 max-w-2xl font-medium text-ink/85">
          {SITE_NAME} uses Google sign-in only to confirm who you are. We receive your name, email address and profile
          picture. We do not see your Google password, and we do not access your Gmail, Drive, contacts or calendar. We
          use your details to create your account and show your name on the site. We never sell them and never show
          advertising. Read the full{" "}
          <Link href="/privacy" className="font-bold underline">
            privacy policy
          </Link>
          .
        </p>
      </section>

      <footer className="border-t-2 border-ink/15 pt-5 text-center text-sm font-semibold text-ink/75">
        <p>
          {SITE_NAME} is created and run by <span className="font-extrabold text-ink">{OWNER_NAME}</span>, Civil
          Engineering, MANIT Bhopal. It is a student project and is not run by the college.
        </p>
        <p className="mt-1">
          <Link href="/privacy" className="font-bold underline">
            Privacy policy
          </Link>
          {" | "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline">
            {CONTACT_EMAIL}
          </a>
        </p>
      </footer>
    </div>
  );
}
