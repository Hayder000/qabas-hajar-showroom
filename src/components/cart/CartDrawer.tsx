'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import { useLocale, useTranslations } from 'next-intl';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link, type AppLocale } from '@/i18n/routing';
import { formatJod } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD_JOD } from '@/data/governorates';
import { getProductBySlug, getVariantOrDefault, getVariantPriceJod } from '@/data/catalog';
import { PROMO_CODES, useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';
import {
  GALLERY_EASE,
  PANEL_ENTER_TRANSITION,
  PANEL_EXIT_TRANSITION,
} from '@/components/ui/ShowroomMotion';

export function CartDrawer() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Cart');
  const hydrated = useHasHydrated();

  const cartOpen = useShowroomStore((s) => s.cartOpen);
  const closeCart = useShowroomStore((s) => s.closeCart);
  const cart = useShowroomStore((s) => s.cart);
  const promoCode = useShowroomStore((s) => s.promoCode);
  const updateQuantity = useShowroomStore((s) => s.updateQuantity);
  const removeFromCart = useShowroomStore((s) => s.removeFromCart);
  const applyPromoCode = useShowroomStore((s) => s.applyPromoCode);
  const clearPromoCode = useShowroomStore((s) => s.clearPromoCode);

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState(false);

  const items = hydrated ? cart : [];

  const resolvedItems = items
    .map((entry) => {
      const product = getProductBySlug(entry.productSlug);
      if (!product) return null;
      const variant = getVariantOrDefault(product, entry.variantId);
      const unitPrice = getVariantPriceJod(product, variant);
      return {
        ...entry,
        product,
        variant,
        unitPrice,
        lineTotal: Number((unitPrice * entry.quantity).toFixed(3)),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const subtotal = Number(resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(3));
  const discountRate = promoCode && PROMO_CODES[promoCode] ? PROMO_CODES[promoCode]! : 0;
  const discount = Number((subtotal * discountRate).toFixed(3));
  const totalAfterDiscount = Number(Math.max(0, subtotal - discount).toFixed(3));

  const freeShippingRemaining = Math.max(
    0,
    Number((FREE_SHIPPING_THRESHOLD_JOD - totalAfterDiscount).toFixed(3)),
  );
  const progressPct = Math.min(
    100,
    Math.round((totalAfterDiscount / FREE_SHIPPING_THRESHOLD_JOD) * 100),
  );

  function handlePromoSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = applyPromoCode(promoInput);
    if (result.valid) {
      setPromoError(false);
      setPromoInput('');
    } else {
      setPromoError(true);
    }
  }

  const endSlideX = locale === 'ar' ? '-100%' : '100%';

  return (
    <Dialog.Root open={cartOpen} onOpenChange={(open) => (!open ? closeCart() : undefined)}>
      <AnimatePresence>
        {cartOpen ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={PANEL_EXIT_TRANSITION}
                className="bg-basalt/45 fixed inset-0 z-50 backdrop-blur-[2px]"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <motion.div
                dir={locale === 'ar' ? 'rtl' : 'ltr'}
                initial={{ x: endSlideX }}
                animate={{ x: 0 }}
                exit={{ x: endSlideX }}
                transition={PANEL_ENTER_TRANSITION}
                className="border-hairline bg-chalk fixed inset-y-0 end-0 z-50 flex w-[min(94vw,440px)] flex-col border-s shadow-2xl outline-none"
                style={{
                  paddingTop: 'max(1rem, env(safe-area-inset-top))',
                  paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
                }}
              >
                <div className="border-hairline flex items-center justify-between border-b px-5 pb-4">
                  <Dialog.Title className="font-display-title text-basalt flex items-center gap-2 text-lg font-semibold">
                    <ShoppingBag className="text-bronze h-5 w-5" aria-hidden="true" />
                    <span>{t('title')}</span>
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label={t('close')}
                      className="border-hairline text-basalt hover:border-bronze inline-flex min-h-[44px] min-w-[44px] items-center justify-center border transition-colors"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="border-hairline bg-plaster border-b px-5 py-3">
                  <p className="text-basalt text-xs font-medium">
                    {freeShippingRemaining === 0 ? (
                      t('freeShippingUnlocked')
                    ) : (
                      <>
                        {t('freeShippingRemaining', {
                          amount: formatJod(freeShippingRemaining, locale),
                        })}
                      </>
                    )}
                  </p>
                  <div
                    role="progressbar"
                    aria-valuenow={progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={t('freeShippingUnlocked')}
                    className="bg-hairline mt-2 h-2 w-full overflow-hidden"
                  >
                    <motion.div
                      initial={false}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.45, ease: GALLERY_EASE }}
                      className="bg-bronze h-full"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                  {resolvedItems.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: GALLERY_EASE }}
                      className="flex h-full flex-col items-center justify-center gap-4 py-12 text-center"
                    >
                      <ShoppingBag className="text-slate h-10 w-10" aria-hidden="true" />
                      <div className="space-y-1">
                        <p className="text-basalt text-base font-medium">{t('emptyTitle')}</p>
                        <p className="text-slate max-w-xs text-sm">{t('emptyBody')}</p>
                      </div>
                      <Link
                        href="/catalog"
                        onClick={closeCart}
                        className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[44px] items-center justify-center px-5 py-2.5 text-sm font-medium text-white transition-colors"
                      >
                        {t('browseCatalog')}
                      </Link>
                    </motion.div>
                  ) : (
                    <ul className="divide-hairline divide-y">
                      <AnimatePresence initial={false}>
                        {resolvedItems.map((item) => (
                          <motion.li
                            key={`${item.productSlug}:${item.variantId}`}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{
                              opacity: 0,
                              height: 0,
                              paddingTop: 0,
                              paddingBottom: 0,
                              overflow: 'hidden',
                            }}
                            transition={{ duration: 0.28, ease: GALLERY_EASE }}
                            className="flex gap-3.5 py-4"
                          >
                            <Link
                              href={`/products/${item.product.slug}`}
                              onClick={closeCart}
                              className="border-hairline bg-plinth h-24 w-20 shrink-0 overflow-hidden border"
                            >
                              <img
                                src={item.variant.thumbSrc}
                                alt={item.product.name[locale]}
                                width={80}
                                height={96}
                                className="h-full w-full object-cover"
                              />
                            </Link>

                            <div className="flex flex-1 flex-col justify-between gap-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <Link
                                    href={`/products/${item.product.slug}`}
                                    onClick={closeCart}
                                    className="text-basalt hover:text-bronze text-sm font-medium"
                                  >
                                    {item.product.name[locale]}
                                  </Link>
                                  <p className="text-slate text-xs">{item.variant.name[locale]}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(item.productSlug, item.variantId)}
                                  aria-label={t('removeItem')}
                                  className="text-slate hover:text-basalt inline-flex h-11 w-11 shrink-0 items-center justify-center transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <div className="border-hairline bg-plaster inline-flex items-center border">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(
                                        item.productSlug,
                                        item.variantId,
                                        item.quantity - 1,
                                      )
                                    }
                                    aria-label={t('decreaseQty')}
                                    className="text-basalt hover:bg-plinth inline-flex h-11 w-11 items-center justify-center transition-colors"
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="text-basalt min-w-[2rem] text-center text-sm font-medium">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(
                                        item.productSlug,
                                        item.variantId,
                                        item.quantity + 1,
                                      )
                                    }
                                    aria-label={t('increaseQty')}
                                    className="text-basalt hover:bg-plinth inline-flex h-11 w-11 items-center justify-center transition-colors"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                                <bdi dir="ltr" className="text-basalt text-sm font-semibold">
                                  {formatJod(item.lineTotal, locale)}
                                </bdi>
                              </div>
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </div>

                {resolvedItems.length > 0 ? (
                  <div className="border-hairline bg-plaster border-t px-5 pt-4">
                    <form onSubmit={handlePromoSubmit} className="space-y-2 pb-4">
                      <label
                        htmlFor="cart-promo-code"
                        className="text-slate block text-xs font-medium"
                      >
                        {t('promoLabel')}
                      </label>
                      {promoCode ? (
                        <div className="border-bronze/40 bg-chalk flex items-center justify-between border px-3 py-2 text-xs">
                          <span className="text-bronze font-medium">
                            {t('promoApplied', { code: promoCode })}
                          </span>
                          <button
                            type="button"
                            onClick={clearPromoCode}
                            className="text-basalt min-h-[44px] px-3 font-medium underline"
                          >
                            {t('promoRemove')}
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            id="cart-promo-code"
                            type="text"
                            dir="ltr"
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value)}
                            placeholder={t('promoPlaceholder')}
                            className="border-hairline bg-chalk text-basalt placeholder:text-slate/70 min-h-[44px] flex-1 border px-3 text-base"
                          />
                          <button
                            type="submit"
                            className="border-basalt bg-basalt hover:bg-timber min-h-[44px] border px-4 text-sm font-medium text-white transition-colors"
                          >
                            {t('promoApply')}
                          </button>
                        </div>
                      )}
                      {promoError ? (
                        <p role="alert" className="text-xs text-red-700">
                          {t('promoInvalid')}
                        </p>
                      ) : null}
                    </form>

                    <dl className="border-hairline space-y-1.5 border-t pt-3 text-sm">
                      <div className="text-slate flex items-center justify-between">
                        <dt>{t('subtotal')}</dt>
                        <dd>
                          <bdi dir="ltr">{formatJod(subtotal, locale)}</bdi>
                        </dd>
                      </div>
                      {discount > 0 ? (
                        <div className="text-bronze flex items-center justify-between">
                          <dt>{t('discount')}</dt>
                          <dd>
                            <bdi dir="ltr">-{formatJod(discount, locale)}</bdi>
                          </dd>
                        </div>
                      ) : null}
                      <div className="text-basalt flex items-center justify-between pt-1 text-base font-semibold">
                        <dt>{t('estimatedTotal')}</dt>
                        <dd>
                          <bdi dir="ltr">{formatJod(totalAfterDiscount, locale)}</bdi>
                        </dd>
                      </div>
                    </dl>
                    <p className="text-slate mt-1 text-xs">{t('shippingAtCheckout')}</p>

                    <Link
                      href="/checkout"
                      onClick={closeCart}
                      className="bg-bronze hover:bg-bronze-hover mt-4 flex min-h-[48px] w-full items-center justify-center px-6 py-3 text-sm font-medium text-white transition-colors"
                    >
                      {t('checkoutCta')}
                    </Link>
                  </div>
                ) : null}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
