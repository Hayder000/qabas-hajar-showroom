import type { AppLocale } from '@/i18n/routing';

export type Locale = AppLocale;
export type CategoryId = 'seating' | 'tables' | 'storage' | 'lighting';
export type MaterialId = 'wood' | 'stone' | 'leather' | 'metal' | 'glass';
export type ColorFamily = 'walnut' | 'oak' | 'charcoal' | 'stone' | 'cognac' | 'brass';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: LocalizedText;
  swatchHex: string;
  colorFamily: ColorFamily;
  posterSrc: string;
  thumbSrc: string;
  tintHex: string;
  metalHex?: string;
  roughnessMul: number;
  inStock: boolean;
  priceDeltaJod?: number;
}

export interface DimensionHotspot {
  id: string;
  axis: 'width' | 'depth' | 'height';
  label: LocalizedText;
  valueCm: number;
  position: string;
  normal: string;
}

export interface Product {
  id: string;
  slug: string;
  polyHavenSlug?: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  category: CategoryId;
  materials: MaterialId[];
  priceJod: number;
  dimensionsCm: { width: number; depth: number; height: number };
  weightKg: number;
  leadTimeDays: { amman: number; governorates: number };
  warrantyYears: number;
  featured: boolean;
  isNew: boolean;
  modelSrc: string;
  modelSizeKb: number;
  hotspots: DimensionHotspot[];
  variants: ProductVariant[];
  specs: Array<{ label: LocalizedText; value: LocalizedText }>;
}

export interface GovernorateShipping {
  id: string;
  name: LocalizedText;
  standardFeeJod: number;
  whiteGloveFeeJod: number | null;
  etaDays: string;
}

export interface SeededReview {
  id: string;
  productSlug: string;
  author: LocalizedText;
  city: LocalizedText;
  rating: 4 | 5;
  dateIso: string;
  comment: LocalizedText;
}

export interface LifestyleRoom {
  id: string;
  neighborhood: LocalizedText;
  title: LocalizedText;
  caption: LocalizedText;
  imageSrc: string;
  featuredSlugs: string[];
}

export interface CartItem {
  productSlug: string;
  variantId: string;
  quantity: number;
}

export interface DemoOrder {
  orderNumber: string;
  createdAtIso: string;
  locale: Locale;
  items: Array<{
    productSlug: string;
    variantId: string;
    sku: string;
    name: LocalizedText;
    variantName: LocalizedText;
    unitPriceJod: number;
    quantity: number;
    thumbSrc: string;
  }>;
  subtotalJod: number;
  discountJod: number;
  promoCode?: string;
  shippingJod: number;
  totalJod: number;
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
  address: {
    governorateId: string;
    area: string;
    street: string;
    notes?: string;
  };
  deliveryMethod: 'standard' | 'white_glove';
  paymentMethod: 'cod' | 'cliq' | 'card_demo';
  cliqReference?: string;
}
