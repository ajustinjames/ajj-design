import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-slider screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-slider--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'slider-states-light'));
  });
});
