'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { Menu, X, Heart, ShoppingBag, Scale } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link, usePathname } from '@/i18n/routing';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';
import {
  GALLERY_EASE,
  PANEL_ENTER_TRANSITION,
  PANEL_EXIT_TRANSITION,
} from '@/components/ui/ShowroomMotion';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Header() {
  const t = useTranslations('Nav');
  const tMeta = useTranslations('Meta');
  const locale = useLocale();
  const pathname = usePathname();
  const hydrated = useHasHydrated();

  const [mobileOpen, setMobileOpen] = useState(false);

  const cart = useShowroomStore((s) => s.cart);
  const wishlist = useShowroomStore((s) => s.wishlist);
  const compareSlugs = useShowroomStore((s) => s.compareSlugs);
  const openCart = useShowroomStore((s) => s.openCart);

  const cartCount = hydrated ? cart.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const wishlistCount = hydrated ? wishlist.length : 0;
  const compareCount = hydrated ? compareSlugs.length : 0;
  const startSlideX = locale === 'ar' ? '100%' : '-100%';

  const navLinks = [
    { href: '/', label: t('home') },
    { href: '/catalog', label: t('catalog') },
    { href: '/about', label: t('about') },
    { href: '/delivery-returns', label: t('delivery') },
    { href: '/contact', label: t('contact') },
  ] as const;

  return (
    <header className="no-print border-hairline bg-plaster/95 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label={t('openMenu')}
                className="border-hairline bg-chalk text-basalt inline-flex min-h-[44px] min-w-[44px] items-center justify-center border lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </Dialog.Trigger>
            <AnimatePresence>
              {mobileOpen ? (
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
                      initial={{ x: startSlideX }}
                      animate={{ x: 0 }}
                      exit={{ x: startSlideX }}
                      transition={PANEL_ENTER_TRANSITION}
                      className="border-hairline bg-chalk fixed inset-y-0 start-0 z-50 flex w-[min(86vw,340px)] flex-col border-e p-5 shadow-xl outline-none"
                      style={{
                        paddingTop: 'max(1.25rem, env(safe-area-inset-top))',
                        paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
                      }}
                    >
                      <div className="border-hairline flex items-center justify-between border-b pb-4">
                        <Dialog.Title className="font-display-title text-basalt text-lg font-semibold">
                          {tMeta('brandName')}
                        </Dialog.Title>
                        <Dialog.Close asChild>
                          <button
                            type="button"
                            aria-label={t('closeMenu')}
                            className="border-hairline text-basalt hover:border-bronze inline-flex min-h-[44px] min-w-[44px] items-center justify-center border transition-colors"
                          >
                            <X className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </Dialog.Close>
                      </div>

                      <nav
                        aria-label={t('mainNavLabel')}
                        className="mt-5 flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain"
                      >
                        {navLinks.map((item, idx) => {
                          const active =
                            pathname === item.href ||
                            (item.href !== '/' && pathname.startsWith(item.href));
                          return (
                            <motion.div
                              key={item.href}
                              initial={{ opacity: 0, x: locale === 'ar' ? 12 : -12 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.3,
                                delay: 0.04 + idx * 0.035,
                                ease: GALLERY_EASE,
                              }}
                            >
                              <Link
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                aria-current={active ? 'page' : undefined}
                                className={`flex min-h-[44px] items-center px-3 py-2 text-base font-medium transition-colors ${
                                  active ? 'bg-plinth text-bronze' : 'text-basalt hover:bg-plaster'
                                }`}
                              >
                                {item.label}
                              </Link>
                            </motion.div>
                          );
                        })}
                        <div className="border-hairline my-3 border-t pt-3">
                          <Link
                            href="/wishlist"
                            onClick={() => setMobileOpen(false)}
                            className="text-basalt hover:bg-plaster flex min-h-[44px] items-center justify-between px-3 py-2 text-base transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <Heart className="h-4 w-4" aria-hidden="true" />
                              <span>{t('wishlist')}</span>
                            </span>
                            {wishlistCount > 0 ? (
                              <span className="text-bronze text-xs font-semibold">
                                {wishlistCount}
                              </span>
                            ) : null}
                          </Link>
                          <Link
                            href="/compare"
                            onClick={() => setMobileOpen(false)}
                            className="text-basalt hover:bg-plaster flex min-h-[44px] items-center justify-between px-3 py-2 text-base transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <Scale className="h-4 w-4" aria-hidden="true" />
                              <span>{t('compare')}</span>
                            </span>
                            {compareCount > 0 ? (
                              <span className="text-bronze text-xs font-semibold">
                                {compareCount}
                              </span>
                            ) : null}
                          </Link>
                        </div>
                      </nav>

                      <div className="border-hairline border-t pt-4">
                        <LanguageSwitcher className="w-full" />
                      </div>
                    </motion.div>
                  </Dialog.Content>
                </Dialog.Portal>
              ) : null}
            </AnimatePresence>
          </Dialog.Root>

          <Link
            href="/"
            className="text-basalt hover:text-bronze inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap transition-colors"
          >
            <span className="font-display-title text-lg font-semibold tracking-tight sm:text-2xl">
              {tMeta('brandName')}
            </span>
          </Link>
        </div>

        <nav aria-label={t('mainNavLabel')} className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => {
            const active =
              pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex min-h-[44px] items-center px-3.5 py-2 text-sm font-medium transition-colors ${
                  active ? 'text-bronze' : 'text-basalt hover:text-bronze'
                }`}
              >
                <span>{item.label}</span>
                {active ? (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={{ duration: 0.36, ease: GALLERY_EASE }}
                    className="bg-bronze absolute inset-x-3.5 bottom-1.5 h-0.5"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/compare"
            aria-label={`${t('compare')} (${compareCount})`}
            className="border-hairline bg-chalk text-basalt hover:border-bronze hover:text-bronze relative hidden min-h-[44px] min-w-[44px] items-center justify-center border transition-colors sm:inline-flex"
          >
            <Scale className="h-4 w-4" aria-hidden="true" />
            <AnimatePresence>
              {compareCount > 0 ? (
                <motion.span
                  key={compareCount}
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.65, opacity: 0 }}
                  transition={{ duration: 0.22, ease: GALLERY_EASE }}
                  className="bg-basalt absolute -end-1.5 -top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center px-1 text-[11px] font-semibold text-white"
                >
                  {compareCount}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </Link>
          <Link
            href="/wishlist"
            aria-label={`${t('wishlist')} (${wishlistCount})`}
            className="border-hairline bg-chalk text-basalt hover:border-bronze hover:text-bronze relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center border transition-colors"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            <AnimatePresence>
              {wishlistCount > 0 ? (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.65, opacity: 0 }}
                  transition={{ duration: 0.22, ease: GALLERY_EASE }}
                  className="bg-bronze absolute -end-1.5 -top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center px-1 text-[11px] font-semibold text-white"
                >
                  {wishlistCount}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </Link>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={openCart}
            aria-label={`${t('cart')} (${cartCount})`}
            className="bg-bronze hover:bg-bronze-hover relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 text-sm font-medium text-white transition-colors"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only sm:ms-1.5">{t('cart')}</span>
            <AnimatePresence>
              {cartCount > 0 ? (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.24, ease: GALLERY_EASE }}
                  className="bg-timber ms-1 inline-flex h-5 min-w-[20px] items-center justify-center px-1 text-[11px] font-semibold text-white"
                >
                  {cartCount}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </motion.button>
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
}
