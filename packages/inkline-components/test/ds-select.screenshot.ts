import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-select screenshots', () => {
  test('default light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-select--default');
    await withTheme(page, 'light', () => takeScreenshot(page, 'select-default-light'));
  });
});
