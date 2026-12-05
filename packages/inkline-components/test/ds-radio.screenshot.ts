import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-radio screenshots', () => {
  test('unchecked light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-radio--default');
    await withTheme(page, 'light', () => takeScreenshot(page, 'radio-unchecked-light'));
  });
});
