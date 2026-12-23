import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-table screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-table--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'table-states-light'));
  });
});
