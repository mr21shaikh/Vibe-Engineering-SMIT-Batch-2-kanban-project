import { expect, test } from "@playwright/test";

test.describe("Cadence Kanban Board", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("loads with five columns and dummy cards containing title, details, and assignee", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { name: "Cadence" })).toBeVisible();

    const columnIds = [
      "col-backlog",
      "col-todo",
      "col-in-progress",
      "col-review",
      "col-done",
    ];
    for (const id of columnIds) {
      await expect(page.getByTestId(`column-${id}`)).toBeVisible();
    }

    await expect(page.getByTestId("total-cards")).toHaveText("9 cards");
    await expect(page.getByText("Audit API rate-limit headers")).toBeVisible();
    await expect(
      page.getByText(
        "Verify Retry-After and X-RateLimit-Remaining across public endpoints."
      )
    ).toBeVisible();
    await expect(page.getByText("Maya Lin").first()).toBeVisible();
  });

  test("renames a column inline with Enter and cancels with Escape", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Rename column Backlog" }).click();
    const input = page.getByLabel("Edit title for Backlog");
    await input.fill("Ideas");
    await input.press("Enter");

    await expect(
      page.getByRole("button", { name: "Rename column Ideas" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Rename column Ideas" }).click();
    const cancelInput = page.getByLabel("Edit title for Ideas");
    await cancelInput.fill("Should Not Save");
    await cancelInput.press("Escape");

    await expect(
      page.getByRole("button", { name: "Rename column Ideas" })
    ).toBeVisible();
  });

  test("adds, cancels, and deletes cards", async ({ page }) => {
    await page.getByRole("button", { name: "Add card to To Do" }).click();
    await page.getByLabel("Card title").fill("Temporary draft");
    await page.getByRole("button", { name: "Cancel adding card" }).click();
    await expect(page.getByText("Temporary draft")).toHaveCount(0);

    const todoCol = page.getByTestId("column-col-todo");
    await page.getByRole("button", { name: "Add card to To Do" }).click();
    await page.getByLabel("Card title").fill("Write release notes");
    await page
      .getByLabel("Card details")
      .fill("Summarize Q4 performance improvements.");
    await page.getByLabel("Responsible person").fill("Nora Kim");
    await todoCol.getByRole("button", { name: "Add card", exact: true }).click();

    await expect(todoCol.getByText("Write release notes")).toBeVisible();
    await expect(
      todoCol.getByText("Summarize Q4 performance improvements.")
    ).toBeVisible();
    await expect(todoCol.getByText("Nora Kim")).toBeVisible();
    await expect(page.getByTestId("count-col-todo")).toHaveText("3");
    await expect(page.getByTestId("total-cards")).toHaveText("10 cards");

    await page
      .getByRole("button", { name: "Delete card Write release notes" })
      .click();

    await expect(todoCol.getByText("Write release notes")).toHaveCount(0);
    await expect(page.getByTestId("count-col-todo")).toHaveText("2");
    await expect(page.getByTestId("total-cards")).toHaveText("9 cards");
  });

  test("drags a card across columns and into an emptied column", async ({
    page,
  }) => {
    const sourceCard = page.getByTestId("card-card-1");
    const doneColumn = page.getByTestId("column-col-done");

    const sourceBox = await sourceCard.boundingBox();
    const doneBox = await doneColumn.boundingBox();
    if (!sourceBox || !doneBox) {
      throw new Error("Missing bounding box for drag-and-drop");
    }

    await page.mouse.move(
      sourceBox.x + sourceBox.width / 2,
      sourceBox.y + sourceBox.height / 2
    );
    await page.mouse.down();
    await page.mouse.move(
      sourceBox.x + sourceBox.width / 2 + 20,
      sourceBox.y + sourceBox.height / 2,
      { steps: 5 }
    );
    await page.mouse.move(
      doneBox.x + doneBox.width / 2,
      doneBox.y + doneBox.height / 2,
      { steps: 15 }
    );
    await page.mouse.up();

    await expect(
      doneColumn.getByText("Audit API rate-limit headers")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("1");
    await expect(page.getByTestId("count-col-done")).toHaveText("3");

    // Empty In Review and drag a card into it
    await page
      .getByRole("button", { name: "Delete card Migrate session cookie flags" })
      .click();
    const reviewColumn = page.getByTestId("column-col-review");
    await expect(reviewColumn.getByText("Drop cards here")).toBeVisible();

    const todoCard = page.getByTestId("card-card-3");
    const todoCardBox = await todoCard.boundingBox();
    const reviewBox = await reviewColumn.boundingBox();
    if (!todoCardBox || !reviewBox) {
      throw new Error("Missing bounding box for empty-column drag");
    }

    await page.mouse.move(
      todoCardBox.x + todoCardBox.width / 2,
      todoCardBox.y + todoCardBox.height / 2
    );
    await page.mouse.down();
    await page.mouse.move(
      reviewBox.x + reviewBox.width / 2,
      reviewBox.y + reviewBox.height / 2,
      { steps: 15 }
    );
    await page.mouse.up();

    await expect(
      reviewColumn.getByText("Build webhook retry queue")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-review")).toHaveText("1");
  });

  test("toggles between Day and Night modes with visual contrast change", async ({
    page,
  }) => {
    const html = page.locator("html");
    const body = page.locator("body");

    await expect(html).not.toHaveClass(/dark/);
    const dayBg = await body.evaluate(
      (el) => getComputedStyle(el).backgroundColor
    );

    await page.getByRole("button", { name: "Switch to Night mode" }).click();
    await expect(html).toHaveClass(/dark/);
    await page.waitForTimeout(250);
    const nightBg = await body.evaluate(
      (el) => getComputedStyle(el).backgroundColor
    );
    expect(nightBg).not.toBe(dayBg);

    await page.getByRole("button", { name: "Switch to Day mode" }).click();
    await expect(html).not.toHaveClass(/dark/);
  });
});
