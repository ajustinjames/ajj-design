import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('hl-kbd screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=hardline-hl-kbd--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'kbd-states-light'));
  });
});
