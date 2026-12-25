import * as React from "react";

import { renderToStaticMarkup } from "react-dom/server.browser";
import type { ResumeConfig, ResumeData } from "./schema";
import { TEMPLATES } from "./registry";

export interface RenderOptions {
  data: ResumeData;
  config: ResumeConfig;
  templateSlug: string;
}

/** Preview and Chromium export consume the same self-contained HTML. */
export function renderResumeHtml({ data, config, templateSlug }: RenderOptions): string {
  const tpl = TEMPLATES[templateSlug] ?? TEMPLATES.classic;
  const html = renderToStaticMarkup(<tpl.Document data={data} config={config} />);
  return `<!doctype html>${html}`;
}
