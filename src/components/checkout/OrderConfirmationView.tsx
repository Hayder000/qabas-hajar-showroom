'use client';

import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Printer } from 'lucide-react';
import { Link, type AppLocale } from '@/i18n/routing';
import { formatDateLocalized, formatJod } from '@/lib/format';
import { JORDAN_GOVERNORATES } from '@/data/governorates';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';

export function OrderConfirmationView() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('OrderConfirmation');
  const tChk = useTranslations('Checkout');
  const tMeta = useTranslations('Meta');
  const hydrated = useHasHydrated();

  const lastOrder = useShowroomStore((s) => s.lastOrder);
  const order = hydrated ? lastOrder : null;

  if (!hydrated) {
    return null;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="border-hairline bg-chalk space-y-4 border p-8">
          <h1 className="font-display-title text-basalt text-2xl font-semibold">
            {t('emptyTitle')}
          </h1>
          <p className="text-slate text-sm">{t('emptyBody')}</p>
          <Link
            href="/catalog"
            className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[48px] items-center justify-center px-6 py-3 text-sm font-medium text-white"
          >
            {t('continueShopping')}
          </Link>
        </div>
      </div>
    );
  }

  const govName =
    JORDAN_GOVERNORATES.find((g) => g.id === order.address.governorateId)?.name[locale] ??
    order.address.governorateId;

  const paymentLabel =
    order.paymentMethod === 'cod'
      ? t('paymentCod')
      : order.paymentMethod === 'cliq'
        ? t('paymentCliq')
        : t('paymentCardDemo');

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-hairline bg-chalk border p-6 sm:p-10">
        <div className="border-hairline flex flex-wrap items-start justify-between gap-4 border-b pb-6">
          <div className="space-y-2">
            <div className="text-bronze inline-flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-semibold">{tMeta('brandName')}</span>
            </div>
            <h1 className="font-display-title text-basalt text-2xl font-semibold sm:text-3xl">
              {t('title')}
            </h1>
            <p className="text-slate text-sm">{t('subtitle')}</p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print border-basalt bg-chalk text-basalt hover:bg-plaster inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-sm font-medium"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{t('printReceipt')}</span>
          </button>
        </div>

        <dl className="border-hairline grid gap-4 border-b py-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate">{t('orderNumber')}</dt>
            <dd className="text-basalt mt-0.5 font-semibold">
              <bdi dir="ltr">{order.orderNumber}</bdi>
            </dd>
          </div>
          <div>
            <dt className="text-slate">{t('orderDate')}</dt>
            <dd className="text-basalt mt-0.5 font-medium">
              {formatDateLocalized(order.createdAtIso, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-slate">{t('paymentMethod')}</dt>
            <dd className="text-basalt mt-0.5 font-medium">{paymentLabel}</dd>
          </div>
          {order.cliqReference ? (
            <div>
              <dt className="text-slate">{t('cliqReference')}</dt>
              <dd className="text-bronze mt-0.5 font-semibold">
                <bdi dir="ltr">{order.cliqReference}</bdi>
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="border-hairline border-b py-6">
          <h2 className="text-basalt text-sm font-semibold">{t('customerSection')}</h2>
          <div className="text-slate mt-2 space-y-1 text-sm">
            <p className="text-basalt font-medium">{order.customer.fullName}</p>
            <p>
              <bdi dir="ltr">{order.customer.phone}</bdi> —{' '}
              <bdi dir="ltr">{order.customer.email}</bdi>
            </p>
            <p>
              {govName}
              {locale === 'ar' ? '، ' : ', '}
              {order.address.area} — {order.address.street}
            </p>
          </div>
        </div>

        <div className="py-6">
          <h2 className="text-basalt mb-3 text-sm font-semibold">{t('itemsSection')}</h2>
          <ul className="divide-hairline border-hairline divide-y border-y">
            {order.items.map((item) => (
              <li
                key={`${item.productSlug}:${item.variantId}`}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <p className="text-basalt font-medium">{item.name[locale]}</p>
                  <p className="text-slate text-xs">
                    {item.variantName[locale]} (<bdi dir="ltr">{item.sku}</bdi>) × {item.quantity}
                  </p>
                </div>
                <bdi dir="ltr" className="text-basalt font-semibold">
                  {formatJod(Number((item.unitPriceJod * item.quantity).toFixed(3)), locale)}
                </bdi>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-1.5 text-sm">
            <div className="text-slate flex items-center justify-between">
              <dt>{tChk('subtotal')}</dt>
              <dd>
                <bdi dir="ltr">{formatJod(order.subtotalJod, locale)}</bdi>
              </dd>
            </div>
            {order.discountJod > 0 ? (
              <div className="text-bronze flex items-center justify-between">
                <dt>{tChk('discount')}</dt>
                <dd>
                  <bdi dir="ltr">-{formatJod(order.discountJod, locale)}</bdi>
                </dd>
              </div>
            ) : null}
            <div className="text-slate flex items-center justify-between">
              <dt>{tChk('shipping')}</dt>
              <dd>
                <bdi dir="ltr">{formatJod(order.shippingJod, locale)}</bdi>
              </dd>
            </div>
            <div className="border-hairline text-basalt flex items-center justify-between border-t pt-2 text-base font-semibold">
              <dt>{tChk('total')}</dt>
              <dd>
                <bdi dir="ltr">{formatJod(order.totalJod, locale)}</bdi>
              </dd>
            </div>
          </dl>
        </div>

        <div className="no-print border-hairline border-t pt-6">
          <Link
            href="/catalog"
            className="bg-bronze hover:bg-bronze-hover inline-flex min-h-[48px] items-center justify-center px-6 py-3 text-sm font-medium text-white"
          >
            {t('continueShopping')}
          </Link>
        </div>
      </div>
    </div>
  );
}
