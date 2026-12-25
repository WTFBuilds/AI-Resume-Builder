export interface PageFit {
  step: number;
  signature: string;
  overflowLines: number;
  horizontalOverflow: boolean;
  height: number;
  boundary: number;
}

// Puppeteer serializes this function into the print document. Keep it self-contained
// so the sandboxed preview and the print worker measure exactly the same styles.
export async function fitResume(doc: Document = document): Promise<PageFit> {
  const paper = doc.querySelector<HTMLElement>(".page");
  if (!paper || !doc.defaultView) throw new Error("Missing resume sheet");
  const view = doc.defaultView;
  doc.documentElement.style.overflow = "hidden";
  // Trigger layout before waiting so embedded faces used by this template load.
  paper.getBoundingClientRect();
  await doc.fonts.ready;

  const boundary = parseFloat(view.getComputedStyle(paper).minHeight);
  if (!Number.isFinite(boundary)) throw new Error("Missing sheet height");
  // Tighten whitespace first. Each step caps the original style, so compact
  // documents never grow and the body font stays at or above 9.5pt.
  const steps = [
    [1, 1],
    [0.9, 1],
    [0.8, 1],
    [0.7, 0.75],
    [0.6, 0.5],
    [0.6, 0.5, 0.55],
    [0.6, 0.5, 0.5],
    [0.6, 0.5, 0.45, 1.35],
    [0.6, 0.5, 0.45, 1.3],
    [0.6, 0.5, 0.45, 1.3, 10],
    [0.6, 0.5, 0.45, 1.3, 9.75],
    [0.6, 0.5, 0.45, 1.3, 9.5],
  ] as const;
  for (const [step, settings] of steps.entries()) {
    const [spacing, bullets, margin, leading, font] = settings;
    const style = doc.body.style;
    style.setProperty("--spacing", String(spacing));
    style.setProperty("--bullet-spacing", String(bullets));
    style.setProperty("--fit-pad", margin ? margin + "in" : "");
    style.setProperty("--fit-leading", leading ? String(leading) : "");
    style.setProperty("--fit-font", font ? font + "pt" : "");
    const height = paper.getBoundingClientRect().height;
    const horizontalOverflow = paper.scrollWidth > paper.clientWidth;
    const excess = Math.max(0, height - boundary);
    if ((!horizontalOverflow && excess <= 0.01) || step === steps.length - 1) {
      const line = parseFloat(view.getComputedStyle(doc.body).lineHeight);
      // Compare the position and wrapping of each text fragment at export.
      // Only a geometry checksum is sent with the request, never resume text.
      let hash = 2166136261;
      const nodes = doc.createTreeWalker(paper, 4 /* SHOW_TEXT */);
      const range = doc.createRange();
      while (nodes.nextNode()) {
        range.selectNodeContents(nodes.currentNode);
        for (const rect of range.getClientRects()) {
          for (const value of [rect.x, rect.y, rect.width, rect.height]) {
            hash = Math.imul(hash ^ Math.round(value), 16777619);
          }
        }
      }
      return {
        step, height, boundary, horizontalOverflow,
        signature: step + "-" + (hash >>> 0).toString(16),
        overflowLines: excess > 0.01 ? Math.ceil(excess / line) : 0,
      };
    }
  }
  throw new Error("No page layout available");
}
