import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = ['/', '/programs/', '/book/', '/camps/', '/about/'];

for (const route of routes) {
  test(`${route} loads with the expected shared shell`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(route);

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const mobileNavigation = page.locator('details.mobile-nav');
    if (await mobileNavigation.isVisible()) {
      await mobileNavigation.locator('summary').click();
      await expect(mobileNavigation.getByRole('link', { name: 'Sessions', exact: true })).toBeVisible();
    } else {
      await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Sessions', exact: true })).toBeVisible();
    }
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
    expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    const accessibility = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(accessibility.violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('shared navigation reaches all five routes', async ({ page }) => {
  for (const route of routes) {
    await page.goto('/');
    const mobileNavigation = page.locator('details.mobile-nav');
    if (await mobileNavigation.isVisible()) await mobileNavigation.locator('summary').click();
    const target = { '/': 'Home', '/programs/': 'Sessions', '/book/': 'Book', '/camps/': 'Camps', '/about/': 'About' }[route];
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    await nav.getByRole('link', { name: target }).click();
    await expect(page).toHaveURL(new RegExp(`${route.replaceAll('/', '\\/')}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  }
});

test('Programs offers equal WR and DB booking paths', async ({ page }) => {
  await page.goto('/programs/');
  const wrLink = page.getByRole('link', { name: 'Explore WR booking' });
  const dbLink = page.getByRole('link', { name: 'Explore DB booking' });
  await expect(wrLink).toHaveAttribute('href', '/book/?position=wr');
  await expect(dbLink).toHaveAttribute('href', '/book/?position=db');

  await wrLink.click();
  await expect(page.getByRole('radio', { name: 'Wide receiver' })).toBeChecked();
  await page.goto('/programs/');
  await dbLink.click();
  await expect(page.getByRole('radio', { name: 'Defensive back' })).toBeChecked();
});

for (const position of ['wr', 'db']) {
  const positionName = position === 'wr' ? 'WR' : 'DB';
  test(`${positionName} booking preview stays simulated for both session formats`, async ({ page }) => {
    await page.goto(`/book/?position=${position}`);
    const output = page.locator('#result');
    expect(await page.locator('#session option').evaluateAll(options => options.map(option => option.value)))
      .toEqual(['Individual', 'Group']);

    for (const format of ['Individual', 'Group']) {
      await page.locator('#session').selectOption(format);
      await page.getByRole('button', { name: 'Preview booking summary' }).click();
      await expect(output).toContainText(`Demo selection: ${positionName}`);
      await expect(output).toContainText(format === 'Individual' ? /Individual/ : /Small group|Group/);
      await expect(output).toContainText('No reservation created');
      await expect(output).toBeFocused();
      await expect(output).toBeInViewport();
      await expect(page.locator('input[type="radio"]')).toHaveCount(2);
      await expect(page.locator('input:not([type="radio"])')).toHaveCount(0);
      await expect(page.locator('form')).toHaveCount(0);
    }
  });
}

test('camp preview does not register an athlete or collect payment', async ({ page }) => {
  await page.goto('/camps/');
  await page.getByRole('radio', { name: 'Defensive back' }).check();
  await page.locator('#camp-format').selectOption({ index: 1 });
  const selectedFormat = await page.locator('#camp-format').inputValue();
  await page.getByRole('button', { name: 'Preview registration' }).click();
  const output = page.locator('#camp-result');
  await expect(output).toContainText('No athlete was registered');
  await expect(output).toContainText(/[Nn]o.*payment was collected/);
  await expect(output).toContainText('Defensive back');
  await expect(output).toContainText(selectedFormat);
  await expect(output).toBeFocused();
  await expect(output).toBeInViewport();
  await expect(page.locator('input[type="radio"]')).toHaveCount(2);
  await expect(page.locator('input:not([type="radio"])')).toHaveCount(0);
  await expect(page.locator('form')).toHaveCount(0);
});

test('keyboard navigation exposes the skip link and visible focus', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#content$/);
  await expect(page.locator('#content')).toBeInViewport();
});

for (const route of ['/book/', '/camps/']) {
  test(`${route} skip link stays reachable above the sticky header`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(route);
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: 'Skip to content' });
    await expect(skipLink).toBeFocused();
    const isTopmost = await skipLink.evaluate(element => {
      const rect = element.getBoundingClientRect();
      const hitTarget = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return element === hitTarget || element.contains(hitTarget);
    });
    expect(isTopmost).toBe(true);
  });
}

test('keyboard can open and enter the mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const disclosure = page.locator('details.mobile-nav');
  if (!(await disclosure.isVisible())) test.skip();
  const trigger = disclosure.locator('summary');
  await trigger.focus();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(disclosure).toHaveAttribute('open', '');
  const homeLink = disclosure.getByRole('link', { name: 'Home', exact: true });
  await expect(homeLink).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(homeLink).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(disclosure.getByRole('link', { name: 'Sessions', exact: true })).toBeFocused();
});

test('booking updates follow the reduced-motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/book/?position=db');
  await page.getByRole('button', { name: 'Preview booking summary' }).click();
  await expect(page.locator('#result')).toContainText('Demo selection: DB');
  await expect(page.locator('#result')).toContainText('No reservation created');
});

test('simulated actions do not write browser storage or make network requests', async ({ page }) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/book/?position=wr');
  const initialRequests = [...requests];
  await page.getByRole('button', { name: 'Preview booking summary' }).click();
  const bookingStorage = await page.evaluate(() => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
    cookies: document.cookie
  }));
  expect(bookingStorage).toEqual({ local: [], session: [], cookies: '' });
  expect(requests).toEqual(initialRequests);

  await page.goto('/camps/');
  const campRequests = [...requests];
  await page.getByRole('button', { name: 'Preview registration' }).click();
  const campStorage = await page.evaluate(() => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
    cookies: document.cookie
  }));
  expect(campStorage).toEqual({ local: [], session: [], cookies: '' });
  expect(requests).toEqual(campRequests);
});
