import { expect, test } from "@playwright/test";

for (const locale of ["/", "/es"]) {
  for (const width of [320, 390, 768, 820, 1024, 1440, 1920]) {
    test(`${locale} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 850 });
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(locale);
      await expect(page.locator("h1")).toHaveCount(1);
      for (const id of ["projects", "experience", "about", "contact"]) {
        await expect(page.locator(`#${id}`)).toBeAttached();
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBeTruthy();
      const cv = page.locator("a[download]").first();
      await expect(cv).toBeVisible();
      expect(
        (await page.request.get((await cv.getAttribute("href")) || "")).ok(),
      ).toBeTruthy();
      expect(errors).toEqual([]);
    });
  }
}

test("drawers reverse and navigation remains usable", async ({ page }) => {
  await page.goto("/es");
  await page.locator(".world-destinations a").first().click();
  await expect(page).toHaveURL(/#projects/);
  const summary = page
    .locator("details > summary")
    .filter({ hasText: "Leer caso de estudio" })
    .first();
  await summary.click();
  await expect(summary.locator("..")).toHaveAttribute("open", "");
  await summary.click();
  await expect(summary.locator("..")).not.toHaveAttribute("open", "");
  await summary.click();
  await expect(summary.locator("..")).toHaveAttribute("open", "");
});

test("reduced motion and keyboard navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/es");
  const link = page.locator(".world-destinations a").nth(1);
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#experience/);
  const summary = page.locator("details > summary").first();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(summary.locator("..")).toHaveAttribute("open", "");
});

test("navigation survives without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.includes("webgl")) return null;
      return (original as Function).call(this, type, ...args);
    } as typeof original;
  });
  await page.goto("/es");
  const fallback = page.locator(".coast-fallback");
  await expect(fallback).toHaveCount(4);
  for (const scene of await fallback.all()) await expect(scene).toBeVisible();
  await page.locator(".world-destinations a").nth(2).click();
  await expect(page).toHaveURL(/#about/);
});

test("hero text and actions do not overlap", async ({ page }) => {
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/es");
    const title = await page.locator("h1").boundingBox();
    const actions = await page.locator(".hero-actions").boundingBox();
    const map = await page.locator(".world-map").boundingBox();
    expect(title && actions && map).toBeTruthy();
    expect(title!.y + title!.height).toBeLessThanOrEqual(actions!.y + 1);
    expect(actions!.y + actions!.height).toBeLessThanOrEqual(map!.y + 1);
  }
});

test("landscape actions and normal scrolling", async ({ page }) => {
  await page.goto("/es");
  for (const [name, target] of [
    ["experience", "career-route"],
    ["about", "toolkit"],
  ]) {
    const scene = page.locator('[data-region="' + name + '"]');
    await scene.scrollIntoViewIfNeeded();
    await expect(scene.locator("canvas")).toBeVisible();
    const trigger = scene.locator(".landmark-action");
    await trigger.click();
    await expect(page.locator("#" + target)).toHaveAttribute("open", "");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.locator("#" + target + " summary").click();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }
  for (const ride of await page.locator(".travel-action").all()) {
    await ride.click();
    await expect(ride).toHaveAttribute("aria-pressed", "true");
    await ride.click();
    await expect(ride).toHaveAttribute("aria-pressed", "false");
  }
  const light = page.locator('[data-region="contact"] .landmark-action');
  await light.click();
  await expect(light).toHaveAttribute("aria-pressed", "true");
  await light.click();
  await expect(light).toHaveAttribute("aria-pressed", "false");
});
test("rapid drawer reversals settle and release the clip", async ({ page }) => {
  await page.goto("/es");
  const drawer = page.locator("#project-archive");
  await drawer.scrollIntoViewIfNeeded();
  await drawer.evaluate(async (el) => {
    const trigger = el.querySelector("summary")!;
    for (const delay of [125, 55, 0]) {
      trigger.click();
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  });
  await expect(drawer).toHaveAttribute("open", "");
  await expect(drawer.locator(".shelf-actions")).toBeVisible();
  await expect
    .poll(() =>
      drawer
        .locator(".gesture-fold")
        .evaluate((el) => el.getAnimations().length),
    )
    .toBe(0);
  await drawer.locator("summary").click();
  await expect(drawer).not.toHaveAttribute("open", "");
});
test("mobile train responds between carriages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/es");
  const scene = page.locator('[data-region="experience"]');
  await scene.evaluate((el) =>
    el.scrollIntoView({ behavior: "instant", block: "center" }),
  );
  await expect(scene.locator("canvas")).toBeVisible();
  await scene.click({ position: { x: 90, y: 124 } });
  await expect(scene).toHaveAttribute("data-travel", "true");
});
test("voxel projects and chest activate the corresponding drawer", async ({
  page,
}) => {
  await page.goto("/es");
  for (const name of ["axxus", "obra", "sigapp", "rab2b", "cintia", "chest"]) {
    const el = page.locator('[data-piece="' + name + '"]').first();
    await el.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        el.evaluate((c) =>
          (c as HTMLCanvasElement)
            .getContext("2d")!
            .getImageData(0, 0, c.clientWidth, c.clientHeight)
            .data.some((v, i) => i % 4 === 3 && v > 0),
        ),
      )
      .toBeTruthy();
    const trigger = el.locator("..");
    await trigger.click();
    const drawer = page.locator(
      name === "chest" ? "#project-archive" : "#case-" + name,
    );
    await expect(drawer).toHaveAttribute("open", "");
    await drawer.locator("summary").click();
    await expect(drawer).not.toHaveAttribute("open", "");
  }
});
test("career route changes terrain landmarks and keeps controls usable", async ({
  page,
}) => {
  await page.goto("/es");
  await page.locator("#career-route summary").click();
  const journey = page.locator("#journey");
  await journey.scrollIntoViewIfNeeded();
  await expect(journey.locator(".landmark-viewer")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await journey.locator(".journey-stops button").nth(1).click();
  await expect(journey.locator(".journey-stops button").nth(1)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await journey.getByRole("button", { name: "Acercar" }).click();
  await journey.locator(".journey-route-toggle").click();
  await expect(journey.locator(".journey-route-toggle")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.setViewportSize({ width: 320, height: 800 });
  await journey.locator(".journey-stops button").last().click();
  await expect(journey.locator(".journey-chapter")).toContainText("Axxus");
  expect(
    await journey.evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("career valley fills the viewport and retargets without scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 900 });
  await page.goto("/es");
  await page.locator("#career-route summary").click();
  const frame = page.locator(".journey-frame");
  await expect(frame).toHaveAttribute("data-live", "true");
  await frame.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await page.waitForTimeout(500);
  const bounds = await frame.boundingBox();
  expect(Math.abs(bounds!.x)).toBeLessThan(1);
  expect(bounds!.width).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  const scroll = await page.evaluate(() => window.scrollY);
  await frame.locator(".journey-pin").first().click();
  await page.waitForTimeout(240);
  await page
    .locator(".journey-stops button")
    .last()
    .evaluate((el) => (el as HTMLElement).click());
  const pin = frame.locator(".journey-pin").last();
  await expect
    .poll(
      async () =>
        Math.abs(
          parseFloat(
            await pin.evaluate((el) => el.style.getPropertyValue("--pin-x")),
          ) - 50,
        ),
      { timeout: 9000 },
    )
    .toBeLessThan(1);
  expect(
    Math.abs((await page.evaluate(() => window.scrollY)) - scroll),
  ).toBeLessThan(3);
  await frame.locator(".valley-reset").click();
  await expect(frame.locator(".journey-pin:visible")).toHaveCount(3);
});
