import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-avatar screenshots', () => {
  test('all modes light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-avatar--initials');
    await withTheme(page, 'light', () => takeScreenshot(page, 'avatar-all-modes-light'));
  });
});
