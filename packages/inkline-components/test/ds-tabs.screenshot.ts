import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-tabs screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-tabs--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'tabs-states-light'));
  });
});
