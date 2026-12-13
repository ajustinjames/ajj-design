import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('hl-tabs screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=hardline-hl-tabs--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'tabs-states-light'));
  });
});
