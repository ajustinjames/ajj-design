import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-skeleton screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-skeleton--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'skeleton-states-light'));
  });
});
