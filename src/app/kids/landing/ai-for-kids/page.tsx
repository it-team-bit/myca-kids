import type { Metadata } from 'next';
import { AiHomeLandingPage } from '@/components/kids/landing/ai-for-kids/AiHomeLandingPage';
import { DEFAULT_AI_COURSE_OFFER } from '@/lib/kids/landing-course';
import { loadKidsLandingCourseOffer } from '@/lib/kids/landing-course.server';
import { aiLandingMessages as m } from '@/lib/kids/messages/ai-landing';
import { kidsPageMetadata } from '@/lib/kids/seo';

export const metadata: Metadata = {
  ...kidsPageMetadata('/landing/ai-for-kids', m.meta.title),
  description: m.meta.description,
};

export default async function KidsAiLandingRoute() {
  const course = await loadKidsLandingCourseOffer({
    envSlug: process.env.NEXT_PUBLIC_KIDS_AI_COURSE_SLUG,
    fallback: DEFAULT_AI_COURSE_OFFER,
  });
  return <AiHomeLandingPage course={course} />;
}
