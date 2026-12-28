import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-pagination screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-pagination--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'pagination-states-light'));
  });
});
