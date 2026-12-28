import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('hl-toast screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=hardline-hl-toast--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'toast-states-light'));
  });
});
