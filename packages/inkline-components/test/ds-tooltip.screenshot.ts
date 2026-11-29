import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-tooltip screenshots', () => {
  test('light-visible', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-tooltip--top');
    await page.locator('#tooltip-anchor').hover();
    await withTheme(page, 'light', () => takeScreenshot(page, 'tooltip-light'));
  });
});
