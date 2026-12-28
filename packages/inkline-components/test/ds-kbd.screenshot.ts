import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-kbd screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-kbd--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'kbd-states-light'));
  });
});
