import Link from "next/link";
import GoogleButton from "./GoogleButton";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto mt-24 max-w-sm rounded-lg border bg-white p-8 text-center shadow-sm">
      <h1 className="text-xl font-semibold">MANIT Civil Portal</h1>
      <p className="mt-2 text-sm text-slate-600">
        PYQs, notes and books for civil engineering students.
      </p>

      {error && (
        <p className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Sign-in failed. Only MANIT student email accounts can sign up. Choose your college
          account, not a personal one.
        </p>
      )}

      <GoogleButton />

      <p className="mt-4 text-xs text-slate-500">
        By continuing you agree to our{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>
        .
      </p>
    </div>
  );
}
