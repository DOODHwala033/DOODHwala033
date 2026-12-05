// Print a local HTML file to PDF (A4) with the pre-installed Playwright Chromium.
// Usage: node scripts/html2pdf.cjs <in.html> <out.pdf>
const { chromium } = require("playwright");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const [, , inp, out] = process.argv;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.resolve(inp)).href, { waitUntil: "load" });
  await page.pdf({ path: out, format: "A4", printBackground: true, margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" } });
  await browser.close();
  console.log("pdf", out);
})();
