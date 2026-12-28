import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-skeleton screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-skeleton--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'skeleton-states-light'));
  });
});
