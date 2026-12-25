"use client";

import { ArrowUpRight, Maximize2, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { TEMPLATE_LIST } from "@airesume/templates";
import { ResumePreviewFrame } from "./resume-preview-frame";

const descriptions: Record<string, string> = {
  classic: "Serif headings and fine rules for a traditional layout.",
  modern: "A clean sans serif with a subtle color accent.",
  "compact-two-column": "Contact details and skills in a separate sidebar.",
  "minimal-ats": "One column with a simple reading order for applications.",
};

export function Gallery({ signedIn }: { signedIn: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selection, select] = useState(TEMPLATE_LIST[0]);
  const [expanded, setExpanded] = useState(false);
  function href(slug: string) {
    return signedIn ? "/dashboard?new=" + slug : "/sign-up?template=" + slug;
  }
  return (
    <>
      <div className="template-grid">
        {TEMPLATE_LIST.map(t => (
          <article key={t.slug}>
            <button className="gallery-sheet" aria-label={`Enlarge ${t.name} preview`}
              onClick={() => { select(t); setExpanded(true); dialog.current?.showModal(); }}>
              <ResumePreviewFrame templateSlug={t.slug} chrome={false} />
              <span><Maximize2 size={15} /> Preview</span>
            </button>
            <h3><Link href={href(t.slug)}>{t.name}<ArrowUpRight size={18}/></Link></h3>
            <p>{descriptions[t.slug] ?? t.description}</p>
          </article>
        ))}
      </div>
      <dialog ref={dialog} onClose={() => setExpanded(false)} className="resume-modal" aria-label="Template preview" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="sample-top">
          <strong>{selection.name}</strong>
          <Link className="brand-cta small" href={href(selection.slug)} onClick={() => dialog.current?.close()}>Use template <ArrowUpRight size={15}/></Link>
          <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}><X size={18}/></button>
        </div>
        {expanded && <ResumePreviewFrame templateSlug={selection.slug} chrome={false} />}
      </dialog>
    </>
  );
}
