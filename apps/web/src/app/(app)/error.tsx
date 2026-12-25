"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@airesume/ui";
import { BrandMark } from "@/components/marketing/logo";

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <BrandMark className="size-9" />
      <h1 className="text-2xl font-semibold">We couldn’t load your workspace.</h1>
      <p role="alert" className="text-sm text-[var(--ink-2)]">Check your connection and try loading this page again.</p>
      <Button onClick={reset}><RefreshCw/> Try again</Button>
    </main>
  );
}
