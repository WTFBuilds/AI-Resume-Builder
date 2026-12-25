"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { fitResume, PAGE_SIZES, SAMPLE_CONFIG, SAMPLE_DATA, type PageFit } from "@airesume/templates";
import { renderResumeHtml } from "@airesume/templates/render";

export const exampleBullet = "Cut dashboard load time by 42% for 18,000 weekly users.";

function sample(bullet: string) {
  const data = structuredClone(SAMPLE_DATA);
  Object.assign(data.basics, {
    name: "Alex Morgan", label: "Software Engineer", email: "alex@example.com",
    phone: "+1 (415) 555-0132", location: "San Francisco, CA", url: "https://alex.example.com",
    profiles: [],
  });
  data.experience[0].bullets[0] = bullet;
  return data;
}

export function ResumePreviewFrame({
  templateSlug = "classic", scale = "fit", maxWidth, className, bullet = exampleBullet, onFit, highlight = false,
}: {
  templateSlug?: string;
  scale?: "fit" | number;
  chrome?: boolean;
  maxWidth?: number;
  className?: string;
  bullet?: string;
  onFit?: (layout: PageFit) => void;
  highlight?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const page = PAGE_SIZES[SAMPLE_CONFIG.pageSize];
  const w = page.w * 96;
  const h = page.h * 96;
  const [height, setHeight] = useState(h);
  const factor = scale === "fit" ? width / w : scale;
  const html = useMemo(() => visible ? renderResumeHtml({
    data: sample(bullet), config: { ...SAMPLE_CONFIG }, templateSlug,
  }) : "", [visible, templateSlug, bullet]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    const lazy = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        lazy.disconnect();
      }
    }, { rootMargin: "250px" });
    lazy.observe(el);
    return () => { observer.disconnect(); lazy.disconnect(); };
  }, []);

  async function measure(frame: HTMLIFrameElement) {
    const doc = frame.contentDocument;
    if (!doc?.querySelector(".page")) return;
    const layout = await fitResume(doc);
    if (!frame.isConnected || frame.contentDocument !== doc) return;
    if (highlight) {
      const row = Array.from(doc.querySelectorAll("li")).find(el => el.textContent === bullet);
      if (row) row.style.background = "#e2fab0";
    }
    setHeight(Math.max(h, layout.height));
    setReady(true);
    onFit?.(layout);
  }

  return (
    <div ref={wrap} className={`sample-frame ${className ?? ""}`}
      style={{ maxWidth: maxWidth ?? w, width: scale === "fit" ? "100%" : w * scale, aspectRatio: w / height }}>
      {!ready && <div className="sample-fallback"><b>Alex Morgan</b><p>Software Engineer</p>
        <div />Experience<div />Projects<div />Skills<div /></div>}
      {html && factor > 0 && <iframe
        title={`${templateSlug} sample resume`}
        srcDoc={html}
        sandbox="allow-same-origin"
        tabIndex={-1}
        onLoad={e => void measure(e.currentTarget)}
        className="pointer-events-none absolute left-0 top-0 block origin-top-left border-0"
        style={{ width: w, height, transform: `scale(${factor})` }}
      />}
    </div>
  );
}
