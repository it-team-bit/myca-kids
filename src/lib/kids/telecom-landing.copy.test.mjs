import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import test from 'node:test';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && !/\.(ts|mjs|js|json)$/.test(specifier)) {
      return nextResolve(`${new URL(specifier, context).href}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});

const { telecomLandingMessages: m } = await import('./messages/telecom-landing.ts');

const NAME = 'كورس الاتصالات المتكاملة للأطفال';

test('the course name is used across the landing copy', () => {
  assert.equal(m.home.titleName, NAME);
  assert.equal(m.home.metaTitle, NAME);
  assert.equal(m.metaTitle, NAME);
  assert.match(m.home.metaDescription, /عالم الاتصالات/);
});

test('the hero badge carries the age range instead of the name', () => {
  assert.equal(m.home.eyebrow, 'من 6 إلى 12 سنة');
  assert.notEqual(m.home.eyebrow, NAME);
});

test('the slogan stays in the hero under the name', () => {
  assert.equal(m.home.sloganLead, 'رسالة صغيرة...');
  assert.equal(m.home.sloganAccent, 'تسافر لعالم كبير!');
});

test('the exploration section uses the requested title and term', () => {
  assert.equal(m.home.discoverTitle, 'ماذا سيكتشف طفلك في هذا الكورس؟');
  const networks = m.home.discoverCards.find((card) => card.id === 'networks');
  assert.equal(networks?.title, 'عالم الاتصالات');
});

test('the study system is presented as fully recorded with no live sessions', () => {
  const values = [
    ...m.home.parents.rows.map((row) => row.value),
    ...m.home.parents.rows.map((row) => row.label),
    ...m.registration.features,
    m.home.parents.subtitle,
    m.journey.subtitle,
    m.registration.disclaimer,
  ].join(' | ');

  assert.match(values, /مسجّل بالكامل/);
  assert.match(values, /في أي وقت/);
  assert.doesNotMatch(values, /مباشر/);
  assert.doesNotMatch(values, /حصتان|حصتين/);
});

test('the three FAQ answers answer directly instead of sending the visitor to the team', () => {
  assert.equal(m.home.faqItems.length, 3);
  for (const item of m.home.faqItems) {
    assert.doesNotMatch(item.answer, /الفريق/);
    assert.doesNotMatch(item.answer, /تواصل مع/);
    assert.doesNotMatch(item.answer, /افتح صفحة/);
    assert.ok(item.answer.length > 60, `answer too short: ${item.id}`);
  }

  const [prior, device, fit] = m.home.faqItems;
  assert.match(prior.answer, /ما يحتاج أي معرفة سابقة/);
  assert.match(device.answer, /لابتوب|كمبيوتر|تابلت/);
  assert.match(device.answer, /إنترنت/);
  assert.match(fit.answer, /6 إلى 12/);
});

test('the telecom landing omits the footer and embeds the brick fax lab after the interactive stations', () => {
  const root = path.resolve(import.meta.dirname, '../../..');
  const landingSource = readFileSync(
    path.join(root, 'src/components/kids/landing/telecom/TelecomHomeLandingPage.tsx'),
    'utf8',
  );
  const proxySource = readFileSync(path.join(root, 'src/proxy.ts'), 'utf8');

  assert.doesNotMatch(landingSource, /TelecomFooter/);
  const aboutIndex = landingSource.indexOf('id="about-course"');
  const labIndex = landingSource.indexOf('id="brick-fax-lab"');
  const planIndex = landingSource.indexOf('id="plan"');
  assert.ok(aboutIndex > 0 && labIndex > aboutIndex && planIndex > labIndex);
  assert.match(landingSource, /\/labs\/brick-fax-lab\.html/);
  assert.match(proxySource, /labs\/brick-fax-lab\\\\\.html/);
  assert.equal(m.home.brickFaxLab.title, 'لاب فاكس المكعبات');
  assert.ok(m.home.brickFaxLab.fullscreen.length > 0);
  assert.ok(m.home.brickFaxLab.exitFullscreen.length > 0);
});

test('the floating actions stack vertically on mobile so they never overlap the chat widget or hide WhatsApp', () => {
  const root = path.resolve(import.meta.dirname, '../../..');
  const floatingSource = readFileSync(
    path.join(root, 'src/components/kids/landing/telecom/TelecomFloatingActions.tsx'),
    'utf8',
  );

  assert.match(floatingSource, /flex-col items-start/);
  assert.match(floatingSource, /sm:flex-row sm:items-center/);
});
