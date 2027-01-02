import { TELECOM_WHATSAPP_NUMBER } from './telecom-landing';

export type AiLabKind = 'butterfly' | 'leaf';

export interface AiLabPicture {
  readonly id: string;
  readonly kind: AiLabKind;
  readonly name: string;
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly turn: number;
}

export const AI_LANDING_ASSETS_BASE = '/kids/landing-ai';

export const AI_LAB_TRAINING_BUTTERFLIES = [
  { id: 'bfly-train-1', src: `${AI_LANDING_ASSETS_BASE}/lab-butterfly-1.webp`, width: 128, height: 112 },
  { id: 'bfly-train-2', src: `${AI_LANDING_ASSETS_BASE}/lab-butterfly-2.webp`, width: 128, height: 112 },
  { id: 'bfly-train-3', src: `${AI_LANDING_ASSETS_BASE}/lab-butterfly-3.webp`, width: 128, height: 112 },
] as const;

export const AI_LAB_TRAINING_LEAVES = [
  { id: 'leaf-train-1', src: `${AI_LANDING_ASSETS_BASE}/lab-leaf-1.webp`, width: 128, height: 112 },
  { id: 'leaf-train-2', src: `${AI_LANDING_ASSETS_BASE}/lab-leaf-2.webp`, width: 128, height: 112 },
  { id: 'leaf-train-3', src: `${AI_LANDING_ASSETS_BASE}/lab-leaf-3.webp`, width: 128, height: 112 },
] as const;

export const AI_LAB_PICTURES: readonly AiLabPicture[] = [
  {
    id: 'bfly-big',
    kind: 'butterfly',
    name: 'فراشة',
    src: `${AI_LANDING_ASSETS_BASE}/lab-butterfly-big.webp`,
    width: 369,
    height: 284,
    turn: 0,
  },
  {
    id: 'leaf-1',
    kind: 'leaf',
    name: 'ورقة',
    src: `${AI_LANDING_ASSETS_BASE}/lab-leaf-3.webp`,
    width: 256,
    height: 224,
    turn: 70,
  },
  {
    id: 'bfly-1',
    kind: 'butterfly',
    name: 'فراشة',
    src: `${AI_LANDING_ASSETS_BASE}/lab-butterfly-3.webp`,
    width: 256,
    height: 224,
    turn: -20,
  },
  {
    id: 'leaf-2',
    kind: 'leaf',
    name: 'ورقة',
    src: `${AI_LANDING_ASSETS_BASE}/lab-leaf-2.webp`,
    width: 256,
    height: 224,
    turn: 35,
  },
];

export const AI_LAB_THINKING_MS = 1500;

export function nextAiLabPictureIndex(currentIndex: number): number {
  if (AI_LAB_PICTURES.length === 0) return 0;
  const safeCurrent = Number.isInteger(currentIndex) && currentIndex >= 0 ? currentIndex : 0;
  return (safeCurrent + 1) % AI_LAB_PICTURES.length;
}

export function normalizeArabicDigits(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0));
}

export function normalizeLandingPhone(raw: string): string {
  return normalizeArabicDigits(raw)
    .replace(/[\s()-]/g, '')
    .replace(/^00/, '+');
}

export function formatChildAgeLabel(childName: string, age: number): string {
  const unit = age === 11 || age === 12 ? 'سنة' : 'سنوات';
  return `${childName.trim()} (${age} ${unit})`;
}

const DEFAULT_AI_SITE_URL = 'https://kids.my-communication.com';

export function buildAiWhatsAppHref(options?: {
  pagePath?: string;
  customMessage?: string;
  siteUrl?: string;
}): string {
  const baseOrigin = (options?.siteUrl || DEFAULT_AI_SITE_URL).replace(/\/+$/, '');
  const cleanPath = options?.pagePath?.startsWith('/')
    ? options.pagePath
    : '/kids/landing/ai-for-kids';
  const pageUrl = `${baseOrigin}${cleanPath}`;
  const text =
    options?.customMessage?.trim() ||
    [
      'أهلًا يا أبطال اتصالاتي! 👋🤖',
      'أتواصل معكم من صفحة: كورس الذكاء الاصطناعي للأطفال (من 6 إلى 12 سنة)',
      'حاب أعرف تفاصيل أكثر عن الكورس والمواعيد!',
      pageUrl,
    ].join('\n');

  return `https://wa.me/${TELECOM_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
