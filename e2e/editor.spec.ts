import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const RUN = Date.now().toString(36);
let welcomeDocPath = "";

async function login(page: Page, name: string) {
  await page.goto("/login");
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await page.waitForURL("/");
}

test.describe.serial("document editor", () => {
  test("Alex edits the welcome doc and the change persists", async ({ page }) => {
    await login(page, "Alex Morgan");
    const link = page.getByRole("link", { name: "Welcome to Doc Editor" });
    welcomeDocPath = (await link.getAttribute("href")) ?? "";
    await link.click();
    await page.waitForURL(/\/d\//);

    const editor = page.locator(".ProseMirror");
    await editor.click();
    await page.keyboard.press("End");
    const marker = `e2e-${RUN}`;
    await page.keyboard.type(` ${marker}`);

    await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 15_000 });

    await page.reload();
    await expect(page.locator(".ProseMirror")).toContainText(marker);
  });

  test("bold formatting survives a save and reload", async ({ page }) => {
    await login(page, "Alex Morgan");
    await page.getByRole("button", { name: /Blank document/ }).click();
    await page.waitForURL(/\/d\//);

    const editor = page.locator(".ProseMirror");
    await editor.click();
    const word = `bolded${RUN}`;
    await page.keyboard.type(word);
    // Select the word just typed, then apply bold via the real shortcut.
    await page.keyboard.press("Control+Shift+ArrowLeft");
    await page.keyboard.press("Control+b");

    await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 15_000 });
    await page.reload();
    await expect(page.locator(".ProseMirror strong").filter({ hasText: word })).toBeVisible();
  });

  test("export downloads the document as markdown", async ({ page }) => {
    await login(page, "Alex Morgan");
    await page.goto(welcomeDocPath);
    await page.waitForURL(/\/d\//);

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export .md" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("Welcome to Doc Editor.md");
  });

  test("Sam sees the shared doc under Shared with me and can edit", async ({ page }) => {
    await login(page, "Sam Rivera");
    await expect(page.getByRole("heading", { name: "Shared with you" })).toBeVisible();
    await page.goto(welcomeDocPath);
    await page.waitForURL(/\/d\//);
    await expect(page.getByText(/view-only access/)).not.toBeVisible();

    const editor = page.locator(".ProseMirror");
    await editor.click();
    await page.keyboard.press("End");
    await page.keyboard.type(` sam-${RUN}`);
    await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 15_000 });
  });

  test("importing a .txt file creates an editable document", async ({ page }) => {
    await login(page, "Alex Morgan");
    const input = page.locator('input[type="file"]');
    await input.setInputFiles(path.join(__dirname, "fixtures", "sample.txt"));
    await page.waitForURL(/\/d\//, { timeout: 15_000 });
    const editor = page.locator(".ProseMirror");
    await expect(editor).toContainText("Imported notes");

    // Prove it is editable: type a character and wait for autosave.
    await editor.click();
    await page.keyboard.press("End");
    await page.keyboard.type("x");
    await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 15_000 });
  });

  test("Jordan cannot see or open Alex's document", async ({ page }) => {
    await login(page, "Jordan Lee");
    await expect(page.getByText("Welcome to Doc Editor")).not.toBeVisible();

    await page.goto(welcomeDocPath);
    await expect(page.getByText("Document not available")).toBeVisible();
  });
});
