import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-toast screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-toast--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'toast-states-light'));
  });
});
