const { chromium } = require("@playwright/test");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(process.env.PORTFOLIO_URL || "http://127.0.0.1:3255/es");
    await page.locator(".world-map canvas").waitFor({ timeout: 30000 });
    await page.locator(".world-map").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await page.locator(".world-map").screenshot({ path: `portfolio-evidence/horizon-${width}.png` });
    await page.close();
  }
  await browser.close();
})();
