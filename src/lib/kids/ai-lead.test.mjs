import assert from 'node:assert/strict';
import test from 'node:test';
import { registerTsResolver } from '../../../scripts/test-ts-resolver.mjs';

const tsHooks = registerTsResolver();

test.after(() => {
  tsHooks.deregister();
});

const { handleKidsLandingLeadPost } = await import('./landing-lead-handler.ts');

function makeSameOriginRequest(body) {
  return new Request('https://kids.my-communication.com/api/kids/ai-lead', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://kids.my-communication.com',
      Host: 'kids.my-communication.com',
      'Sec-Fetch-Site': 'same-origin',
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function validAiLeadBody(overrides = {}) {
  return {
    parentName: 'سارة العتيبي',
    email: 'Sara@Example.com',
    phone: '+966551234567',
    childName: 'ليان',
    childAge: 9,
    courseSlug: 'ai-for-kids',
    courseTitle: 'كورس الذكاء الاصطناعي المتكامل للأطفال',
    contactConsent: true,
    landingPage: '/kids/landing/ai-for-kids',
    utmSource: 'meta',
    utmMedium: 'cpc',
    utmCampaign: 'kids-ai-launch',
    website: '',
    ...overrides,
  };
}

test('handleKidsLandingLeadPost forwards AI lead to Form #21 with course_slug ai-for-kids and UTM meta', async () => {
  const calls = [];
  const token = Buffer.from('21|1700000000|1700000000|sig').toString('base64');
  const fakeFetch = async (url, init) => {
    calls.push({ url: String(url), method: init?.method, body: init?.body ? JSON.parse(String(init.body)) : null });
    if (init?.method === 'GET') {
      return new Response(JSON.stringify({ data: { form_token: token } }), { status: 200 });
    }
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  };

  const response = await handleKidsLandingLeadPost(makeSameOriginRequest(validAiLeadBody()), {
    defaultCourseSlug: 'ai-for-kids',
    defaultLandingPage: '/kids/landing/ai-for-kids',
    submissionPrefix: 'ak',
    fetchImpl: fakeFetch,
    now: () => 1700000005000,
    sleep: async () => undefined,
    env: {},
  });

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.synced, true);
  assert.match(body.submissionId, /^ak_/);

  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, 'https://my-communication.com/api/v1/forms/21');
  assert.equal(calls[1].url, 'https://my-communication.com/api/v1/forms/21/submit');
  assert.equal(calls[1].body.data.course_slug, 'ai-for-kids');
  assert.equal(calls[1].body.data.email, 'sara@example.com');
  assert.equal(calls[1].body.data.contact_consent, true);
  assert.equal(calls[1].body.meta.landing_page, '/kids/landing/ai-for-kids');
  assert.equal(calls[1].body.meta.utm_source, 'meta');
  assert.equal(calls[1].body.meta.utm_campaign, 'kids-ai-launch');
});

test('handleKidsLandingLeadPost rejects cross-origin requests', async () => {
  const crossOrigin = new Request('https://kids.my-communication.com/api/kids/ai-lead', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://evil.example',
      Host: 'kids.my-communication.com',
      'Sec-Fetch-Site': 'cross-site',
    },
    body: JSON.stringify(validAiLeadBody()),
  });

  const response = await handleKidsLandingLeadPost(crossOrigin, {
    defaultCourseSlug: 'ai-for-kids',
    defaultLandingPage: '/kids/landing/ai-for-kids',
    submissionPrefix: 'ak',
  });

  assert.equal(response.status, 403);
});

test('handleKidsLandingLeadPost rejects invalid payload with 422', async () => {
  const response = await handleKidsLandingLeadPost(
    makeSameOriginRequest(validAiLeadBody({ email: 'not-an-email', childAge: 18 })),
    {
      defaultCourseSlug: 'ai-for-kids',
      defaultLandingPage: '/kids/landing/ai-for-kids',
      submissionPrefix: 'ak',
    },
  );

  assert.equal(response.status, 422);
});

test('handleKidsLandingLeadPost short-circuits honeypot submissions without calling upstream', async () => {
  let called = false;
  const response = await handleKidsLandingLeadPost(
    makeSameOriginRequest(validAiLeadBody({ website: 'https://spam.example' })),
    {
      defaultCourseSlug: 'ai-for-kids',
      defaultLandingPage: '/kids/landing/ai-for-kids',
      submissionPrefix: 'ak',
      fetchImpl: async () => {
        called = true;
        return new Response('{}', { status: 200 });
      },
    },
  );

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.synced, false);
  assert.equal(body.reason, 'honeypot');
  assert.equal(called, false);
});
