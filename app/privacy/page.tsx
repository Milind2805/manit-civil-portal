export const metadata = { title: "Privacy Policy – MANIT Civil Portal" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 leading-relaxed">
      <h1 className="text-2xl font-semibold">Privacy Policy</h1>
      <p className="text-sm text-slate-500">Last updated: 7 December 2026</p>

      <p>
        MANIT Civil Portal is a student-run website where civil engineering students share
        previous year question papers, notes and other study material.
      </p>

      <h2 className="pt-2 text-lg font-medium">What we collect</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>
          When you sign in with Google: your name, email address and Google account ID. We do not
          receive your Google password.
        </li>
        <li>
          Files and details you upload (title, subject, type, exam year) and which account
          uploaded them.
        </li>
        <li>Reports you submit about a resource, and download counts for each resource.</li>
      </ul>

      <h2 className="pt-2 text-lg font-medium">How we use it</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>To let you sign in and to show your name in the site header.</li>
        <li>To let moderators review uploads before they are published.</li>
        <li>To keep the site safe, for example by handling reports of wrong or harmful files.</li>
      </ul>

      <h2 className="pt-2 text-lg font-medium">Where it is stored</h2>
      <p>
        Account data and uploaded files are stored with Supabase, and the website is hosted on
        Vercel. We do not sell your data and we do not show advertising.
      </p>

      <h2 className="pt-2 text-lg font-medium">Your choices</h2>
      <p>
        You can ask us to delete your account and your uploads at any time by emailing the
        address below.
      </p>

      <h2 className="pt-2 text-lg font-medium">Contact</h2>
      <p>milindsingh316@gmail.com</p>
    </article>
  );
}
