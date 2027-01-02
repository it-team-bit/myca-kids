import crypto from 'node:crypto';
import { refuseSessionPost } from '@/lib/api/session-origin';
import {
  buildTelecomFormSubmission,
  mycaFormsConfigFromEnv,
  pushTelecomLeadToForm,
  telecomLeadRequestSchema,
  type TelecomLeadRequest,
} from './telecom-lead';

function jsonError(status: number, code: string, message: string): Response {
  return Response.json({ success: false, message, data: { code } }, { status });
}

export interface KidsLandingLeadHandlerOptions {
  defaultCourseSlug: string;
  defaultLandingPage: string;
  submissionPrefix: string;
  fetchImpl?: typeof fetch;
  minimumSubmitSeconds?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  env?: Record<string, string | undefined>;
}

function leadMeta(input: TelecomLeadRequest, fallbackLandingPage: string): Record<string, string> {
  const meta: Record<string, string> = {
    landing_page: input.landingPage || fallbackLandingPage,
  };
  if (input.utmSource) meta.utm_source = input.utmSource;
  if (input.utmMedium) meta.utm_medium = input.utmMedium;
  if (input.utmCampaign) meta.utm_campaign = input.utmCampaign;
  return meta;
}

export async function handleKidsLandingLeadPost(
  request: Request,
  options: KidsLandingLeadHandlerOptions,
): Promise<Response> {
  const refusal = refuseSessionPost(request.headers);
  if (refusal) return jsonError(refusal.status, refusal.code, refusal.message);

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError(400, 'ValidationError', 'Invalid request body');
  }

  const normalizedInput =
    rawBody && typeof rawBody === 'object'
      ? {
          courseSlug: options.defaultCourseSlug,
          landingPage: options.defaultLandingPage,
          ...(rawBody as Record<string, unknown>),
        }
      : rawBody;

  const parsed = telecomLeadRequestSchema.safeParse(normalizedInput);
  if (!parsed.success) {
    return jsonError(422, 'ValidationError', 'Invalid registration fields');
  }

  const submissionId = `${options.submissionPrefix}_${crypto.randomUUID()}`;

  if (parsed.data.website.trim().length > 0) {
    return Response.json({ ok: true, submissionId, synced: false, reason: 'honeypot' });
  }

  const result = await pushTelecomLeadToForm({
    ...mycaFormsConfigFromEnv(options.env),
    data: buildTelecomFormSubmission(parsed.data),
    meta: leadMeta(parsed.data, options.defaultLandingPage),
    fetchImpl: options.fetchImpl,
    minimumSubmitSeconds: options.minimumSubmitSeconds,
    now: options.now,
    sleep: options.sleep,
  });

  return Response.json({
    ok: true,
    submissionId,
    synced: result.synced,
    ...(result.reason ? { reason: result.reason } : {}),
  });
}
