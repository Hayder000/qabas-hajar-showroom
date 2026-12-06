import { expect, test } from '@playwright/test';

const routes = [
  '/ar/',
  '/en/',
  '/ar/catalog/',
  '/en/catalog/',
  '/ar/products/mid_century_lounge_chair/',
  '/en/products/mid_century_lounge_chair/',
  '/ar/about/',
  '/ar/delivery-returns/',
  '/ar/contact/',
  '/ar/wishlist/',
  '/ar/compare/',
];

for (const route of routes) {
  test.describe(`mobile checks ${route}`, () => {
    test('has no horizontal overflow', async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('form fields are at least 16px (prevents iOS zoom)', async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' });
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('input, select, textarea')]
          .filter((el) => {
            const style = getComputedStyle(el);
            return style.display !== 'none' && parseFloat(style.fontSize) < 16;
          })
          .map((el) => el.outerHTML.slice(0, 80)),
      );
      expect(small).toEqual([]);
    });

    test('tap targets are at least 44px', async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' });
      const tiny = await page.evaluate(() =>
        [...document.querySelectorAll('a, button, [role="button"]')]
          .filter((el) => !el.classList.contains('sr-only'))
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44))
          .map(
            ({ el, r }) =>
              `${Math.round(r.width)}x${Math.round(r.height)} ${el.outerHTML.slice(0, 80)}`,
          ),
      );
      expect(tiny).toEqual([]);
    });

    test('viewport meta allows zoom and covers safe areas', async ({ page }) => {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const content = await page.locator('meta[name="viewport"]').getAttribute('content');
      expect(content).toContain('viewport-fit=cover');
      expect(content).not.toMatch(/user-scalable=no|maximum-scale/);
    });
  });
}

test.describe('mobile breakpoint full-page screenshots', () => {
  const widths = [320, 360, 390, 430];

  test('capture home and catalog across mobile widths in ar and en', async ({ page }, info) => {
    if (info.project.name !== 'Desktop Chrome') {
      test.skip();
    }

    for (const locale of ['ar', 'en']) {
      for (const width of widths) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${locale}/`, { waitUntil: 'networkidle' });
        await page.evaluate(async () => {
          document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
            img.setAttribute('loading', 'eager');
          });
          await Promise.all(
            [...document.querySelectorAll('img')].map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((res) => {
                    img.addEventListener('load', res, { once: true });
                    img.addEventListener('error', res, { once: true });
                  }),
            ),
          );
        });
        const overflowHome = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflowHome).toBeLessThanOrEqual(0);
        await page.screenshot({
          path: `test-results/breakpoints/${locale}-home-${width}px.png`,
          fullPage: true,
        });

        await page.goto(`/${locale}/catalog/`, { waitUntil: 'networkidle' });
        await page.evaluate(async () => {
          document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
            img.setAttribute('loading', 'eager');
          });
          await Promise.all(
            [...document.querySelectorAll('img')].map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((res) => {
                    img.addEventListener('load', res, { once: true });
                    img.addEventListener('error', res, { once: true });
                  }),
            ),
          );
        });
        const overflowCat = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflowCat).toBeLessThanOrEqual(0);
        await page.screenshot({
          path: `test-results/breakpoints/${locale}-catalog-${width}px.png`,
          fullPage: true,
        });
      }
    }
  });
});
