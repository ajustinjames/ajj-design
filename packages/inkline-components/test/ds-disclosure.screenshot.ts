import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('il-disclosure screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-il-disclosure--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'disclosure-states-light'));
  });
});
