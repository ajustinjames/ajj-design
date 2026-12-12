import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-segmented-control screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-segmented-control--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'segmented-control-states-light'));
  });
});
