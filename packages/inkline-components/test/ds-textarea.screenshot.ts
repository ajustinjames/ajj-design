import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-textarea screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-textarea--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'textarea-states-light'));
  });
});
