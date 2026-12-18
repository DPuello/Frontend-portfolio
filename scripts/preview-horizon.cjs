const { chromium } = require("@playwright/test");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    fs.mkdirSync("portfolio-evidence", { recursive: true });
    for (const width of [1024, 390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 780 } });
      page.on("pageerror", (error) => console.error(error.message));
      page.on("console", (m) => {
        if (m.type() === "error") console.error(m.text().slice(0, 300));
      });
      await page.goto(process.env.PORTFOLIO_URL || "http://127.0.0.1:3255/es", {
        timeout: 60000,
      });
      for (const region of ["village", "experience", "about", "contact"]) {
        const scene = page.locator('[data-region="' + region + '"]');
        await scene.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        await scene.locator("canvas").waitFor({ timeout: 12000 });
        await page.waitForTimeout(350);
        await page.screenshot({
          path: "portfolio-evidence/" + region + "-" + width + ".png",
        });
        console.log(
          width,
          region,
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        );
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
