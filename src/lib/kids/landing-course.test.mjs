import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { registerTsResolver } from '../../../scripts/test-ts-resolver.mjs';

const tsHooks = registerTsResolver();

test.after(() => {
  tsHooks.deregister();
});

const {
  DEFAULT_AI_COURSE_OFFER,
  DEFAULT_AI_COURSE_SLUG,
  mapCourseToLandingOffer,
  resolveLandingCourseSlug,
} = await import('./landing-course.ts');

test('resolveLandingCourseSlug prefers trimmed env override and falls back cleanly', () => {
  assert.equal(resolveLandingCourseSlug('  custom-ai-slug  ', DEFAULT_AI_COURSE_SLUG), 'custom-ai-slug');
  assert.equal(resolveLandingCourseSlug('   ', DEFAULT_AI_COURSE_SLUG), 'ai-for-kids');
  assert.equal(resolveLandingCourseSlug(undefined, DEFAULT_AI_COURSE_SLUG), 'ai-for-kids');
});

test('mapCourseToLandingOffer returns fallback when upstream course is null', () => {
  assert.deepEqual(mapCourseToLandingOffer(null, DEFAULT_AI_COURSE_OFFER), DEFAULT_AI_COURSE_OFFER);
});

test('mapCourseToLandingOffer projects only safe public fields from Laravel course', () => {
  const mapped = mapCourseToLandingOffer(
    {
      id: 42,
      slug: 'ai-for-kids',
      title: 'كورس الذكاء الاصطناعي للأطفال',
      price: { amount: 9900, currency: 'USD' },
      thumbnailUrl: 'https://cdn.example.com/ai.webp',
      isEnrollmentOpen: false,
    },
    DEFAULT_AI_COURSE_OFFER,
  );

  assert.deepEqual(mapped, {
    id: '42',
    slug: 'ai-for-kids',
    title: 'كورس الذكاء الاصطناعي للأطفال',
    price: { amount: 9900, currency: 'USD' },
    thumbnailUrl: 'https://cdn.example.com/ai.webp',
    isEnrollmentOpen: false,
  });
});

test('AI registration card renders dynamic Price, ApproximatePriceNote, and TabbyPricePromo', () => {
  const source = fs.readFileSync(
    path.resolve('src/components/kids/landing/ai-for-kids/AiRegistrationSection.tsx'),
    'utf8',
  );
  assert.match(source, /<Price\b/);
  assert.match(source, /<ApproximatePriceNote\b/);
  assert.match(source, /<TabbyPricePromo\b/);
  assert.doesNotMatch(source, /99\.00 \$/);
});
