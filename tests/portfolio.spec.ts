import { test, expect } from "@playwright/test";
import exported from "../content/projects.json" with { type: "json" };
const data = exported.projects;

test("public snapshot identifies its CMS version and keeps the local editor private", async ({
  page,
}) => {
  test.skip(
    /^http:\/\/(localhost|127\.0\.0\.1):508[79]\/?$/.test(
      process.env.BASE_URL ?? "",
    ),
    "The local dev galleries intentionally use a live source.",
  );
  await page.goto("/");
  await expect(page.getByRole("main")).toContainText(
    `exported from Optimizely CMS ${exported.cmsVersion}`,
  );
  for (const path of ["/architecture", "/demo"]) {
    await page.goto(path);
    await expect(
      page.getByText(`CMS ${exported.cmsVersion} export`, { exact: true }),
    ).toBeVisible();
    await expect(
      page.locator('a[href*="localhost"], a[href*="127.0.0.1"]'),
    ).toHaveCount(0);
    if (path === "/architecture" && exported.cmsVersion === 13) {
      await expect(
        page.getByRole("link", { name: "View CMS 13 source" }),
      ).toHaveAttribute(
        "href",
        "https://github.com/joshuawinningham/optimizely-cms-13",
      );
    }
  }
});

test("gallery, list and case study pages", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Read case study/ })).toHaveCount(
    data.length,
  );
  await page.evaluate(() => document.fonts.ready);
  if (process.env.CAPTURE)
    await page.screenshot({
      path: info.outputPath("home.png"),
      fullPage: true,
    });
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.getByRole("button", { name: "List view" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page
    .getByRole("link", { name: /Read case study/ })
    .first()
    .click();
  for (const [index, p] of data.entries()) {
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      p.title,
    );
    await expect(page.getByText(p.summary, { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Visit project" }),
    ).toHaveAttribute("href", p.projectUrl);
    if (p.image)
      await expect
        .poll(() =>
          page
            .getByRole("img")
            .evaluate((img: HTMLImageElement) => img.naturalWidth),
        )
        .toBeGreaterThan(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (index < data.length - 1)
      await page.getByRole("link", { name: /Next project/ }).click();
  }
  expect(errors).toEqual([]);
});
test("editing a draft only changes the local simulation", async ({
  page,
}, info) => {
  await page.goto("/demo");
  const field = page.getByLabel("Summary", { exact: true });
  const publish = page.getByRole("button", { name: "Simulate publish" });
  await expect(publish).toBeDisabled();
  await field.fill("   ");
  await expect(publish).toBeDisabled();
  await field.fill("A new description for the example.");
  await expect(page.getByRole("article")).toContainText("A new description");
  await page.getByRole("button", { name: "Published", exact: true }).click();
  await expect(page.getByRole("article")).toContainText(data[0].summary);
  await publish.click();
  await expect(page.getByRole("status")).toContainText(
    "The gallery and CMS are unchanged.",
  );
  await expect(page.getByRole("article")).toContainText("A new description");
  await page.getByRole("button", { name: "GraphQL" }).click();
  await expect(page.locator("pre")).toContainText(data[0].summary);
  await page.getByRole("combobox").selectOption("1");
  await expect(field).toHaveValue(data[1].summary);
  await page.getByRole("combobox").selectOption("0");
  await expect(field).toHaveValue("A new description for the example.");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(field).toHaveValue(data[0].summary);
  if (process.env.CAPTURE)
    await page.screenshot({
      path: info.outputPath("demo.png"),
      fullPage: true,
    });
  await field.fill("Another practice edit");
  await publish.click();
  await page.reload();
  await expect(field).toHaveValue(data[0].summary);
});
test("navigation, query and narrow screens", async ({ page }) => {
  for (const path of ["/", "/architecture", "/demo"]) {
    await page.goto(path);
    if (path === "/architecture")
      await expect(page.locator("pre")).toContainText("query Portfolio");
    for (const width of [320, 390, 768, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  }
  const missing = await page.goto("/work/missing-record");
  expect(missing?.status()).toBe(404);
});
