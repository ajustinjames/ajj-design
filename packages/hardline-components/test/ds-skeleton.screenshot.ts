import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('hl-skeleton screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=hardline-hl-skeleton--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'skeleton-states-light'));
  });
});
