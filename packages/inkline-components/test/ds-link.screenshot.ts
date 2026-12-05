import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-link screenshots', () => {
  test('all tones light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-link--default');
    await withTheme(page, 'light', () => takeScreenshot(page, 'link-all-light'));
  });
});
