import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import test from 'node:test';

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && !/\.(ts|mjs|js|json)$/.test(specifier)) {
      return nextResolve(`${new URL(specifier, context.parentURL).href}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});

test.after(() => hooks.deregister());

const {
  AI_LAB_PICTURES,
  AI_LAB_TRAINING_BUTTERFLIES,
  AI_LAB_TRAINING_LEAVES,
  buildAiWhatsAppHref,
  formatChildAgeLabel,
  nextAiLabPictureIndex,
  normalizeArabicDigits,
  normalizeLandingPhone,
} = await import('./ai-landing.ts');
const { kidsAiLandingHref } = await import('./routing.ts');
const { isLandingPath } = await import('../../components/popups/isLandingPath.ts');
const { aiLandingMessages } = await import('./messages/ai-landing.ts');

test('kidsAiLandingHref resolves to /kids/landing/ai-for-kids and is recognized as a landing path', () => {
  const href = kidsAiLandingHref();
  assert.equal(href, '/kids/landing/ai-for-kids');
  assert.equal(isLandingPath(href), true);
});

test('nextAiLabPictureIndex cycles cleanly through all lab pictures and guards invalid indices', () => {
  assert.equal(AI_LAB_PICTURES.length, 4);
  assert.equal(nextAiLabPictureIndex(0), 1);
  assert.equal(nextAiLabPictureIndex(1), 2);
  assert.equal(nextAiLabPictureIndex(2), 3);
  assert.equal(nextAiLabPictureIndex(3), 0);
  assert.equal(nextAiLabPictureIndex(-5), 1);
  assert.equal(nextAiLabPictureIndex(Number.NaN), 1);
});

test('normalizeArabicDigits and normalizeLandingPhone normalize Eastern Arabic numerals and 00 prefix', () => {
  assert.equal(normalizeArabicDigits('٠٥١٢٣٤٥٦٧٨'), '0512345678');
  assert.equal(normalizeLandingPhone('00966 55 (123)-4567'), '+966551234567');
  assert.equal(normalizeLandingPhone('+٩٦٦ ٥٥ ١٢٣ ٤٥٦٧'), '+966551234567');
});

test('formatChildAgeLabel formats Arabic pluralization for ages 6 to 12', () => {
  assert.equal(formatChildAgeLabel(' ليان ', 8), 'ليان (8 سنوات)');
  assert.equal(formatChildAgeLabel('عمر', 10), 'عمر (10 سنوات)');
  assert.equal(formatChildAgeLabel('سارة', 11), 'سارة (11 سنة)');
  assert.equal(formatChildAgeLabel('أحمد', 12), 'أحمد (12 سنة)');
});

test('buildAiWhatsAppHref creates a safe wa.me link with AI course context', () => {
  const href = buildAiWhatsAppHref({ pagePath: '/kids/landing/ai-for-kids' });
  assert.match(href, /^https:\/\/wa\.me\/962797435966\?text=/);
  const decoded = decodeURIComponent(href.split('?text=')[1] ?? '');
  assert.match(decoded, /الذكاء الاصطناعي للأطفال/);
  assert.match(decoded, /https:\/\/kids\.my-communication\.com\/kids\/landing\/ai-for-kids/);
});

test('all extracted AI landing WebP assets exist on disk and stay under 200KB', () => {
  const publicDir = path.resolve('public/kids/landing-ai');
  const referencedPaths = new Set([
    ...AI_LAB_PICTURES.map((p) => p.src),
    ...AI_LAB_TRAINING_BUTTERFLIES.map((p) => p.src),
    ...AI_LAB_TRAINING_LEAVES.map((p) => p.src),
    '/kids/landing-ai/hero-plate.webp',
    '/kids/landing-ai/hero-brain.webp',
    '/kids/landing-ai/hero-bubble-cat.webp',
    '/kids/landing-ai/hero-bubble-butterfly.webp',
    '/kids/landing-ai/hero-bubble-leaf.webp',
    '/kids/landing-ai/hero-desk.webp',
    '/kids/landing-ai/hero-robot.webp',
    '/kids/landing-ai/hero-scanner.webp',
    '/kids/landing-ai/hero-arrow.webp',
    '/kids/landing-ai/hero-kid.webp',
    '/kids/landing-ai/card-vision.webp',
    '/kids/landing-ai/card-patterns.webp',
    '/kids/landing-ai/card-create.webp',
    '/kids/landing-ai/card-mindful.webp',
    '/kids/landing-ai/lab-brain.webp',
    '/kids/landing-ai/step-observe.webp',
    '/kids/landing-ai/step-experiment.webp',
    '/kids/landing-ai/step-create.webp',
    '/kids/landing-ai/parents-shelf.webp',
    '/kids/landing-ai/parents-mom-kid.webp',
    '/kids/landing-ai/cta-robot.webp',
  ]);

  assert.equal(fs.existsSync(publicDir), true);
  for (const assetUrl of referencedPaths) {
    const filePath = path.resolve('public', assetUrl.replace(/^\//, ''));
    assert.equal(fs.existsSync(filePath), true, `Missing asset: ${assetUrl}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 0 && stat.size < 200 * 1024, `Asset ${assetUrl} exceeds 200KB: ${stat.size}`);
  }
});

