import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo, LaunchCredits } from "@/components/marketing/logo";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth-guard";
import { SettingsClient } from "@/components/settings/settings-client";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <main className="workspace-main mx-auto w-full max-w-2xl px-4 py-8">
      <div className="mb-10 flex items-center justify-between">
        <Logo href="/dashboard"/>
        <Link href="/dashboard" className="flex items-center gap-2 text-sm text-[var(--ink-2)] hover:text-[var(--accent)]"><ArrowLeft size={15}/> Dashboard</Link>
      </div>
      <span className="brand-label workspace-title">Workspace</span>
      <h1>Account settings</h1>
      <SettingsClient name={user.name} email={user.email} />
      <section className="brand-about" aria-label="About AIResume"><LaunchCredits/></section>
    </main>
  );
}
