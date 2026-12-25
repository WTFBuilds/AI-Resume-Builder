import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo, LaunchCredits } from "@/components/marketing/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-brand dark">
      <header><Logo/><Link href="/"><ArrowLeft size={15}/> Back home</Link></header>
      <main>
        <div className="auth-content">{children}</div>
      </main>
      <footer><LaunchCredits /></footer>
    </div>
  );
}
