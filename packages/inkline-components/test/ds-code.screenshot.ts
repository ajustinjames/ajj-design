import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-code screenshots', () => {
  test('block light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-code--block');
    await withTheme(page, 'light', () => takeScreenshot(page, 'code-block-light'));
  });
});
