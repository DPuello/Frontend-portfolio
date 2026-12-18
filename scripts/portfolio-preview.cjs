const { chromium } = require("@playwright/test");
const fs = require("node:fs");

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  fs.mkdirSync("portfolio-evidence", { recursive: true });
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(process.env.PORTFOLIO_URL || "http://127.0.0.1:3244/es");
    await page.waitForTimeout(1200);
    for (const section of ["top", "projects", "experience", "about", "contact"]) {
      await page.locator("#" + section).scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);
      await page.screenshot({ path: `portfolio-evidence/${width}-${section}.png` });
    }
    await page.close();
  }
  await browser.close();
})();
