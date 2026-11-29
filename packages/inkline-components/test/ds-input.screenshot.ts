import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-input screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-input--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'input-states-light'));
  });
});
