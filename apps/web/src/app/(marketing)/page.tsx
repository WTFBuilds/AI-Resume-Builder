import Link from "next/link";
import { ArrowRight, Check, LayoutTemplate, Plus } from "lucide-react";
import { Demo } from "@/components/marketing/demo";
import { Gallery } from "@/components/marketing/gallery";
import { LaunchCredits } from "@/components/marketing/logo";
import { getSessionUser } from "@/lib/auth-guard";

const questions = [
  ["What happens if I write too much?", "AIResume tightens spacing first, then adjusts margins and type. If there’s still too much text, the preview marks the page limit and tells you roughly how many lines to trim before you can export."],
  ["Can I change the template later?", "Yes. Try a different layout in the editor whenever you like. Your sections and entries move with you."],
  ["Who can see my resume?", "Your resume starts private. Anyone with a sharing link you create can view it. Revoke the link from the Share panel to stop access."],
  ["Is it free?", "During beta you can keep five active resumes, use all four templates and download PDFs for free."],
  ["Can I use AI to rewrite my experience?", "Writing suggestions and ATS analysis are planned. Today you write your own content and the editor takes care of spacing, layout and page fit."],
];

export default async function HomePage() {
  const user = await getSessionUser();
  const start = user ? "/dashboard?new=1" : "/sign-up";
  return (
    <>
      <section className="hero">
        <div className="shell hero-layout">
          <div className="hero-copy">
            <div className="hero-kicker"><span aria-hidden="true"/> Free during beta</div>
            <h1>Your best work,<br/>on <em>one page.</em></h1>
            <p>Build a polished resume with simple forms, a live preview, and automatic one-page fitting. Download a PDF with selectable text.</p>
            <div className="hero-actions">
              <Link href={start} className="brand-cta">Build my resume <ArrowRight size={19}/></Link>
              <Link href="/templates" className="brand-cta outline-cta"><LayoutTemplate size={18}/> Explore templates</Link>
            </div>
            <div className="hero-note"><Check size={16}/> No credit card required</div>
          </div>
          <Demo />
        </div>
      </section>
      <div className="credit-band"><LaunchCredits /></div>
      <section className="shell site-section" id="templates">
        <div className="section-heading">
          <div><span className="kicker">Templates</span><h2>One resume, four layouts.</h2></div>
          <Link className="text-action" href="/templates">Browse templates <ArrowRight size={17}/></Link>
        </div>
        <Gallery signedIn={Boolean(user)} />
      </section>
      <section className="detail-band">
        <div className="shell site-section detail-grid">
          <div>
            <span className="kicker">One-page auto-fit</span>
            <h2>Keep the last line.</h2>
            <p>When a line spills onto page two, AIResume tightens the spacing. If you still need to trim a few words, the editor shows you where the page ends.</p>
            <Link href="/features" className="text-action">Explore the editor <ArrowRight size={17}/></Link>
          </div>
          <div className="fit-example" aria-label="Example of a skills section before and after auto-fit">
            {[false, true].map(fits => <div key={String(fits)}>
              <small>{fits ? "After auto-fit" : "Before"}</small>
              <div className="fit-sheet" data-fit={fits}>
                <b>Technical skills</b>
                <p><strong>Languages:</strong> TypeScript, Python, SQL</p>
                <p><strong>Tools:</strong> Git, Docker, PostgreSQL</p>
              </div>
            </div>)}
          </div>
        </div>
      </section>
      <section className="shell site-section questions" id="faq">
        <div><span className="kicker">FAQ</span><h2>Before you start</h2></div>
        <div>{questions.map(([q, answer]) => (
          <details key={q}><summary>{q}<Plus size={18}/></summary><p>{answer}</p></details>
        ))}</div>
      </section>
      <div className="closing">
        <div className="shell"><h2>Ready to write your resume?</h2>
          <Link className="brand-cta" href="/templates">Start with a template <ArrowRight size={18}/></Link>
        </div>
      </div>
    </>
  );
}
