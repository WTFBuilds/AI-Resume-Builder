"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./logo";

const links = [
  { href: "/templates", label: "Templates" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function MarketingNav({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <header className="site-nav" onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <div className="shell nav-row" onClick={e => { if ((e.target as Element).closest("a")) setOpen(false); }}>
        <Logo />
        <nav id="main-links" aria-label="Main" data-open={open}>
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
          ))}
          {!signedIn && <Link href="/sign-in" className="md:hidden">Sign in</Link>}
        </nav>
        <div className="nav-actions">
          {!signedIn && <Link href="/sign-in" className="hidden md:inline">Sign in</Link>}
          <Link className="brand-cta small" href={signedIn ? "/dashboard" : "/sign-up"}>
            {signedIn ? "Dashboard" : "Start free"} <ArrowUpRight size={16} />
          </Link>
          <button className="p-1 md:hidden" type="button" aria-controls="main-links"
            aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
