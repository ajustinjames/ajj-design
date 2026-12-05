import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-badge screenshots', () => {
  test('all tones light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-badge--default');
    await withTheme(page, 'light', () => takeScreenshot(page, 'badge-all-light'));
  });
});
