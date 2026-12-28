import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-toast screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-toast--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'toast-states-light'));
  });
});
