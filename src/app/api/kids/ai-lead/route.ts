import { handleKidsLandingLeadPost } from '@/lib/kids/landing-lead-handler';

export async function POST(request: Request): Promise<Response> {
  return handleKidsLandingLeadPost(request, {
    defaultCourseSlug: 'ai-for-kids',
    defaultLandingPage: '/kids/landing/ai-for-kids',
    submissionPrefix: 'ak',
  });
}
