'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import { useLocale, useTranslations } from 'next-intl';
import { Banknote, Check, Copy, CreditCard, Landmark, ShieldCheck, X } from 'lucide-react';
import { Link, useRouter, type AppLocale } from '@/i18n/routing';
import { formatJod } from '@/lib/format';
import { formatJordanMobileE164, isValidEmail, isValidJordanMobile } from '@/lib/validation';
import { getProductBySlug, getVariantOrDefault, getVariantPriceJod } from '@/data/catalog';
import { calculateShippingFeeJod, JORDAN_GOVERNORATES } from '@/data/governorates';
import { PROMO_CODES, useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';
import {
  GALLERY_EASE,
  PANEL_ENTER_TRANSITION,
  PANEL_EXIT_TRANSITION,
} from '@/components/ui/ShowroomMotion';
import type { DemoOrder } from '@/types/showroom';

const AMMAN_AREAS = [
  { ar: 'عبدون', en: 'Abdoun' },
  { ar: 'الصويفية', en: 'Sweifieh' },
  { ar: 'دابوق', en: 'Dabouq' },
  { ar: 'خلدا', en: 'Khalda' },
  { ar: 'جبل اللويبدة', en: 'Jabal Al-Weibdeh' },
  { ar: 'الشميساني', en: 'Shmeisani' },
];

function generateOrderTimestamp(): { orderNumber: string; createdAtIso: string } {
  const now = new Date();
  return {
    orderNumber: `QH-${String(now.getTime()).slice(-6)}`,
    createdAtIso: now.toISOString(),
  };
}

export function CheckoutView() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Checkout');
  const router = useRouter();
  const hydrated = useHasHydrated();

  const cart = useShowroomStore((s) => s.cart);
  const promoCode = useShowroomStore((s) => s.promoCode);
  const clearCart = useShowroomStore((s) => s.clearCart);
  const setLastOrder = useShowroomStore((s) => s.setLastOrder);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [governorateId, setGovernorateId] = useState('amman');
  const [area, setArea] = useState('');
  const [street, setStreet] = useState('');
  const [notes, setNotes] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'white_glove'>('standard');
  const [cliqRef, setCliqRef] = useState('QH-CLIQ-202600');
  const [copiedCliq, setCopiedCliq] = useState(false);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeCart = hydrated ? cart : [];
  const resolvedItems = activeCart
    .map((entry) => {
      const product = getProductBySlug(entry.productSlug);
      if (!product) return null;
      const variant = getVariantOrDefault(product, entry.variantId);
      const unitPriceJod = getVariantPriceJod(product, variant);
      return {
        productSlug: product.slug,
        variantId: variant.id,
        sku: variant.sku,
        name: product.name,
        variantName: variant.name,
        unitPriceJod,
        quantity: entry.quantity,
        thumbSrc: variant.thumbSrc,
        lineTotal: Number((unitPriceJod * entry.quantity).toFixed(3)),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const subtotal = Number(resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(3));
  const discountRate = promoCode && PROMO_CODES[promoCode] ? PROMO_CODES[promoCode]! : 0;
  const discount = Number((subtotal * discountRate).toFixed(3));
  const afterDiscount = Number(Math.max(0, subtotal - discount).toFixed(3));

  const selectedGov =
    JORDAN_GOVERNORATES.find((g) => g.id === governorateId) ?? JORDAN_GOVERNORATES[0]!;
  const effectiveDeliveryMethod =
    deliveryMethod === 'white_glove' && selectedGov.whiteGloveFeeJod === null
      ? 'standard'
      : deliveryMethod;

  const shippingFee = calculateShippingFeeJod({
    governorateId: selectedGov.id,
    deliveryMethod: effectiveDeliveryMethod,
    subtotalAfterDiscountJod: afterDiscount,
  });
  const totalJod = Number((afterDiscount + shippingFee).toFixed(3));

  if (hydrated && resolvedItems.length === 0) {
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
            {t('browseCatalog')}
          </Link>
        </div>
      </div>
    );
  }

  function validateStep1(): boolean {
    if (!fullName.trim()) {
      setErrorMsg(t('errName'));
      return false;
    }
    if (!isValidEmail(email)) {
      setErrorMsg(t('errEmail'));
      return false;
    }
    if (!isValidJordanMobile(phone)) {
      setErrorMsg(t('errPhone'));
      return false;
    }
    setErrorMsg(null);
    return true;
  }

  function validateStep2(): boolean {
    if (!area.trim()) {
      setErrorMsg(t('errArea'));
      return false;
    }
    if (!street.trim()) {
      setErrorMsg(t('errStreet'));
      return false;
    }
    setErrorMsg(null);
    return true;
  }

  function handleNext() {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
    else if (step === 3) {
      setErrorMsg(null);
      setCliqRef(`QH-CLIQ-${Math.floor(100000 + Math.random() * 900000)}`);
      setStep(4);
    }
  }

  function placeDemoOrder(method: 'cod' | 'cliq' | 'card_demo') {
    const meta = generateOrderTimestamp();
    const order: DemoOrder = {
      orderNumber: meta.orderNumber,
      createdAtIso: meta.createdAtIso,
      locale,
      items: resolvedItems.map(({ lineTotal: _lineTotal, ...rest }) => rest),
      subtotalJod: subtotal,
      discountJod: discount,
      promoCode: promoCode ?? undefined,
      shippingJod: shippingFee,
      totalJod,
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: formatJordanMobileE164(phone),
      },
      address: {
        governorateId: selectedGov.id,
        area: area.trim(),
        street: street.trim(),
        notes: notes.trim() || undefined,
      },
      deliveryMethod: effectiveDeliveryMethod,
      paymentMethod: method,
      cliqReference: method === 'cliq' ? cliqRef : undefined,
    };

    setCardModalOpen(false);
    setLastOrder(order);
    clearCart();
    router.push('/order-confirmation');
  }

  async function handleCopyCliq() {
    try {
      await navigator.clipboard.writeText(cliqRef);
      setCopiedCliq(true);
      setTimeout(() => setCopiedCliq(false), 2000);
    } catch {
      setCopiedCliq(false);
    }
  }

  const steps = [
    { num: 1 as const, label: t('step1') },
    { num: 2 as const, label: t('step2') },
    { num: 3 as const, label: t('step3') },
    { num: 4 as const, label: t('step4') },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-hairline border-b pb-6">
        <h1 className="font-display-title text-basalt text-3xl font-semibold sm:text-4xl">
          {t('title')}
        </h1>
        <p className="text-bronze mt-2 flex items-center gap-2 text-sm">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('demoNotice')}</span>
        </p>
      </div>

      {/* RTL-native 4-step indicator */}
      <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <li
              key={item.num}
              className={`flex min-h-[48px] items-center gap-2.5 border px-3 py-2 text-xs sm:text-sm ${
                isCurrent
                  ? 'border-bronze bg-chalk text-basalt font-semibold'
                  : isDone
                    ? 'border-bronze/40 bg-plinth text-bronze'
                    : 'border-hairline bg-plaster text-slate'
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center text-xs font-semibold ${
                  isCurrent || isDone ? 'bg-bronze text-white' : 'bg-hairline text-basalt'
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.num}
              </span>
              <span className="truncate">{item.label}</span>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="border-hairline bg-chalk overflow-x-clip border p-5 sm:p-8 lg:col-span-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: locale === 'ar' ? -14 : 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: locale === 'ar' ? 14 : -14 }}
              transition={{ duration: 0.28, ease: GALLERY_EASE }}
            >
              {step === 1 ? (
                <div className="space-y-4">
                  <h2 className="font-display-title text-basalt text-xl font-semibold">
                    {t('step1')}
                  </h2>
                  <div>
                    <label
                      htmlFor="chk-name"
                      className="text-basalt mb-1.5 block text-sm font-medium"
                    >
                      {t('fullNameLabel')}
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="border-hairline bg-plaster text-basalt min-h-[48px] w-full border px-3.5 text-base"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="chk-email"
                      className="text-basalt mb-1.5 block text-sm font-medium"
                    >
                      {t('emailLabel')}
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border-hairline bg-plaster text-basalt min-h-[48px] w-full border px-3.5 text-base"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="chk-phone"
                      className="text-basalt mb-1.5 block text-sm font-medium"
                    >
                      {t('phoneLabel')}
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      dir="ltr"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+962 79 000 0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="border-hairline bg-plaster text-basalt min-h-[48px] w-full border px-3.5 text-base"
                    />
                    <p className="text-slate mt-1 text-xs">{t('phoneHint')}</p>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-4">
                  <h2 className="font-display-title text-basalt text-xl font-semibold">
                    {t('step2')}
                  </h2>
                  <div>
                    <label
                      htmlFor="chk-gov"
                      className="text-basalt mb-1.5 block text-sm font-medium"
                    >
                      {t('governorateLabel')}
                    </label>
                    <select
                      id="chk-gov"
                      value={governorateId}
                      onChange={(e) => setGovernorateId(e.target.value)}
                      className="border-hairline bg-plaster text-basalt min-h-[48px] w-full border px-3.5 text-base"
                    >
                      {JORDAN_GOVERNORATES.map((gov) => (
                        <option key={gov.id} value={gov.id}>
                          {gov.name[locale]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="chk-area"
                      className="text-basalt mb-1.5 block text-sm font-medium"
                    >
                      {t('areaLabel')}
                    </label>
                    <input
                      id="chk-area"
                      type="text"
                      autoComplete="address-level2"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="border-hairline bg-plaster text-basalt min-h-[48px] w-full border px-3.5 text-base"
                    />
                    {governorateId === 'amman' ? (
                      <div className="mt-2 space-y-1">
                        <p className="text-slate text-xs">{t('areaQuickPicks')}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {AMMAN_AREAS.map((item) => (
                            <button
                              key={item.en}
                              type="button"
                              onClick={() => setArea(item[locale])}
                              className="border-hairline bg-plaster text-basalt hover:border-bronze min-h-[44px] border px-3 text-xs font-medium"
                            >
                              {item[locale]}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="chk-street"
                      className="text-basalt mb-1.5 block text-sm font-medium"
                    >
                      {t('streetLabel')}
                    </label>
                    <input
                      id="chk-street"
                      type="text"
                      autoComplete="street-address"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="border-hairline bg-plaster text-basalt min-h-[48px] w-full border px-3.5 text-base"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="chk-notes"
                      className="text-basalt mb-1.5 block text-sm font-medium"
                    >
                      {t('notesLabel')}
                    </label>
                    <input
                      id="chk-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="border-hairline bg-plaster text-basalt min-h-[48px] w-full border px-3.5 text-base"
                    />
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-4">
                  <h2 className="font-display-title text-basalt text-xl font-semibold">
                    {t('step3')}
                  </h2>

                  <label
                    className={`flex min-h-[48px] cursor-pointer items-start justify-between gap-4 border p-4 ${
                      effectiveDeliveryMethod === 'standard'
                        ? 'border-bronze bg-plinth'
                        : 'border-hairline bg-plaster'
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={effectiveDeliveryMethod === 'standard'}
                        onChange={() => setDeliveryMethod('standard')}
                        className="accent-bronze mt-1 h-5 w-5"
                      />
                      <span>
                        <span className="text-basalt block text-sm font-semibold">
                          {t('standardOptionTitle')}
                        </span>
                        <span className="text-slate mt-1 block text-xs">
                          {t('standardOptionDesc', { days: selectedGov.etaDays })}
                        </span>
                      </span>
                    </span>
                    <bdi dir="ltr" className="text-basalt shrink-0 text-sm font-semibold">
                      {formatJod(
                        calculateShippingFeeJod({
                          governorateId: selectedGov.id,
                          deliveryMethod: 'standard',
                          subtotalAfterDiscountJod: afterDiscount,
                        }),
                        locale,
                      )}
                    </bdi>
                  </label>

                  {selectedGov.whiteGloveFeeJod !== null ? (
                    <label
                      className={`flex min-h-[48px] cursor-pointer items-start justify-between gap-4 border p-4 ${
                        effectiveDeliveryMethod === 'white_glove'
                          ? 'border-bronze bg-plinth'
                          : 'border-hairline bg-plaster'
                      }`}
                    >
                      <span className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          checked={effectiveDeliveryMethod === 'white_glove'}
                          onChange={() => setDeliveryMethod('white_glove')}
                          className="accent-bronze mt-1 h-5 w-5"
                        />
                        <span>
                          <span className="text-basalt block text-sm font-semibold">
                            {t('whiteGloveOptionTitle')}
                          </span>
                          <span className="text-slate mt-1 block text-xs">
                            {t('whiteGloveOptionDesc', { days: selectedGov.etaDays })}
                          </span>
                        </span>
                      </span>
                      <bdi dir="ltr" className="text-basalt shrink-0 text-sm font-semibold">
                        {formatJod(selectedGov.whiteGloveFeeJod, locale)}
                      </bdi>
                    </label>
                  ) : null}
                </div>
              ) : null}

              {step === 4 ? (
                <div className="space-y-5">
                  <h2 className="font-display-title text-basalt text-xl font-semibold">
                    {t('step4')}
                  </h2>

                  {/* Cash on Delivery */}
                  <div className="border-hairline bg-plaster space-y-3 border p-5">
                    <div className="flex items-start gap-3">
                      <Banknote
                        className="text-bronze mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-basalt text-base font-semibold">
                          {t('paymentCodTitle')}
                        </h3>
                        <p className="text-slate mt-1 text-xs">{t('paymentCodDesc')}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => placeDemoOrder('cod')}
                      className="bg-bronze hover:bg-bronze-hover min-h-[48px] w-full px-5 py-3 text-sm font-medium text-white"
                    >
                      {t('confirmCodOrder')}
                    </button>
                  </div>

                  {/* CliQ Instant Transfer (Demo) */}
                  <div className="border-hairline bg-plaster space-y-3 border p-5">
                    <div className="flex items-start gap-3">
                      <Landmark
                        className="text-bronze mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-basalt text-base font-semibold">
                          {t('paymentCliqTitle')}
                        </h3>
                        <p className="text-slate mt-1 text-xs">{t('paymentCliqDesc')}</p>
                      </div>
                    </div>
                    <div className="border-hairline bg-chalk grid gap-2 border p-3.5 text-xs sm:grid-cols-2">
                      <div>
                        <p className="text-slate">{t('cliqAliasLabel')}</p>
                        <p className="text-basalt mt-0.5 font-semibold">
                          <bdi dir="ltr">QABAS.SHOWROOM.DEMO</bdi>
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-slate">{t('cliqRefLabel')}</p>
                          <p className="text-bronze mt-0.5 font-semibold">
                            <bdi dir="ltr">{cliqRef}</bdi>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopyCliq()}
                          className="border-hairline text-basalt hover:border-bronze inline-flex min-h-[44px] items-center gap-1.5 border px-3 text-xs font-medium"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{copiedCliq ? t('copiedRef') : t('copyRef')}</span>
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => placeDemoOrder('cliq')}
                      className="border-basalt bg-basalt hover:bg-timber min-h-[48px] w-full border px-5 py-3 text-sm font-medium text-white"
                    >
                      {t('confirmCliqOrder')}
                    </button>
                  </div>

                  {/* Pay by Card (Demo) Button - ZERO card input fields */}
                  <div className="border-hairline bg-chalk border p-5">
                    <button
                      type="button"
                      onClick={() => setCardModalOpen(true)}
                      className="border-hairline bg-plaster text-basalt hover:border-bronze flex min-h-[48px] w-full items-center justify-center gap-2 border px-5 py-3 text-sm font-medium transition-colors"
                    >
                      <CreditCard className="text-bronze h-4 w-4" aria-hidden="true" />
                      <span>{t('payByCardDemoButton')}</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>

          {errorMsg ? (
            <p role="alert" className="mt-4 text-sm font-medium text-red-700">
              {errorMsg}
            </p>
          ) : null}

          <div className="border-hairline mt-6 flex items-center justify-between gap-3 border-t pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s));
                }}
                className="border-hairline bg-plaster text-basalt hover:border-bronze min-h-[48px] border px-5 py-2.5 text-sm font-medium"
              >
                {t('prevStep')}
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="bg-bronze hover:bg-bronze-hover min-h-[48px] px-6 py-2.5 text-sm font-medium text-white"
              >
                {t('nextStep')}
              </button>
            ) : null}
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="border-hairline bg-chalk sticky top-24 border p-6">
            <h2 className="font-display-title border-hairline text-basalt border-b pb-3 text-lg font-semibold">
              {t('summaryTitle')}
            </h2>

            <ul className="divide-hairline divide-y">
              {resolvedItems.map((item) => (
                <li key={`${item.productSlug}:${item.variantId}`} className="flex gap-3 py-3">
                  <img
                    src={item.thumbSrc}
                    alt={item.name[locale]}
                    width={56}
                    height={67}
                    className="border-hairline bg-plinth h-16 w-14 shrink-0 border object-cover"
                  />
                  <div className="flex flex-1 items-start justify-between gap-2 text-xs sm:text-sm">
                    <div>
                      <p className="text-basalt font-medium">{item.name[locale]}</p>
                      <p className="text-slate text-xs">
                        {item.variantName[locale]} × {item.quantity}
                      </p>
                    </div>
                    <bdi dir="ltr" className="text-basalt font-semibold">
                      {formatJod(item.lineTotal, locale)}
                    </bdi>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="border-hairline mt-3 space-y-2 border-t pt-4 text-sm">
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
              <div className="text-slate flex items-center justify-between">
                <dt>
                  {t('shipping')} ({selectedGov.name[locale]})
                </dt>
                <dd>
                  <bdi dir="ltr">{formatJod(shippingFee, locale)}</bdi>
                </dd>
              </div>
              <div className="border-hairline text-basalt flex items-center justify-between border-t pt-2 text-base font-semibold">
                <dt>{t('total')}</dt>
                <dd>
                  <bdi dir="ltr">{formatJod(totalJod, locale)}</bdi>
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      {/* Test-Mode Card Simulation Dialog (ZERO card input fields) */}
      <Dialog.Root open={cardModalOpen} onOpenChange={setCardModalOpen}>
        <AnimatePresence>
          {cardModalOpen ? (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={PANEL_EXIT_TRANSITION}
                  className="bg-basalt/50 fixed inset-0 z-50 backdrop-blur-[2px]"
                />
              </Dialog.Overlay>
              <Dialog.Content asChild forceMount>
                <motion.div
                  dir={locale === 'ar' ? 'rtl' : 'ltr'}
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 8 }}
                  transition={PANEL_ENTER_TRANSITION}
                  className="border-hairline bg-chalk fixed inset-x-4 top-1/2 z-50 mx-auto max-w-md -translate-y-1/2 border p-6 shadow-2xl outline-none"
                >
                  <div className="border-hairline flex items-center justify-between border-b pb-3">
                    <Dialog.Title className="font-display-title text-basalt text-lg font-semibold">
                      {t('cardDemoTitle')}
                    </Dialog.Title>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label={t('cardDemoCancel')}
                        className="border-hairline text-basalt hover:border-bronze inline-flex min-h-[44px] min-w-[44px] items-center justify-center border transition-colors"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>
                  <p className="text-slate mt-4 text-sm">{t('cardDemoBody')}</p>
                  <div className="mt-6 flex flex-col gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => placeDemoOrder('card_demo')}
                      className="bg-bronze hover:bg-bronze-hover min-h-[48px] px-5 py-3 text-sm font-medium text-white transition-colors"
                    >
                      {t('cardDemoConfirm')}
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => setCardModalOpen(false)}
                      className="border-hairline bg-plaster text-basalt hover:border-bronze min-h-[44px] border px-5 py-2.5 text-sm font-medium transition-colors"
                    >
                      {t('cardDemoCancel')}
                    </button>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          ) : null}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  );
}
