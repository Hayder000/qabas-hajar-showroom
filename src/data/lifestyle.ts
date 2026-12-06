import type { LifestyleRoom } from '@/types/showroom';

export const LIFESTYLE_ROOMS: LifestyleRoom[] = [
  {
    id: 'abdoun-salon',
    neighborhood: { ar: 'عبدون، عمّان', en: 'Abdoun, Amman' },
    title: { ar: 'صالون هادئ بالبلوط والحجر', en: 'Quiet Oak & Linen Salon' },
    caption: {
      ar: 'تنسيق يجمع دفء خشب البلوط الطبيعي مع ملمس الجدران الكلسية وإضاءة مسائية هادئة.',
      en: 'Natural oak joinery layered against lime-washed plaster and soft botanical textures.',
    },
    imageSrc: '/images/lifestyle/lifestyle-04.webp',
    featuredSlugs: ['modern_arm_chair_01', 'modern_wooden_cabinet', 'ajloun_stone_table_lamp'],
  },
  {
    id: 'weibdeh-dining',
    neighborhood: { ar: 'جبل اللويبدة، عمّان', en: 'Jabal Al-Weibdeh, Amman' },
    title: { ar: 'غرفة طعام مشرقة بالخشب المصمت', en: 'Sunlit Solid-Timber Dining' },
    caption: {
      ar: 'طاولات ومقاعد بأرجل مائلة تسمح بمرور الضوء الطبيعي عبر الواجهات الزجاجية الواسعة.',
      en: 'Tapered oak legs and suspended matte hoods framing an airy architectural dining bay.',
    },
    imageSrc: '/images/lifestyle/lifestyle-03.webp',
    featuredSlugs: ['dining_chair_02', 'modern_ceiling_lamp_01', 'steel_frame_shelves_03'],
  },
  {
    id: 'dabouq-lounge',
    neighborhood: { ar: 'دابوق، عمّان', en: 'Dabouq, Amman' },
    title: { ar: 'توازن الرخام الداكن والإضاءة الخطية', en: 'Sculpted Stone & Linear Bronze' },
    caption: {
      ar: 'تجربة مسائية تبرز انعكاس النحاس المعتّق والرخام العاكس للضوء.',
      en: 'An evening seating gallery pairing stone surfaces with warm brass floor and ceiling luminaires.',
    },
    imageSrc: '/images/lifestyle/lifestyle-13.webp',
    featuredSlugs: ['noor_linear_pendant', 'modern_coffee_table_02', 'Ottoman_01'],
  },
  {
    id: 'shmeisani-study',
    neighborhood: { ar: 'الشميساني، عمّان', en: 'Shmeisani, Amman' },
    title: { ar: 'ركن مطالعة وإضاءة دافئة', en: 'Evening Study & Timber Corner' },
    caption: {
      ar: 'قطع جلدية دافئة مع إضاءة قوسية مركزة لهدوء ساعات المساء.',
      en: 'Anchored by oiled leather upholstery and directional bronze lighting against vertical wood slats.',
    },
    imageSrc: '/images/lifestyle/lifestyle-14.webp',
    featuredSlugs: ['mid_century_lounge_chair', 'qabas_arc_floor_lamp', 'side_table_01'],
  },
];

export const CRAFT_GALLERY_PHOTOS = {
  joinery: '/images/lifestyle/lifestyle-10.webp',
  lighting: '/images/lifestyle/lifestyle-16.webp',
  showroom: '/images/lifestyle/lifestyle-06.webp',
  minimalLiving: '/images/lifestyle/lifestyle-05.webp',
} as const;
