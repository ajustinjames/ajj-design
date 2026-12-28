import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('hl-pagination screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=hardline-hl-pagination--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'pagination-states-light'));
  });
});
