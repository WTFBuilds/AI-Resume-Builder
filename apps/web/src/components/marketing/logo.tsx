import Link from "next/link";

export function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4 1h13v3h3v3h3v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2ZM16 2v6h6V6h-4V2ZM17 10h4.4v10H16V10ZM6 7v2h8V7Zm0 5v2h9v-2Zm0 5v2h6v-2Z" fillRule="evenodd"/>
      <rect x="17" y="11" width="3.4" height="3.4" rx=".7" fill="var(--accent)"/>
      <rect x="17" y="15.7" width="3.4" height="3.4" rx=".7" fill="var(--accent)"/>
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-type ${className}`}>AI<span>Resume</span></span>
  );
}

export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} aria-label="AIResume home" className="brand-logo">
      <BrandMark />
      {!compact && <Wordmark />}
    </Link>
  );
}

export function LaunchCredits() {
  return (
    <div className="launch-credits">
      <div><span>Launched in</span>{" "}<strong className="maker">
        <img aria-hidden="true" alt="" src="/brand/wtfbuilds.svg" width="30" height="30" />
        <b>wtf</b>builds
      </strong></div>
      <i aria-hidden="true" />
      <div><span>Supported by</span>{" "}<strong className="supporter">INVERTISPREP</strong></div>
    </div>
  );
}
