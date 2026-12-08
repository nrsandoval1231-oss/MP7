import { test, expect } from '@playwright/test';

const routes = [
  ['Home', '/'],
  ['Sessions', '/programs/'],
  ['Book', '/book/'],
  ['Camps', '/camps/'],
  ['About', '/about/']
];

test('320px masthead menu remains tappable with the wide fallback font', async ({ page }) => {
  const applyFallbackFonts = async () => {
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--display', 'Arial,system-ui,sans-serif');
      document.documentElement.style.setProperty('--body', 'Arial,system-ui,sans-serif');
    });
  };

  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/');
  await applyFallbackFonts();

  const disclosure = page.locator('details.mobile-nav');
  const trigger = disclosure.locator('summary');
  await expect(trigger).toBeVisible();

  for (const [label, route] of routes) {
    const geometry = await trigger.evaluate((element, viewportWidth) => {
      const rect = element.getBoundingClientRect();
      const target = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return {
        left: rect.left,
        right: rect.right,
        width: rect.width,
        viewportWidth,
        inViewport: rect.left >= 0 && rect.right <= viewportWidth,
        topmost: element === target || element.contains(target)
      };
    }, page.viewportSize().width);
    expect(geometry.width).toBeGreaterThan(0);
    expect(geometry.inViewport).toBe(true);
    expect(geometry.topmost).toBe(true);
    expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

    await trigger.click({ position: { x: geometry.width / 2, y: 12 } });
    await expect(disclosure).toHaveAttribute('open', '');
    const link = disclosure.getByRole('link', { name: label, exact: true });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(new URL(route, page.url()).href);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await applyFallbackFonts();
  }
});
