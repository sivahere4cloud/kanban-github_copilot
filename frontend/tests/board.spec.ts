import { expect, test } from "@playwright/test";

test("renders five populated board columns", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Product Launch" })).toBeVisible();
  await expect(page.getByTestId(/column-/)).toHaveCount(5);
  await expect(page.getByTestId("card-card-1")).toBeVisible();
});

test("renames a column", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Backlog" }).click();
  const input = page.getByLabel("Rename Backlog");
  await input.fill("Ideas");
  await input.press("Enter");
  await expect(page.getByRole("button", { name: "Ideas" })).toBeVisible();
});

test("adds and deletes a card", async ({ page }) => {
  await page.goto("/");
  const backlog = page.getByTestId("column-backlog");
  await backlog.getByRole("button", { name: "Add card" }).click();
  await backlog.getByLabel("Card title").fill("Prepare launch brief");
  await backlog.getByLabel("Card details").fill("Summarize the release plan.");
  await backlog.getByRole("button", { name: "Add card" }).click();
  await expect(backlog.getByText("Prepare launch brief")).toBeVisible();
  await backlog.getByRole("button", { name: "Delete Prepare launch brief" }).click();
  await expect(backlog.getByText("Prepare launch brief")).toBeHidden();
});

test("moves a card between columns", async ({ page }) => {
  await page.goto("/");
  const card = page.getByTestId("card-card-1");
  const planned = page.getByTestId("column-planned");
  const grip = card.getByRole("button", { name: "Drag Explore onboarding flow" });
  const gripBox = await grip.boundingBox();
  const plannedBox = await planned.boundingBox();
  if (!gripBox || !plannedBox) throw new Error("Drag targets were not rendered");
  await page.mouse.move(gripBox.x + gripBox.width / 2, gripBox.y + gripBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    plannedBox.x + plannedBox.width / 2,
    plannedBox.y + plannedBox.height / 2,
    { steps: 12 },
  );
  await page.mouse.up();
  await expect(planned.getByText("Explore onboarding flow")).toBeVisible();
});
