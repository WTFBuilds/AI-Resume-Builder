import { ACTIVE_RESUME_LIMIT } from "@airesume/db";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getSessionUser } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Free during beta. Keep five active resumes, choose from four templates and export one-page PDFs.",
};

export default async function PricingPage() {
  const user = await getSessionUser();
  return (
    <>
      <header className="shell subhead">
        <span className="kicker">Pricing</span>
        <h1>Free during <em>beta.</em></h1>
        <p>Start with all four templates. No credit card required.</p>
      </header>
      <div className="price-box">
        <div>
          <span className="brand-label">Free plan</span>
          <h2>$0</h2>
          <Link className="brand-cta" href={user ? "/dashboard" : "/sign-up"}>
            {user ? "Go to dashboard" : "Start free"} <ArrowRight size={18}/>
          </Link>
        </div>
        <ul>
          {[`${ACTIVE_RESUME_LIMIT} active resumes`, "Four layouts, including a two-column template", "One-page fitting on Letter and A4", "PDF downloads with selectable text", "Version history and read-only sharing"].map(item =>
            <li key={item}><Check aria-hidden size={17} />{item}</li>)}
        </ul>
      </div>
      <p className="price-note">AI writing suggestions and ATS analysis are planned for a future release.</p>
    </>
  );
}
