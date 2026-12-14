import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("keyboard navigation and automated accessibility checks", async ({
  page,
}) => {
  for (const url of ["/", "/demo", "/work/true-tourney", "/architecture"]) {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to content" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        result.violations.map((v) => [url, v.id, v.nodes.map((n) => n.target)]),
      )
      .toEqual([]);
  }
});
