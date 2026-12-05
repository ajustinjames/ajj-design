import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-card screenshots', () => {
  test('all elevations light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-card--all-elevations');
    await withTheme(page, 'light', () => takeScreenshot(page, 'card-all-elevations-light'));
  });
});
