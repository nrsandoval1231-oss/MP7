import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('foundation renders without errors or horizontal overflow', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('main')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const fonts = await page.evaluate(() => ({
    declared: [...document.fonts].map(face => ({ family: face.family, status: face.status })),
    heading: getComputedStyle(document.querySelector('h1')).fontFamily,
    body: getComputedStyle(document.body).fontFamily
  }));
  for (const font of fonts.declared) {
    expect(font.status).toBe('loaded');
    expect(`${fonts.heading} ${fonts.body}`).toContain(font.family);
  }
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
  expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
  if (!process.env.MP7_PRIVATE_EVIDENCE_DIR) {
    await page.screenshot({ path: testInfo.outputPath('foundation.png'), fullPage: true, animations: 'disabled' });
  }
});

test('automated accessibility scan', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
});
