import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-spinner screenshots', () => {
  test('all sizes light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-spinner--medium');
    await withTheme(page, 'light', () => takeScreenshot(page, 'spinner-sizes-light'));
  });
});
