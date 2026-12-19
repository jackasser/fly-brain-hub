import { test, expect } from '@playwright/test';
import { resources } from '../../src/three-hub/resources';
test('AC-26-5 search, categories, zero results, reset and history', async ({ page }) => {
  await page.goto('/resources');
  const cards = page.locator('[data-resource]:visible');
  const input = page.getByRole('searchbox');
  await expect(cards).toHaveCount(resources.length);
  await input.fill('ＲＥＡＣＴ');
  await input.press('Enter');
  await expect(cards).toHaveCount(3);
  await page.reload();
  await expect(cards).toHaveCount(3);
  await page.getByRole('button', { name: /^学ぶ/ }).click();
  await expect(page.getByText('一致するリソースがありません')).toBeVisible();
  await page.goBack();
  await expect(cards).toHaveCount(3);
  await page.getByRole('button', { name: '検索条件をクリア' }).click();
  await expect(cards).toHaveCount(resources.length);
  await expect(input).toBeFocused();
  await page.goto('/resources?category=invalid&q=Drei');
  await expect(cards).toHaveCount(1);
  await expect(page.locator('[data-category=all]')).toHaveAttribute('aria-pressed', 'true');
});
test('AC-26-5 mobile layout and keyboard navigation', async ({ page }) => {
  await page.goto('/resources');
  await page.keyboard.press('Tab');
  await expect(page.getByText('本文へスキップ')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
test('AC-26-5 no JavaScript retains all resource links', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4327/resources');
  await expect(page.locator('[data-resource]:visible')).toHaveCount(resources.length);
  await expect(page.locator('noscript')).toBeVisible();
  await expect(page.locator('#resource-search')).toBeHidden();
  await context.close();
});
