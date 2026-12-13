import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-disclosure screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-disclosure--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'disclosure-states-light'));
  });
});
