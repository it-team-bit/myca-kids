import 'server-only';
import { getCourse } from '@/lib/api';
import { serverHttp } from '@/lib/api/http.server';
import {
  mapCourseToLandingOffer,
  resolveLandingCourseSlug,
  type KidsLandingCourseOffer,
} from './landing-course';

export async function loadKidsLandingCourseOffer(params: {
  envSlug?: string;
  fallback: KidsLandingCourseOffer;
}): Promise<KidsLandingCourseOffer> {
  const slug = resolveLandingCourseSlug(params.envSlug, params.fallback.slug);
  const course = await getCourse(serverHttp, slug).catch(() => null);
  return mapCourseToLandingOffer(course, params.fallback);
}
