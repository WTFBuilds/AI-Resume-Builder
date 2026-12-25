"use client";

import { Check, ChevronDown, Expand, PencilLine, RotateCcw, ScanLine, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TEMPLATE_LIST, type PageFit } from "@airesume/templates";
import { exampleBullet, ResumePreviewFrame } from "./resume-preview-frame";

export function Demo() {
  const [template, setTemplate] = useState("modern");
  const [text, setText] = useState(exampleBullet);
  const [bullet, setBullet] = useState(text);
  const [layout, setLayout] = useState<PageFit>();
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => setBullet(text), 140);
    return () => clearTimeout(timer);
  }, [text]);
  const overflow = layout && (layout.overflowLines > 0 || layout.horizontalOverflow);
  return (
    <div className="hero-demo" aria-label="Interactive sample resume">
      <div className="demo-pixels" aria-hidden="true">{Array.from({length: 9}, (_, i) => <i key={i}/>)}</div>
      <div className="hero-paper">
        <ResumePreviewFrame templateSlug={template} bullet={bullet} onFit={setLayout} highlight />
        <button type="button" className="demo-expand" onClick={() => modal.current?.showModal()} aria-label="Expand sample resume">
          <Expand size={16} />
        </button>
      </div>
      <div className="sample-editor">
        <div className="sample-top">
          <PencilLine size={15} />
          <label htmlFor="achievement">Edit experience</label>
          <button type="button" onClick={() => {setText(exampleBullet);setTemplate("modern");}}
            aria-label="Reset sample" title="Reset sample"><RotateCcw size={15} /></button>
        </div>
        <textarea id="achievement" rows={3} maxLength={180} value={text}
          onChange={e=>setText(e.target.value)} aria-describedby="sample-note" />
        <div className="sample-bottom">
          <label><select aria-label="Preview template" value={template} onChange={e=>setTemplate(e.target.value)}>
            {TEMPLATE_LIST.map(t => <option value={t.slug} key={t.slug}>{t.name}</option>)}
          </select><ChevronDown size={14}/></label>
          <span role="status">{overflow ? <ScanLine size={14}/> : <Check size={14}/>}
            {overflow ? "Over 1 page" : layout?.step ? "Auto-fit" : "1 page"}</span>
        </div>
        <span id="sample-note" className="sr-only">Sample resume. Edits reset when you leave.</span>
      </div>
      <div className="demo-pointer" aria-hidden="true">
        <svg viewBox="0 0 32 36" fill="currentColor"><path d="M2 2l28 19-13 1-7 11Z" stroke="#121310" strokeWidth="2" strokeLinejoin="round"/></svg>
        <span>Live preview</span>
      </div>
      <dialog className="resume-modal" ref={modal} aria-label="Sample resume preview">
        <div className="sample-top"><span>Sample resume</span>
          <button type="button" onClick={() => modal.current?.close()} aria-label="Close sample"><X size={19}/></button>
        </div>
        <ResumePreviewFrame templateSlug={template} bullet={bullet} />
      </dialog>
    </div>
  );
}
