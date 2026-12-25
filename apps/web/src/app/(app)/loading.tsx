import { BrandMark } from "@/components/marketing/logo";

export default function LoadingWorkspace() {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center gap-3 bg-[var(--canvas)] text-sm text-[var(--ink-2)]">
      <BrandMark className="size-7 animate-pulse text-[var(--ink)]" />
      Loading workspace…
    </div>
  );
}
