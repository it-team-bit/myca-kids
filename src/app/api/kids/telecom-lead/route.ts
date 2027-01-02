import { handleKidsLandingLeadPost } from '@/lib/kids/landing-lead-handler';

export async function POST(request: Request): Promise<Response> {
  return handleKidsLandingLeadPost(request, {
    defaultCourseSlug: 'telecom-for-kids',
    defaultLandingPage: '/kids/landing/telecom',
    submissionPrefix: 'tk',
  });
}
