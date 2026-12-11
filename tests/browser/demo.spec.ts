import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function checkAccessibility(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/site/");
  await expect(page.getByRole("heading", { name: "Kinshu", level: 1 })).toBeVisible();
  await expect(page.locator("chizu-map svg.chizu")).toBeVisible();
});

test("Cash rounds Canadian cents to the nearest nickel", async ({ page }) => {
  await page.getByLabel("Currency").selectOption("CAD");
  await page.getByLabel("Amount").fill("185.07");
  await expect(page.getByRole("heading", { name: "Canada", level: 2 })).toBeVisible();
  const result = page.getByText("$185.07 exact. Cash amount 185.05.", { exact: false });
  await expect(result).toBeVisible();
  const mapBox = await page.locator("chizu-map svg.chizu").boundingBox();
  const resultBox = await result.boundingBox();
  if (!mapBox || !resultBox) throw new Error("The map and cash result need to be visible.");
  expect(resultBox.y).toBeGreaterThanOrEqual(mapBox.y + mapBox.height);
  await expect(page.locator("hata-flag img")).toBeVisible();
  await checkAccessibility(page);
  await expect(page).toHaveScreenshot("cash.png");

  await page.getByLabel("Currency").selectOption("BHD");
  await expect(page.getByText("No cash file yet.", { exact: false })).toBeVisible();
});

test("Bitcoin shows the checked law for El Salvador", async ({ page }) => {
  await page.getByRole("button", { name: "Bitcoin" }).click();
  await expect(page.getByRole("heading", { name: "El Salvador", level: 2 })).toBeVisible();
  await expect(page.getByText("Permitted", { exact: true })).toBeVisible();
  await expect(page.getByText(/makes private acceptance voluntary/)).toBeVisible();
  await expect(page.locator("hata-flag img")).toBeVisible();
  await checkAccessibility(page);
  await expect(page).toHaveScreenshot("bitcoin.png");
});

test("History updates when the year changes", async ({ page }) => {
  await page.getByRole("button", { name: "History" }).click();
  await expect(page.getByRole("heading", { name: "Canada", level: 2 })).toBeVisible();
  const note = page.getByText("1 dollar note", { exact: true });
  const issuing = page.getByRole("heading", { name: "Still being made" });
  await expect(issuing.locator("+ ul").filter({ has: note })).toBeVisible();
  await expect(page.locator("hata-flag img")).toBeVisible();
  await checkAccessibility(page);
  await expect(page).toHaveScreenshot("history.png", { fullPage: true });

  await page.getByLabel("Year").fill("2021");
  const honoured = page.getByRole("heading", { name: "No longer legal tender, still honoured" });
  await expect(honoured.locator("+ ul").filter({ has: note })).toBeVisible();
});

test("Quiz grades one answer and offers another question", async ({ page }) => {
  await page.getByRole("button", { name: "Quiz" }).click();
  await expect(page.getByText("Which currency is legal tender here?")).toBeVisible();
  const heading = page.getByRole("heading", { level: 2 });
  const firstPlace = await heading.textContent();
  expect(firstPlace).toBeTruthy();
  const choices = page.locator(".choices").getByRole("button");
  await expect(choices).toHaveCount(4);
  await checkAccessibility(page);

  await choices.first().press("Enter");
  await expect(page.getByText(/^[01] of 1$/).first()).toBeVisible();
  await expect(page.locator(".choices button:disabled")).toHaveCount(4);
  await expect(page.locator('.choices button[data-mark="right"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(heading).not.toHaveText(firstPlace ?? "");
  await expect(choices.first()).toBeEnabled();
});
