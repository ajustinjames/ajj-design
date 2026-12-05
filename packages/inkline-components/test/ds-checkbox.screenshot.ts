import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-checkbox screenshots', () => {
  test('unchecked light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-checkbox--default');
    await withTheme(page, 'light', () => takeScreenshot(page, 'checkbox-unchecked-light'));
  });
  test('checked light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-checkbox--checked');
    await withTheme(page, 'light', () => takeScreenshot(page, 'checkbox-checked-light'));
  });
});