test('AI landing omits language toggle, login CTA, and footer bar', () => {
  const headerSource = fs.readFileSync(
    path.resolve('src/components/kids/landing/ai-for-kids/AiHeader.tsx'),
    'utf8',
  );
  const pageSource = fs.readFileSync(
    path.resolve('src/components/kids/landing/ai-for-kids/AiHomeLandingPage.tsx'),
    'utf8',
  );

  assert.doesNotMatch(headerSource, /تغيير اللغة|lang-btn|تسجيل الدخول/);
  assert.match(pageSource, /data-landing-page/);
  assert.doesNotMatch(pageSource, /<footer/);
  assert.match(pageSource, /logo-my-communication\.png/);
  assert.match(pageSource, /bottomBrand\.companyName/);
  assert.match(pageSource, /LandingFloatingActions/);
  assert.match(pageSource, /buildAiWhatsAppHref/);
  for (const id of ['overview', 'benefits', 'lab', 'plan', 'faq']) {
    assert.match(pageSource, new RegExp(`id="${id}"`), `Missing GTM section id="${id}"`);
  }
});

test('AI registration opens in-page checkout lazily and floating actions stack vertically on mobile', () => {
  const regSource = fs.readFileSync(
    path.resolve('src/components/kids/landing/ai-for-kids/AiRegistrationSection.tsx'),
    'utf8',
  );
  const floatSource = fs.readFileSync(
    path.resolve('src/components/kids/landing/shared/LandingFloatingActions.tsx'),
    'utf8',
  );

  assert.match(regSource, /dynamic\(/);
  assert.match(regSource, /LandingCheckoutStep/);
  assert.match(regSource, /cart\.addItem/);
  assert.match(regSource, /rememberLandingPay\('course'\)/);
  assert.match(regSource, /writeSignupPrefill/);
  assert.match(floatSource, /flex-col items-start/);
  assert.match(floatSource, /sm:flex-row sm:items-center/);

  const pageSource = fs.readFileSync(
    path.resolve('src/components/kids/landing/ai-for-kids/AiHomeLandingPage.tsx'),
    'utf8',
  );
  assert.doesNotMatch(pageSource, /ctaClassName="ai-btn/);
  assert.equal(
    aiLandingMessages.faq.items[1]?.answer,
    'لا، ما يحتاج أي معرفة سابقة. الكورس يبدأ من الصفر ويشرح المفاهيم الأولى بطريقة بسيطة تناسب الأطفال من 6 إلى 12 سنة.',
  );
});
