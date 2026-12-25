import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import puppeteer from "puppeteer-core";
import { fitResume, SAMPLE_CONFIG, SAMPLE_DATA, TEMPLATES } from "@airesume/templates";
import { renderResumeHtml } from "@airesume/templates/render";
import { renderPdf, ResumeOverflowError, PreviewMismatchError } from "../src/lib/pdf";

const executablePath = process.env.CHROME_EXECUTABLE_PATH || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
].find(path => existsSync(path));

test("preview and PDF fit every template on Letter and A4", {
  skip: !executablePath && "Set CHROME_EXECUTABLE_PATH to run the print checks",
  timeout: 120000,
}, async () => {
  const browser = await puppeteer.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage();
    for (const templateSlug of Object.keys(TEMPLATES)) {
      for (const pageSize of ["letter", "a4"] as const) {
        const doc = { data: SAMPLE_DATA, templateSlug, config: { ...SAMPLE_CONFIG, pageSize } };
        await page.setContent(renderResumeHtml(doc));
        const screen = await page.evaluate(fitResume);
        assert.equal(screen.overflowLines, 0, templateSlug + " " + pageSize);
        assert.equal(screen.horizontalOverflow, false);
        const bytes = await renderPdf("layout-test", doc, screen.signature);
        assert.ok(bytes);
        const pdf = await PDFDocument.load(bytes);
        assert.equal(pdf.getPageCount(), 1);
        const { width, height } = pdf.getPage(0).getSize();
        const [w, h] = pageSize === "letter" ? [612, 792] : [595.28, 841.89];
        assert.ok(Math.abs(width - w) < 1 && Math.abs(height - h) < 1);
      }
    }

    const doc = { data: structuredClone(SAMPLE_DATA), config: SAMPLE_CONFIG, templateSlug: "classic" };
    // Construct a small spill relative to actual font metrics on this machine.
    for (let lines = 0; lines < 60; lines++) {
      await page.setContent(renderResumeHtml(doc));
      await page.evaluate(async () => { await document.fonts.ready; });
      const excess = await page.evaluate(() => {
        const sheet = document.querySelector(".page")!;
        return sheet.getBoundingClientRect().height - parseFloat(getComputedStyle(sheet).minHeight);
      });
      if (excess > 0) break;
      doc.data.summary += "\nAdditional line";
    }
    const fitted = await page.evaluate(fitResume);
    assert.ok(fitted.step > 0);
    assert.equal(fitted.overflowLines, 0);
    assert.equal(await page.evaluate(() => document.querySelector(".page")?.textContent?.includes("Tools")), true);
    assert.ok(await renderPdf("layout-test", doc, fitted.signature));
    await assert.rejects(renderPdf("layout-test", doc, "0-deadbeef"), PreviewMismatchError);

    doc.data.summary = "Long resume content\n".repeat(120) + "END OF RESUME";
    await page.setContent(renderResumeHtml(doc));
    const over = await page.evaluate(fitResume);
    assert.ok(over.overflowLines > 0 && over.height > over.boundary);
    assert.ok(await page.evaluate(() => document.body.innerText.includes("END OF RESUME")));
    await assert.rejects(renderPdf("layout-test", doc), ResumeOverflowError);
  } finally {
    await browser.close();
  }
});
