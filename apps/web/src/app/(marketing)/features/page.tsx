import type { Metadata } from "next";
import { ArrowRight, History, Scan, PanelLeft, FileDown } from "lucide-react";
import Link from "next/link";
import { Demo } from "@/components/marketing/demo";

export const metadata: Metadata = {
  title: "Editor features",
  description: "Edit sections, preview a one-page layout, restore versions and export a PDF with selectable text.",
};

const steps = [
  [PanelLeft, "Organize your sections", "Drag a section into place or hide it for a particular role. Your entries stay in the editor."],
  [Scan, "See what fits", "Watch spacing adjust as you write. If your draft still runs long, a line shows you where the page ends."],
  [History, "Keep earlier drafts", "Name a version before a big change. Use history to restore earlier work and undo or redo as you type."],
  [FileDown, "Check the final PDF", "Choose Letter or A4. Export checks the saved layout against the preview and verifies the PDF has one page."],
] as const;

export default function FeaturesPage() {
  return (
    <>
      <header className="shell subhead">
        <span className="kicker">Editor features</span>
        <h1>A workspace for <em>one page.</em></h1>
        <p>Your sections, writing and live preview sit side by side. Try editing the sample achievement to see the change on paper.</p>
      </header>
      <div className="shell feature-tour">
        <Demo />
        <div>
          {steps.map(([Icon,title,copy]) => (
            <section key={title}><Icon aria-hidden size={22}/><div><h2>{title}</h2><p>{copy}</p></div></section>
          ))}
          <Link href="/templates" className="brand-cta">Pick a template <ArrowRight size={16}/></Link>
        </div>
      </div>
    </>
  );
}
