import type { Metadata } from 'next';
import { DEFAULT_TELECOM_COURSE_OFFER } from '@/components/kids/landing/telecom/TelecomCourseOffer';
import { TelecomHomeLandingPage } from '@/components/kids/landing/telecom/TelecomHomeLandingPage';
import { loadKidsLandingCourseOffer } from '@/lib/kids/landing-course.server';
import { telecomLandingMessages as m } from '@/lib/kids/messages/telecom-landing';
import { kidsPageMetadata } from '@/lib/kids/seo';

export const metadata: Metadata = {
  ...kidsPageMetadata('/landing/telecom', m.home.metaTitle),
  description: m.home.metaDescription,
};

export default async function KidsTelecomLandingHomeRoute() {
  const course = await loadKidsLandingCourseOffer({
    envSlug: process.env.NEXT_PUBLIC_KIDS_TELECOM_COURSE_SLUG,
    fallback: DEFAULT_TELECOM_COURSE_OFFER,
  });
  return <TelecomHomeLandingPage course={course} />;
}
