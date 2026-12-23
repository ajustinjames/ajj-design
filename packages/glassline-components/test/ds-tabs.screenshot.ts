import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('gl-tabs screenshots', () => {
  test('states light', async ({ page }) => {
    await page.goto('/iframe.html?id=glassline-gl-tabs--states');
    await withTheme(page, 'light', () => takeScreenshot(page, 'tabs-states-light'));
  });
});
