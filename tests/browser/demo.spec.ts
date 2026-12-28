import process from "node:process";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function checkAccessibility(page: Page) {
  await page.evaluate("Promise.all(document.getAnimations().map((animation) => animation.finished.then(() => undefined)))");
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations).toEqual([]);
}

const errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Kinshu", level: 1 })).toBeVisible();
  await expect(page.locator("#map svg.chizu")).toBeVisible();
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test("Cash rounds Canadian cents to the nearest nickel", async ({ page }) => {
  await page.getByLabel("All currencies").selectOption("CAD");
  await page.locator("#amount").fill("185.07");
  await expect(page.getByRole("heading", { name: "Canada", level: 2 })).toBeVisible();
  await expect(page.locator("#result")).toHaveText("CA$185.07 is paid in cash as CA$185.05.");
  await expect(page.locator("#money li")).toHaveCount(6);
  await expect(page.locator("#flag img")).toBeVisible();
  await checkAccessibility(page);

  await page.getByLabel("All currencies").selectOption("BHD");
  await expect(page.getByText("No cash file yet.", { exact: false })).toBeVisible();
});

test("Choosing a currency moves nothing above the record", async ({ page }) => {
  const map = page.locator("#map");
  const before = await map.boundingBox();
  await page.locator("#common").getByRole("button", { name: "EUR" }).click();
  await expect(page.getByRole("heading", { name: "Euro", level: 2 })).toBeVisible();
  expect((await map.boundingBox())?.y).toBe(before?.y);
});

test("On a phone the chosen currency and its money stand on the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#common").getByRole("button", { name: "JPY" })).toBeInViewport();
  await expect(page.locator("#money li").first()).toBeInViewport();
  const map = page.locator("#map");
  const before = await map.boundingBox();
  await page.locator("#amount").fill("18886");
  await expect(page.locator("#money li")).toHaveCount(9);
  expect((await map.boundingBox())?.y).toBe(before?.y);
});

test("Bitcoin shows the checked law for El Salvador", async ({ page }) => {
  await page.getByRole("tab", { name: "How it works" }).click();
  await expect(page.getByRole("heading", { name: "El Salvador", level: 2 })).toBeVisible();
  await expect(page.getByText("Permitted", { exact: true })).toBeVisible();
  await expect(page.getByText(/makes private acceptance voluntary/)).toBeVisible();
  await checkAccessibility(page);
});

test("History updates when the year changes", async ({ page }) => {
  await page.getByRole("tab", { name: "Browse" }).click();
  await expect(page.getByRole("heading", { name: "Canada", level: 2 })).toBeVisible();
  const note = page.getByText("CA$1 note", { exact: true });
  const issuing = page.getByRole("heading", { name: "Still being made" });
  await expect(issuing.locator("+ ul").filter({ has: note })).toBeVisible();
  await checkAccessibility(page);

  await page.getByLabel("Year").fill("2021");
  const honoured = page.getByRole("heading", { name: "No longer legal tender, still honoured" });
  await expect(honoured.locator("+ ul").filter({ has: note })).toHaveCount(1);
  await page.locator("#country").selectOption("FR");
  await page.getByRole("button", { name: "Changes" }).click();
  await expect(page.locator("#history")).toContainText("6.55957");
});

test("old addresses still open the right view", async ({ page }) => {
  for (const [hash, panel] of [["history", "browse"], ["law", "works"], ["quiz", "quiz"], ["cash", "lookup"]]) {
    await page.goto(`/#${hash}`);
    await expect(page.locator(`#${panel} #view`)).toBeVisible();
  }
});

test("Quiz grades one answer and offers another question", async ({ page }) => {
  await page.getByRole("tab", { name: "Quiz" }).click();
  await expect(page.getByText("Which currency is legal tender here?")).toBeVisible();
  const heading = page.getByRole("heading", { level: 2 }).first();
  const firstPlace = await heading.textContent();
  expect(firstPlace).toBeTruthy();
  const choices = page.locator("#choices").getByRole("button");
  await expect(choices).toHaveCount(4);
  await checkAccessibility(page);

  await choices.first().press("Enter");
  await expect(page.locator("#result")).toHaveText(/^[01] of 1$/);
  await expect(page.locator("#choices button:disabled")).toHaveCount(4);
  await expect(page.locator('#choices button[data-mark="right"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(heading).not.toHaveText(firstPlace ?? "");
  await expect(choices.first()).toBeEnabled();
});

test("The page reads in Japanese, with names from the package", async ({ page }) => {
  await page.goto("/?lang=ja");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.locator("#record-title")).toHaveText("日本");
  await expect(page.locator("#deck")).toContainText("円");
  await expect(page.locator("#money li").first()).toContainText("紙幣");
  await expect(page.locator("footer.fam-foot")).toContainText("国名");
  await checkAccessibility(page);
});

test("Put it in your page: the choices reach the code, the picture and the embed page", async ({ page }) => {
  await page.locator("#tab-use").click();
  const panel = page.getByTestId("embed-panel");
  await panel.scrollIntoViewIfNeeded();
  const code = panel.locator('[part="code"]');
  await expect(code).toContainText('cashBreakdown(12345, "JPY")');
  await panel.getByRole("button", { name: "CAD Canadian Dollar" }).click();
  await panel.locator("#embed-amount").fill("185.07");
  await expect(code).toContainText('cashBreakdown(185.07, "CAD")');
  await panel.getByRole("tab", { name: "Node" }).click();
  await expect(code).toContainText("console.log");
  await panel.getByRole("tab", { name: "iframe" }).click();
  await expect(code).toContainText("embed.html?view=cash&amp;currency=CAD&amp;amount=185.07");
  await expect(panel.frameLocator("iframe").locator("#money li")).toHaveCount(6);
  await panel.locator("#embed-view").getByRole("button", { name: "Map" }).click();
  await expect(panel.frameLocator("iframe").locator("#map svg.chizu")).toBeVisible();
  await checkAccessibility(page);
});

test("The embed page checks what its address says", async ({ page }) => {
  await page.goto("/embed.html?view=cash&currency=%3Cscript%3E&amount=1e99&lang=ja");
  await expect(page.locator("h1")).toHaveText(/^JPY /);
  await expect(page.locator("#result")).toContainText("¥12,345");
  await expect(page.locator("kazoku-page-credits")).toContainText("Kinshu");
  await checkAccessibility(page);
  await page.goto("/embed.html?view=map&currency=CHF&theme=dark");
  await expect(page.locator("#result")).toContainText("Legal tender in");
  await expect(page.locator("#map svg.chizu")).toBeVisible();
  await checkAccessibility(page);
});

// The pictures are taken on Linux, as the CI runs them.
test("The Cash view looks as it did", async ({ page }) => {
  test.skip(process.platform !== "linux", "The pictures are Linux ones.");
  await expect(page.locator("#flag img")).toBeVisible();
  await expect(page).toHaveScreenshot("cash.png");
});

test("The embed page looks as it did", async ({ page }) => {
  test.skip(process.platform !== "linux", "The pictures are Linux ones.");
  await page.setViewportSize({ width: 480, height: 420 });
  await page.goto("/embed.html?view=cash&currency=CAD&amount=185.07");
  await expect(page.locator("#money li")).toHaveCount(6);
  await expect(page).toHaveScreenshot("embed.png");
});
