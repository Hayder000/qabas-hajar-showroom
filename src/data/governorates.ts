import type { GovernorateShipping } from '@/types/showroom';

export const FREE_SHIPPING_THRESHOLD_JOD = 250.0;

export const JORDAN_GOVERNORATES: GovernorateShipping[] = [
  {
    id: 'amman',
    name: { ar: 'عمّان', en: 'Amman' },
    standardFeeJod: 8.0,
    whiteGloveFeeJod: 18.0,
    etaDays: '1–2',
  },
  {
    id: 'zarqa',
    name: { ar: 'الزرقاء', en: 'Zarqa' },
    standardFeeJod: 10.0,
    whiteGloveFeeJod: 22.0,
    etaDays: '2–3',
  },
  {
    id: 'balqa',
    name: { ar: 'البلقاء (السلط)', en: 'Balqa (Al-Salt)' },
    standardFeeJod: 12.0,
    whiteGloveFeeJod: 24.0,
    etaDays: '2–3',
  },
  {
    id: 'madaba',
    name: { ar: 'مأدبا', en: 'Madaba' },
    standardFeeJod: 12.0,
    whiteGloveFeeJod: 24.0,
    etaDays: '2–3',
  },
  {
    id: 'irbid',
    name: { ar: 'إربد', en: 'Irbid' },
    standardFeeJod: 15.0,
    whiteGloveFeeJod: 30.0,
    etaDays: '2–4',
  },
  {
    id: 'jerash',
    name: { ar: 'جرش', en: 'Jerash' },
    standardFeeJod: 14.0,
    whiteGloveFeeJod: 28.0,
    etaDays: '2–4',
  },
  {
    id: 'ajloun',
    name: { ar: 'عجلون', en: 'Ajloun' },
    standardFeeJod: 16.0,
    whiteGloveFeeJod: null,
    etaDays: '3–4',
  },
  {
    id: 'mafraq',
    name: { ar: 'المفرق', en: 'Mafraq' },
    standardFeeJod: 16.0,
    whiteGloveFeeJod: null,
    etaDays: '3–4',
  },
  {
    id: 'karak',
    name: { ar: 'الكرك', en: 'Karak' },
    standardFeeJod: 18.0,
    whiteGloveFeeJod: null,
    etaDays: '3–5',
  },
  {
    id: 'tafilah',
    name: { ar: 'الطفيلة', en: 'Tafilah' },
    standardFeeJod: 20.0,
    whiteGloveFeeJod: null,
    etaDays: '3–5',
  },
  {
    id: 'maan',
    name: { ar: 'معان', en: "Ma'an" },
    standardFeeJod: 22.0,
    whiteGloveFeeJod: null,
    etaDays: '4–5',
  },
  {
    id: 'aqaba',
    name: { ar: 'العقبة', en: 'Aqaba' },
    standardFeeJod: 24.0,
    whiteGloveFeeJod: 42.0,
    etaDays: '3–5',
  },
];

export function calculateShippingFeeJod({
  governorateId,
  deliveryMethod,
  subtotalAfterDiscountJod,
}: {
  governorateId: string;
  deliveryMethod: 'standard' | 'white_glove';
  subtotalAfterDiscountJod: number;
}): number {
  const gov =
    JORDAN_GOVERNORATES.find((item) => item.id === governorateId) ?? JORDAN_GOVERNORATES[0]!;
  if (deliveryMethod === 'white_glove') {
    if (gov.whiteGloveFeeJod !== null) {
      return gov.whiteGloveFeeJod;
    }
    return gov.standardFeeJod;
  }
  if (subtotalAfterDiscountJod >= FREE_SHIPPING_THRESHOLD_JOD) {
    return 0.0;
  }
  return gov.standardFeeJod;
}
