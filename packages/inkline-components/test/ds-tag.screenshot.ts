import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-tag screenshots', () => {
  test('default light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-tag--default');
    await withTheme(page, 'light', () => takeScreenshot(page, 'tag-default-light'));
  });
});
