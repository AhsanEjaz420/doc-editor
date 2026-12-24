import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Document not available</h1>
        <p className="mt-2 text-sm text-zinc-500">
          It doesn&apos;t exist, or it hasn&apos;t been shared with you.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm font-medium text-zinc-900 underline">
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
