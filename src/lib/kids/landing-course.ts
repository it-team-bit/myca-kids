import type { Money } from '@/lib/api';

export interface KidsLandingCourseOffer {
  id: string | null;
  slug: string;
  title: string;
  price: Money;
  thumbnailUrl: string | null;
  isEnrollmentOpen: boolean;
}

export interface RawCourseRecord {
  id: string | number;
  slug: string;
  title: string;
  price: Money;
  thumbnailUrl: string | null;
  isEnrollmentOpen?: boolean;
}

export const DEFAULT_AI_COURSE_SLUG = 'ai-for-kids';

export const DEFAULT_AI_COURSE_OFFER: KidsLandingCourseOffer = {
  id: null,
  slug: DEFAULT_AI_COURSE_SLUG,
  title: 'كورس الذكاء الاصطناعي المتكامل للأطفال',
  price: { amount: 9900, currency: 'USD' },
  thumbnailUrl: null,
  isEnrollmentOpen: true,
};

export function resolveLandingCourseSlug(envSlug: string | undefined, fallbackSlug: string): string {
  const trimmed = envSlug?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallbackSlug;
}

export function mapCourseToLandingOffer(
  course: RawCourseRecord | null,
  fallback: KidsLandingCourseOffer,
): KidsLandingCourseOffer {
  if (!course) return fallback;

  return {
    id: String(course.id),
    slug: course.slug,
    title: course.title,
    price: course.price,
    thumbnailUrl: course.thumbnailUrl,
    isEnrollmentOpen: course.isEnrollmentOpen !== false,
  };
}
