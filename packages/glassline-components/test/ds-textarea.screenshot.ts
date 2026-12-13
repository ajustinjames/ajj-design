import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-textarea screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-textarea--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'textarea-states-light'));
  });
});
