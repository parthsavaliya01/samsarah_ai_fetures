import Link from "next/link";

// The site's front door forwards to the capability map (vercel.json also redirects "/" there).
export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <meta httpEquiv="refresh" content="0; url=/samsarah/capability-map/" />
      <Link href="/samsarah/capability-map/" className="text-sm underline underline-offset-4">
        Open the Samsarah AI Guru capability map →
      </Link>
    </main>
  );
}
