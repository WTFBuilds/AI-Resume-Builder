import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/marketing/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <Logo />
        <p className="brand-label mt-10 text-[var(--accent)]">404 / Page unavailable</p>
        <h1 className="my-4 text-4xl font-bold">Page not found</h1>
        <p className="max-w-sm text-sm text-[var(--ink-2)]">Check the link or sign in with the account that owns this resume.</p>
        <Link className="mt-8 inline-flex items-center gap-2 rounded-(--radius) bg-[var(--brand)] px-5 py-3 text-sm font-semibold text-[var(--on-brand)]" href="/dashboard">
          <ArrowLeft size={15}/> Back to dashboard
        </Link>
      </div>
    </main>
  );
}
