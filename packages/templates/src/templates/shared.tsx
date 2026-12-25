import * as React from "react";

import { embeddedFontCss, SANS_STACK, SERIF_STACK } from "../fontfaces";
import type { ReactNode } from "react";
import type { ResumeConfig } from "../schema";

export const PAGE_SIZES = {
  letter: { w: 8.5, h: 11, css: "Letter" },
  a4: { w: 210 / 25.4, h: 297 / 25.4, css: "A4" },
} as const;

export const FONT_STACKS = {
  sans: SANS_STACK,
  serif: SERIF_STACK,
} as const;

export function resolveFont(config: ResumeConfig, templateDefault: "sans" | "serif"): string {
  return FONT_STACKS[config.font === "template" ? templateDefault : config.font];
}

/** @font-face rules for the embedded print fonts — prepend to template CSS. */
export function fontFaceCss(): string {
  return embeddedFontCss();
}

export interface DensityMetrics {
  fs: string;
  lh: number;
  pad: string;
  gap: string;
}

export function densityMetrics(density: ResumeConfig["density"]): DensityMetrics {
  switch (density) {
    case "compact":
      return { fs: "9.5pt", lh: 1.32, pad: "0.5in", gap: "0.55rem" };
    case "relaxed":
      return { fs: "10.5pt", lh: 1.5, pad: "0.75in", gap: "1.05rem" };
    default:
      return { fs: "10pt", lh: 1.4, pad: "0.62in", gap: "0.85rem" };
  }
}

export interface DocOptions {
  title: string;
  css: string;
  children: ReactNode;
}

/** Wraps template content in the full print document (html/head/body). */
export function Doc({ title, css, children }: DocOptions) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>{title}</title>
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>
        <div className="page">{children}</div>
      </body>
    </html>
  );
}

/** Base reset + page geometry + embedded fonts, shared by every template. */
export function baseCss(opts: {
  page: (typeof PAGE_SIZES)[keyof typeof PAGE_SIZES];
  font: string;
  metrics: DensityMetrics;
  accent: string;
}): string {
  const { page, font, metrics } = opts;
  return `
${fontFaceCss()}
* { box-sizing: border-box; margin: 0; padding: 0; }
@page { size: ${page.css}; margin: 0; }
html, body { background: #fff; }
body {
  font-family: ${font};
  --base-font: ${metrics.fs};
  --base-leading: ${metrics.lh};
  --base-pad: ${metrics.pad};
  --pad: min(var(--base-pad), var(--fit-pad, var(--base-pad)));
  --spacing: 1;
  font-size: min(var(--base-font), var(--fit-font, var(--base-font)));
  line-height: min(var(--base-leading), var(--fit-leading, var(--base-leading)));
  overflow-wrap: anywhere;
  color: #1a1a1a;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.page {
  width: ${page.w}in;
  /* Leave room for Chromium's fractional print rounding. The sheet stays full size. */
  min-height: calc(${page.h}in - 2px);
  padding: var(--pad);
  background: #fff;
}
.page .section:last-child, .side .block:last-child { margin-bottom: 0; }
.page .row > *, .page .main, .page .side { min-width: 0; }
.page .entry .right { white-space: normal; flex-shrink: 0; max-width: 45%; text-align: right; }
ul { list-style: disc; }
li { margin-top: calc(0.22em * var(--bullet-spacing, 1)); }
`;
}
