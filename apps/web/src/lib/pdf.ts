import { existsSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { fitResume } from "@airesume/templates";
import puppeteer, { type Browser } from "puppeteer-core";
import { renderResumeHtml, type RenderOptions } from "@airesume/templates/render";

const rendering = new Set<string>();

async function openBrowser(): Promise<Browser> {
  const browserWSEndpoint = process.env.CHROME_WS_ENDPOINT;
  if (browserWSEndpoint) return puppeteer.connect({ browserWSEndpoint, protocolTimeout: 30000 });
  const executablePath = process.env.CHROME_EXECUTABLE_PATH || [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium",
  ].find(path => existsSync(path));
  if (!executablePath) throw new Error("Set CHROME_EXECUTABLE_PATH or CHROME_WS_ENDPOINT");
  return puppeteer.launch({executablePath, headless:true, timeout:15000, protocolTimeout:30000});
}

export class ResumeOverflowError extends Error {}
export class PreviewMismatchError extends Error {}

export async function renderPdf(userId: string, document: RenderOptions, previewSignature?: string) {
  if (rendering.size >= 2 || rendering.has(userId)) return null;
  rendering.add(userId);
  let browser: Browser | undefined;
  try {
    const html = renderResumeHtml(document);
    browser = await openBrowser();
    const context = await browser.createBrowserContext();
    try {
      const page = await context.newPage();
      await page.setJavaScriptEnabled(false);
      await page.setOfflineMode(true);
      await page.emulateMediaType("print");
      await page.setContent(html, { waitUntil: "load", timeout: 15000 });
      const layout = await page.evaluate(fitResume);
      if (layout.horizontalOverflow || layout.overflowLines) {
        throw new ResumeOverflowError(layout.horizontalOverflow
          ? "A line is wider than the page. Shorten long links or dates before exporting."
          : `Shorten the resume by about ${layout.overflowLines} lines to fit one page.`);
      }
      if (previewSignature !== undefined && layout.signature !== previewSignature) {
        throw new PreviewMismatchError("Preview and print layout differ. Refresh the editor before exporting.");
      }
      const bytes = await page.pdf({
        preferCSSPageSize: true, printBackground: true, waitForFonts: true, timeout: 25000,
      });
      const pdf = await PDFDocument.load(bytes);
      if (pdf.getPageCount() !== 1) {
        throw new ResumeOverflowError("The PDF extends beyond one sheet. Shorten the resume and try again.");
      }
      return bytes;
    } finally {
      await context.close();
    }
  } finally {
    try {
      if (process.env.CHROME_WS_ENDPOINT) await browser?.disconnect();
      else await browser?.close();
    } finally {
      rendering.delete(userId);
    }
  }
}
