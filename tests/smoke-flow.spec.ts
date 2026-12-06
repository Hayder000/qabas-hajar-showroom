import { expect, test } from '@playwright/test';

test.describe('Qabas & Hajar storefront smoke flow', () => {
  test('browse, filter, swatch swap, poster-first 3D/AR fallback, variant, cart, COD checkout, and language switch', async ({
    page,
  }) => {
    // Track any .glb fetches to ensure 3D models NEVER load on initial page load
    const glbRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().endsWith('.glb')) {
        glbRequests.push(req.url());
      }
    });

    // 1. Browse Arabic default Home page
    await page.goto('/ar/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(glbRequests).toEqual([]);

    // 2. Navigate to Catalog
    await page.goto('/ar/catalog/', { waitUntil: 'networkidle' });
    expect(glbRequests).toEqual([]);

    // Switch card swatch on first product and verify image src updates
    const firstCard = page.locator('article').first();
    const cardImg = firstCard.locator('img').first();
    const initialSrc = await cardImg.getAttribute('src');
    const swatches = firstCard.locator('[role="group"] button');
    if ((await swatches.count()) > 1) {
      await swatches.nth(1).click();
      const updatedSrc = await cardImg.getAttribute('src');
      expect(updatedSrc).not.toBe(initialSrc);
    }

    // Filter by Lighting category (open mobile sheet if button visible, else desktop sidebar)
    const mobileFilterBtn = page.getByRole('button', { name: 'التصفية' });
    if (await mobileFilterBtn.isVisible()) {
      await mobileFilterBtn.click();
      await page.getByRole('dialog').getByRole('button', { name: 'الإضاءة' }).click();
      await page
        .getByRole('dialog')
        .getByRole('button', { name: /عرض النتائج/ })
        .click();
    } else {
      await page.locator('aside').getByRole('button', { name: 'الإضاءة' }).click();
    }
    await expect(page.getByText('مصباح قبس القوسي')).toBeVisible();

    // 3. Open product detail page & verify poster loads BEFORE any GLB
    await page.getByRole('link', { name: 'مصباح قبس القوسي' }).first().click();
    await page.waitForURL('**/ar/products/qabas_arc_floor_lamp/');
    await expect(page.getByRole('heading', { name: 'مصباح قبس القوسي' })).toBeVisible({
      timeout: 15_000,
    });
    await page.waitForLoadState('networkidle');

    // Non-negotiable: zero GLB fetched on initial product page load!
    expect(glbRequests).toEqual([]);
    const posterImg = page.locator('[data-webgl-fallback] img').first();
    await expect(posterImg).toBeVisible();

    // Pick a finish variant
    const secondFinishBtn = page.getByRole('button', { name: /أسود بازلتي مطفي/ });
    await secondFinishBtn.click();
    await expect(page.locator('[data-webgl-fallback] img').first()).toHaveAttribute(
      'src',
      /matte-basalt-poster\.webp/,
    );

    // Activate 3D view on tap -> checks either <model-viewer> mounts OR graceful WebGL fallback shows
    const activate3dBtn = page.getByRole('button', { name: /تفعيل المعاينة ثلاثية الأبعاد/ });
    if (await activate3dBtn.isVisible()) {
      await activate3dBtn.click();
    }
    await expect(page.locator('model-viewer, [data-webgl-fallback="true"]').first()).toBeVisible({
      timeout: 10_000,
    });

    // 4. Add to Cart -> shows toast without auto-opening Cart, then open Cart via toast button
    const mainAddToCart = page.locator('main button', { hasText: 'أضف إلى السلة' }).first();
    await mainAddToCart.click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'السلة (1)' })).toBeVisible();
    await expect(page.getByText('تمت الإضافة إلى السلة')).toBeVisible();
    await page.getByRole('button', { name: 'عرض السلة' }).click();
    const cartDialog = page.getByRole('dialog');
    await expect(cartDialog).toBeVisible();
    await expect(cartDialog.getByText('مصباح قبس القوسي')).toBeVisible();

    // Apply promo code QABAS10
    await cartDialog.getByPlaceholder('أدخل الرمز').fill('QABAS10');
    await cartDialog.getByRole('button', { name: 'تطبيق' }).click();
    await expect(cartDialog.getByText('تم تطبيق خصم QABAS10')).toBeVisible();

    // 5. Proceed to Checkout & complete Cash on Delivery order
    await cartDialog.getByRole('link', { name: /إتمام الطلب/ }).click();
    await page.waitForURL('**/ar/checkout/');

    // Confirm NO card input fields exist anywhere
    const cardInputs = await page
      .locator('input[autocomplete*="cc-"], input[name*="card"], input[placeholder*="Card"]')
      .count();
    expect(cardInputs).toBe(0);

    // Step 1: Contact with Jordan +962 mobile
    await page.locator('#chk-name').fill('طارق الحوامدة');
    await page.locator('#chk-email').fill('tariq@example.jo');
    await page.locator('#chk-phone').fill('+962 79 123 4567');
    await page.getByRole('button', { name: 'المتابعة' }).click();

    // Step 2: Jordan Address (Abdoun quick pick + street)
    await page.getByRole('button', { name: 'عبدون' }).click();
    await page.locator('#chk-street').fill('شارع أم أذينة، مبنى ١٤');
    await page.getByRole('button', { name: 'المتابعة' }).click();

    // Step 3: Delivery
    await page.getByRole('button', { name: 'المتابعة' }).click();

    // Step 4: Cash on Delivery
    await page.getByRole('button', { name: /تأكيد الطلب — الدفع عند الاستلام/ }).click();
    await page.waitForURL('**/ar/order-confirmation/');
    await expect(page.getByText(/^QH-\d{6}$/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'طباعة الإيصال' })).toBeVisible();

    // 6. Switch language to English and verify LTR + hreflang alternates
    const langBtn = page
      .getByRole('button', { name: /Switch language to Arabic|التبديل إلى اللغة الإنجليزية/ })
      .first();
    if (await langBtn.isVisible()) {
      await langBtn.click();
    } else {
      await page.getByRole('button', { name: 'فتح القائمة' }).click();
      await page
        .getByRole('dialog')
        .getByRole('button', { name: /التبديل إلى اللغة الإنجليزية/ })
        .click();
    }
    await page.waitForURL('**/en/order-confirmation/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    const arAlternate = await page
      .locator('link[rel="alternate"][hreflang="ar"]')
      .getAttribute('href');
    const enAlternate = await page
      .locator('link[rel="alternate"][hreflang="en"]')
      .getAttribute('href');
    expect(arAlternate).toContain('/ar/');
    expect(enAlternate).toContain('/en/');
  });

  test('explicitly falls back to poster when WebGL is disabled', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    // Force getContext('webgl'/'webgl2') to return null to simulate non-WebGL headless browser
    await page.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      const patchedGetContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
          return null;
        }
        return origGetContext.apply(this, [type, ...args] as Parameters<typeof origGetContext>);
      };
      HTMLCanvasElement.prototype.getContext = patchedGetContext as typeof origGetContext;
    });

    await page.goto('/en/products/mid_century_lounge_chair/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Activate 3D View/ }).click();
    await expect(page.locator('[data-webgl-fallback="true"]')).toBeVisible();
    await expect(page.getByText(/Interactive 3D is unavailable in this browser/)).toBeVisible();

    await context.close();
  });
});
