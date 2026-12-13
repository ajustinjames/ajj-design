import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-table screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-table--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'table-states-light'));
  });
});
