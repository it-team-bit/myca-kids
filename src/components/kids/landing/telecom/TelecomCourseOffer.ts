import type { KidsLandingCourseOffer } from '@/lib/kids/landing-course';

export type TelecomCourseOffer = KidsLandingCourseOffer;

export const DEFAULT_TELECOM_COURSE_SLUG = 'telecom-for-kids';

export const DEFAULT_TELECOM_COURSE_OFFER: TelecomCourseOffer = {
  id: null,
  slug: DEFAULT_TELECOM_COURSE_SLUG,
  title: 'كورس الاتصالات المتكاملة للأطفال',
  price: { amount: 9900, currency: 'USD' },
  thumbnailUrl: null,
  isEnrollmentOpen: true,
};
