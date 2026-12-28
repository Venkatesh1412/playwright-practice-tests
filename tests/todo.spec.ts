import { test, expect, type Page } from '@playwright/test';

const input = (page: Page) => page.getByPlaceholder('What needs to be done?');
const items = (page: Page) => page.getByTestId('todo-item');

async function add(page: Page, ...titles: string[]) {
  for (const title of titles) {
    await input(page).fill(title);
    await input(page).press('Enter');
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('adds items in order and clears the input', async ({ page }) => {
  await add(page, 'Write test plan', 'Run smoke test');
  await expect(items(page)).toHaveText(['Write test plan', 'Run smoke test']);
  await expect(input(page)).toBeEmpty();
});

test('does not add a blank item', async ({ page }) => {
  await add(page, '   ');
  await expect(items(page)).toHaveCount(0);
});

test('filters active and completed items', async ({ page }) => {
  await add(page, 'Open bug', 'Closed bug');
  await items(page).filter({ hasText: 'Closed bug' }).getByRole('checkbox').check();

  await page.getByRole('link', { name: 'Active' }).click();
  await expect(items(page)).toHaveText(['Open bug']);

  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(items(page)).toHaveText(['Closed bug']);
});

test('edits an item', async ({ page }) => {
  await add(page, 'Old title');
  await items(page).dblclick();
  const editor = items(page).getByRole('textbox');
  await editor.fill('New title');
  await editor.press('Enter');
  await expect(items(page)).toHaveText(['New title']);
});

test('deletes an item', async ({ page }) => {
  await add(page, 'Temporary');
  await items(page).hover();
  await items(page).getByRole('button', { name: 'Delete' }).click();
  await expect(items(page)).toHaveCount(0);
});

test('keeps items after reload', async ({ page }) => {
  await add(page, 'Persist me');
  await page.reload();
  await expect(items(page)).toHaveText(['Persist me']);
});
