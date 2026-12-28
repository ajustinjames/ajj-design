import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-kbd screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-kbd--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'kbd-states-light'));
  });
});
