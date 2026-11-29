import { test } from '@playwright/test';
import { withTheme, takeScreenshot } from './screenshot-helpers.js';

test.describe('inkline examples screenshots', () => {
  test.use({ viewport: { width: 1280, height: 1700 } });

  test('article light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-examples--article');
    await withTheme(page, 'light', () => takeScreenshot(page, 'article-light'));
  });
  test('article dark', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-examples--article');
    await withTheme(page, 'dark', () => takeScreenshot(page, 'article-dark'));
  });
  test('type specimen light', async ({ page }) => {
    await page.goto('/iframe.html?id=inkline-examples--type-specimen');
    await withTheme(page, 'light', () => takeScreenshot(page, 'type-specimen-light'));
  });
});
