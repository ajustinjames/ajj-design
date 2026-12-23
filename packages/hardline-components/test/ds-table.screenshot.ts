import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('hl-table screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=hardline-hl-table--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'table-states-light'));
  });
});
