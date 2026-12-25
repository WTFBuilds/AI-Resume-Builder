"use client";

import { Download, Loader2, Minus, Plus, Scan } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { fitResume, PAGE_SIZES, type PageFit } from "@airesume/templates";
import { renderResumeHtml } from "@airesume/templates/render";
import { toast } from "sonner";
import { Button } from "@airesume/ui";
import type { EditorStoreApi } from "./store";
import { useEditor } from "./store";

export function PreviewPane({ store }: { store: EditorStoreApi }) {
  const data = useEditor(store, (s) => s.data);
  const config = useEditor(store, (s) => s.config);
  const templateId = useEditor(store, (s) => s.templateId);
  const resumeId = useEditor(store, (s) => s.resumeId);

  const [zoomSteps, setZoomSteps] = useState(0);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [measured, setMeasured] = useState<{ html: string; layout: PageFit } | null>(null);
  const [fitError, setFitError] = useState(false);
  const [html, setHtml] = useState("");
  const [downloading, setDownloading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const htmlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setViewport({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // debounced render — the preview IS the export renderer
  const targetHtml = useMemo(
    () => renderResumeHtml({ data, config, templateSlug: templateId }),
    [data, config, templateId],
  );

  useEffect(() => {
    if (htmlTimer.current) clearTimeout(htmlTimer.current);
    htmlTimer.current = setTimeout(() => setHtml(targetHtml), 250);
    return () => {
      if (htmlTimer.current) clearTimeout(htmlTimer.current);
    };
  }, [targetHtml]);

  const page = PAGE_SIZES[config.pageSize];
  const pageWidth = page.w * 96;
  const pageHeight = page.h * 96;

  const layout = measured?.html === targetHtml ? measured.layout : null;
  const overflow = !!layout && (layout.overflowLines > 0 || layout.horizontalOverflow);
  const paperHeight = Math.max(pageHeight, measured?.layout.height ?? 0);
  const fit = Math.min(viewport.width / pageWidth, viewport.height / paperHeight);
  const scale = fit * (1 + zoomSteps / 10);

  async function measurePaper(frame: HTMLIFrameElement) {
    const doc = frame.contentDocument;
    if (!doc?.querySelector(".page")) return;
    try {
      const result = await fitResume(doc);
      if (frame.contentDocument !== doc || !frame.isConnected) return;
      setMeasured({ html, layout: result });
      setFitError(false);
    } catch {
      if (frame.contentDocument === doc && frame.isConnected) setFitError(true);
    }
  }

  async function downloadPdf() {
    if (downloading || !layout || overflow || fitError) return;
    setDownloading(true);
    try {
      await store.getState().flush();
      const { saveState, updatedAt } = store.getState();
      if (saveState !== "saved") {
        toast.error("Resolve unsaved changes before downloading.");
        return;
      }
      const current = store.getState();
      if (current.data !== data || current.config !== config || current.templateId !== templateId) {
        toast.error("Preview is updating. Try downloading once it settles.");
        return;
      }
      const res = await fetch(`/api/resumes/${resumeId}/pdf?revision=${encodeURIComponent(updatedAt)}&fit=${layout.signature}`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        toast.error(body?.error ?? "Could not render PDF. Try again.");
        return;
      }
      if (res.headers.get("content-type") !== "application/pdf") throw new Error("Unexpected response");
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `airesume-${resumeId}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      toast.error("Download failed. Check your connection and try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="print-desk @container flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden border-l border-[var(--line)] bg-[var(--surface-2)]">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface)] px-3 py-2">
        <span className="hidden @[440px]:inline text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
          {layout?.step && !overflow ? "Auto-fit · 1 page" : "Live preview"}
        </span>
        <div className="flex flex-1 items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom out"
            disabled={zoomSteps <= -5}
            onClick={() => setZoomSteps((steps) => steps - 1)}
          >
            <Minus />
          </Button>
          <span className="w-12 text-center text-xs tabular-nums text-[var(--ink-2)]">
            {Math.round(scale * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom in"
            disabled={zoomSteps >= 10}
            onClick={() => setZoomSteps((steps) => steps + 1)}
          >
            <Plus />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Fit entire page"
            title="Fit entire page"
            onClick={() => setZoomSteps(0)}
          >
            <Scan />
          </Button>
          <Button size="sm" onClick={downloadPdf} disabled={downloading || !layout || overflow || fitError} className="ml-auto @[440px]:ml-2">
            {downloading ? <Loader2 className="animate-spin" /> : <Download />}
            <span className="hidden @[340px]:inline">{downloading ? "Rendering…" : "Download PDF"}</span>
            <span className="@[340px]:hidden">PDF</span>
          </Button>
        </div>
      </div>
      {fitError || (layout && overflow) ? (
        <p role="alert" className="shrink-0 border-b border-[var(--line)] bg-[var(--warning-soft)] px-3 py-2 text-xs text-[var(--warning)]">
          {fitError ? "Unable to measure the page. Reload before downloading."
            : layout?.horizontalOverflow ? "Text is wider than the page. Shorten long links or dates to export."
            : `About ${layout?.overflowLines} ${layout?.overflowLines === 1 ? "line" : "lines"} over one page. Trim content until it fits above the red line.`}
        </p>
      ) : null}
      <div className="desk-pad min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
        <div
          ref={wrapRef}
          className={zoomSteps > 0 ? "h-full overflow-auto overscroll-contain" : "h-full overflow-clip"}
        >
          <div className="flex min-h-full w-fit min-w-full">
            {html && scale > 0 ? (
              <div
                className="workspace-paper relative m-auto shrink-0 overflow-clip bg-white shadow-(--shadow-lg)"
                style={{ width: pageWidth * scale, height: paperHeight * scale }}
              >
                <iframe
                  title="Resume preview"
                  srcDoc={html}
                  sandbox="allow-same-origin"
                  tabIndex={-1}
                  onLoad={(event) => void measurePaper(event.currentTarget)}
                  className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
                  style={{ width: pageWidth, height: paperHeight, transform: `scale(${scale})` }}
                />
                {layout && layout.overflowLines > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 border-t-2 border-dashed border-red-500 bg-red-500/10"
                    style={{ top: layout.boundary * scale }}
                  />
                )}
              </div>
            ) : (
              <Loader2 className="m-auto size-5 animate-spin text-[var(--muted)]" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
