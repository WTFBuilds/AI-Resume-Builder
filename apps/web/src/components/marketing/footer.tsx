import Link from "next/link";
import { LaunchCredits, Logo } from "./logo";

export function MarketingFooter() {
  return (
    <footer className="site-foot">
      <div className="shell">
        <div className="foot-top">
          <Logo />
          <nav aria-label="Footer">
            <Link href="/templates">Templates</Link>
            <Link href="/features">Features</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/#faq">FAQ</Link>
            <Link href="/dashboard">Dashboard</Link>
          </nav>
        </div>
        <LaunchCredits />
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} AIResume</span>
          <span>A wtfbuilds product</span>
        </div>
      </div>
    </footer>
  );
}
