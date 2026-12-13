import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-segmented-control screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-segmented-control--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'segmented-control-states-light'));
  });
});
