"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { renderResumeHtml } from "@airesume/templates/render";
import { fitResume, PAGE_SIZES, type ResumeConfig, type ResumeData } from "@airesume/templates";

/** Read-only public renderer — same engine as the editor preview. */
export function ShareView({
  data,
  config,
  templateId,
}: {
  data: ResumeData;
  config: ResumeConfig;
  templateId: string;
}) {
  const html = useMemo(
    () => renderResumeHtml({ data, config, templateSlug: templateId }),
    [data, config, templateId],
  );

  const viewport = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(0);
  const [height, setHeight] = useState(0);
  const page = PAGE_SIZES[config.pageSize];
  const width = page.w * 96;
  const scale = Math.min(1, available / width);
  const fullHeight = Math.max(page.h * 96, height);

  useEffect(() => {
    const container = viewport.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  async function fitFrame(frame: HTMLIFrameElement) {
    const doc = frame.contentDocument;
    if (!doc?.querySelector(".page")) return;
    const result = await fitResume(doc);
    if (frame.contentDocument === doc) setHeight(result.height);
  }

  return (
    <div ref={viewport} className="px-3 py-8">
      <div className="relative mx-auto overflow-clip bg-white shadow-(--shadow-lg)"
        style={{ width: width * scale, height: fullHeight * scale }}>
        <iframe
          title="Shared resume"
          srcDoc={html}
          sandbox="allow-same-origin"
          onLoad={(event) => void fitFrame(event.currentTarget)}
          className="absolute left-0 top-0 origin-top-left border-0"
          style={{ width, height: fullHeight, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
}
