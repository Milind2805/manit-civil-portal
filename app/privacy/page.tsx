import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { CONTACT_EMAIL, OWNER_NAME, SITE_NAME } from "@/lib/site";

export const metadata = { title: `Privacy Policy – ${SITE_NAME}` };

const h2 = "pt-4 text-xl font-black tracking-tight";
const ul = "list-disc space-y-1.5 pl-6 font-medium";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-3 leading-relaxed">
      <PageHeader title="Privacy policy" subtitle="Last updated: 8 December 2026" />

      <p className="font-medium">
        {SITE_NAME} is a free study website for Civil Engineering students at MANIT Bhopal, created and run by{" "}
        {OWNER_NAME}. Students use it to download past exam papers (PYQs), notes and books, and to revise the topics
        that appear most often. It is a student project and is not run by the college. This page explains what
        information the site collects, why, and what you can ask us to do with it.
      </p>

      <h2 className={h2}>Who can use the site</h2>
      <p className="font-medium">
        Only people with a MANIT student email address (ending in @stu.manit.ac.in) can create an account. Accounts
        from other email domains are rejected.
      </p>

      <h2 className={h2}>Information we collect</h2>
      <ul className={ul}>
        <li>
          <strong>From Google sign-in:</strong> your name, email address and profile picture. We ask Google only for
          this basic profile information. We do not receive your Google password, and we do not access your Gmail,
          Google Drive, contacts, calendar or any other Google data.
        </li>
        <li>
          <strong>What you upload:</strong> the file, its title, subject, type and exam year, and which account
          uploaded it.
        </li>
        <li>
          <strong>Reports</strong> you send about a file, with the reason you write.
        </li>
        <li>
          <strong>Downloads:</strong> which account downloaded which file and when, and a download count for each file.
        </li>
        <li>
          <strong>Visits:</strong> we use Vercel Web Analytics to count page views and visits to the site. It does not
          show us who a visitor is and is not used for advertising.
        </li>
      </ul>

      <h2 className={h2}>How we use it</h2>
      <ul className={ul}>
        <li>To let you sign in, and to show your name in the page header.</li>
        <li>To let moderators review uploads before other students can see them.</li>
        <li>To handle reports and to block people who upload harmful files.</li>
        <li>To see how many students use the site and which files are useful, so we can improve it.</li>
      </ul>
      <p className="font-medium">
        Our use of information received from Google follows the{" "}
        <a
          href="https://developers.google.com/terms/api-services-user-data-policy"
          className="font-bold underline"
          rel="noopener noreferrer"
        >
          Google API Services User Data Policy
        </a>
        , including its Limited Use requirements. We use Google sign-in information only to run your account on this
        site.
      </p>

      <h2 className={h2}>Who can see your information</h2>
      <ul className={ul}>
        <li>
          <strong>Other students</strong> can see approved files with their title, subject and year. The site does not
          show who uploaded a file.
        </li>
        <li>
          <strong>Moderators</strong> can see pending uploads and reports.
        </li>
        <li>
          <strong>The site administrator</strong> can see the list of accounts, including names and email addresses.
        </li>
      </ul>

      <h2 className={h2}>Services we use</h2>
      <p className="font-medium">We use these companies to run the site. They process data on our behalf:</p>
      <ul className={ul}>
        <li>
          <strong>Google</strong> for sign-in.
        </li>
        <li>
          <strong>Supabase</strong> for the database (accounts, file details, questions) and for storing uploaded
          files.
        </li>
        <li>
          <strong>Vercel</strong> for hosting the website and for visit counts.
        </li>
        <li>
          <strong>Google Gemini API</strong> to read past exam papers. When a moderator chooses to digitise a paper,
          that approved exam paper file is sent to Gemini to pick out the questions and topics. A moderator checks the
          result before it is shown to students. We send only the paper itself, not your name or email. We use
          Gemini&apos;s free tier, and Google may use content sent through it to improve its products.
        </li>
      </ul>
      <p className="font-medium">We do not sell your information, and we do not show advertising.</p>

      <h2 className={h2}>How long we keep it</h2>
      <p className="font-medium">
        We keep your account information and uploads while your account exists. Download records are kept so we can see
        how the site is used. If you ask us to delete your account, we remove your account and your uploads.
      </p>

      <h2 className={h2}>Your choices</h2>
      <ul className={ul}>
        <li>
          Ask us to delete your account and your uploads, or to correct your details, by emailing us. We will act on
          it within 30 days.
        </li>
        <li>
          Stop this site from using your Google sign-in at any time in your{" "}
          <a href="https://myaccount.google.com/permissions" className="font-bold underline" rel="noopener noreferrer">
            Google account permissions
          </a>
          .
        </li>
      </ul>

      <h2 className={h2}>Security</h2>
      <p className="font-medium">
        Accounts are protected by Google sign-in. Data is stored with access rules so students cannot change other
        students&apos; information, and the account list with email addresses is shown only to the administrator. No website is perfectly
        secure, but we take care to keep your information safe.
      </p>

      <h2 className={h2}>Changes to this policy</h2>
      <p className="font-medium">
        If we change how the site handles information, we will update this page and the date at the top.
      </p>

      <h2 className={h2}>Contact</h2>
      <p className="font-medium">
        Questions or requests about your information:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>

      <p className="pt-4">
        <Link href="/" className="font-bold underline">
          Back to {SITE_NAME}
        </Link>
      </p>
    </article>
  );
}
