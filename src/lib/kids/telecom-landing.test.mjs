import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && !/\.(ts|mjs|js|json)$/.test(specifier)) {
      return nextResolve(`${new URL(specifier, context.parentURL).href}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});

const {
  advanceRoutePath,
  buildCourseInfoMessage,
  buildRegistrationMessage,
  buildTelecomWhatsAppHref,
  evaluateMiniDemo,
  extractAnchorId,
  initialRoutePath,
  isQuizAnswerCorrect,
  isRouteComplete,
  isRouteEdgeActive,
  miniDemoSelectionLine,
  nextIncompleteStation,
  pageScrollProgress,
  nextRouteCandidates,
  sanitizeKidMessage,
  telecomRegistrationSchema,
  textToSignalRows,
  FLOATS_REVEAL_AFTER,
  TELECOM_LAUNCHER_OFFSET_Y,
} = await import('./telecom-landing.ts');

hooks.deregister();

test('sanitizeKidMessage trims whitespace, strips control chars, and falls back on empty input', () => {
  assert.equal(sanitizeKidMessage('  مرحبا\u0000  بكم  '), 'مرحبا بكم');
  assert.equal(sanitizeKidMessage('   '), 'أهلًا');
  assert.equal(sanitizeKidMessage('أ'.repeat(40)).length, 24);
});

test('textToSignalRows strips Arabic diacritics and returns 8 bits per letter', () => {
  const rows = textToSignalRows('أهلًا');
  assert.deepEqual(
    rows.map((row) => row.char),
    ['أ', 'ه', 'ل', 'ا'],
  );
  for (const row of rows) {
    assert.equal(row.bits.length, 8);
  }
});

test('textToSignalRows respects maxChars and handles whitespace-only input', () => {
  assert.equal(textToSignalRows('اتصالات للأطفال', 4).length, 4);
  assert.deepEqual(
    textToSignalRows('   ').map((row) => row.char),
    ['أ', 'ه', 'ل', 'ا'],
  );
});

test('routing graph advances only along valid edges until completion', () => {
  let path = initialRoutePath();
  assert.deepEqual(nextRouteCandidates(path), ['1', '2']);
  assert.equal(isRouteComplete(path), false);

  path = advanceRoutePath(path, '3');
  assert.deepEqual(path, ['start']);

  path = advanceRoutePath(path, '1');
  assert.deepEqual(path, ['start', '1']);
  assert.deepEqual(nextRouteCandidates(path), ['3', '4']);
  assert.equal(isRouteEdgeActive(path, 'start', '1'), true);
  assert.equal(isRouteEdgeActive(path, 'start', '2'), false);

  path = advanceRoutePath(path, '3');
  assert.deepEqual(path, ['start', '1', '3']);
  assert.deepEqual(nextRouteCandidates(path), ['end']);

  path = advanceRoutePath(path, 'end');
  assert.equal(isRouteComplete(path), true);
  assert.deepEqual(nextRouteCandidates(path), []);
});

test('quiz answer verification validates bounds and correct indices', () => {
  assert.equal(isQuizAnswerCorrect(0, 1), true);
  assert.equal(isQuizAnswerCorrect(0, 0), false);
  assert.equal(isQuizAnswerCorrect(1, 0), true);
  assert.equal(isQuizAnswerCorrect(2, 2), true);
  assert.equal(isQuizAnswerCorrect(99, 0), false);
});

test('nextIncompleteStation returns lowest unfinished station or null when all done', () => {
  assert.equal(nextIncompleteStation(new Set()), 1);
  assert.equal(nextIncompleteStation(new Set([1, 2])), 3);
  assert.equal(nextIncompleteStation(new Set([1, 3, 4])), 2);
  assert.equal(nextIncompleteStation(new Set([1, 2, 3, 4])), null);
});

test('buildCourseInfoMessage formats selected topics cleanly', () => {
  assert.equal(
    buildCourseInfoMessage(['المواعيد والمدة', 'طريقة الدراسة']),
    'السلام عليكم، حاب أعرف تفاصيل كورس الاتصالات المتكاملة للأطفال.\nمحتاج أعرف عن:\n- المواعيد والمدة\n- طريقة الدراسة\nشكرًا.',
  );
  assert.equal(
    buildCourseInfoMessage([]),
    'السلام عليكم، حاب أعرف تفاصيل كورس الاتصالات المتكاملة للأطفال.\nشكرًا.',
  );
});

test('telecomRegistrationSchema validates 6-12 age range and rejects invalid payloads', () => {
  const validMin = telecomRegistrationSchema.safeParse({
    parentName: 'سارة العتيبي',
    phone: '0512345678',
    childName: 'ليان',
    childAge: 6,
    consent: true,
  });
  assert.equal(validMin.success, true);

  const validMax = telecomRegistrationSchema.safeParse({
    parentName: 'سارة العتيبي',
    phone: '0512345678',
    childName: 'ليان',
    childAge: 12,
    consent: true,
  });
  assert.equal(validMax.success, true);

  const missingConsent = telecomRegistrationSchema.safeParse({
    parentName: 'سارة العتيبي',
    phone: '0512345678',
    childName: 'ليان',
    childAge: 9,
    consent: false,
  });
  assert.equal(missingConsent.success, false);

  const tooYoung = telecomRegistrationSchema.safeParse({
    parentName: 'سارة العتيبي',
    phone: '0512345678',
    childName: 'ليان',
    childAge: 5,
    consent: true,
  });
  assert.equal(tooYoung.success, false);

  const tooOld = telecomRegistrationSchema.safeParse({
    parentName: 'سارة العتيبي',
    phone: '0512345678',
    childName: 'ليان',
    childAge: 13,
    consent: true,
  });
  assert.equal(tooOld.success, false);

  const badPhone = telecomRegistrationSchema.safeParse({
    parentName: 'سارة العتيبي',
    phone: 'abc',
    childName: 'ليان',
    childAge: 10,
    consent: true,
  });
  assert.equal(badPhone.success, false);
});

test('buildRegistrationMessage produces a structured Arabic request', () => {
  const message = buildRegistrationMessage({
    parentName: 'سارة العتيبي',
    phone: '0512345678',
    childName: 'ليان',
    childAge: 8,
    consent: true,
  });
  assert.match(message, /كورس الاتصالات المتكاملة للأطفال/);
  assert.match(message, /سارة العتيبي/);
  assert.match(message, /0512345678/);
  assert.match(message, /ليان/);
  assert.match(message, /8 سنة/);
});

test('evaluateMiniDemo validates missing fields in order and succeeds when complete', () => {
  const noSender = evaluateMiniDemo({ sender: '', path: '', receiver: '' });
  assert.equal(noSender.ok, false);
  if (!noSender.ok) {
    assert.equal(noSender.missingField, 'sender');
    assert.equal(noSender.error, 'اختر المرسل أول');
  }

  const noPath = evaluateMiniDemo({ sender: 'أنت', path: '', receiver: '' });
  assert.equal(noPath.ok, false);
  if (!noPath.ok) assert.equal(noPath.missingField, 'path');

  const noReceiver = evaluateMiniDemo({ sender: 'أنت', path: 'واي فاي', receiver: '' });
  assert.equal(noReceiver.ok, false);
  if (!noReceiver.ok) assert.equal(noReceiver.missingField, 'receiver');

  const ok = evaluateMiniDemo({ sender: 'أنت', path: 'واي فاي', receiver: 'صديقك' });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.match(ok.message, /أنت/);
    assert.match(ok.message, /واي فاي/);
    assert.match(ok.message, /صديقك/);
  }
});

test('miniDemoSelectionLine follows the current choices and keeps placeholders for empty ones', () => {
  assert.equal(
    miniDemoSelectionLine({ sender: '', path: '', receiver: '' }),
    'مسارك: … ← … ← …',
  );
  assert.equal(
    miniDemoSelectionLine({ sender: 'أنت', path: 'واي فاي', receiver: '' }),
    'مسارك: أنت ← واي فاي ← …',
  );
  assert.equal(
    miniDemoSelectionLine({ sender: 'أنت', path: 'قمر صناعي', receiver: 'صديقك' }),
    'مسارك: أنت ← قمر صناعي ← صديقك',
  );
});

test('extractAnchorId extracts section ids from hash links and returns null otherwise', () => {
  assert.equal(extractAnchorId('/kids/landing/telecom#what-you-learn'), 'what-you-learn');
  assert.equal(extractAnchorId('/kids/landing/telecom#faq'), 'faq');
  assert.equal(extractAnchorId('/kids/landing/telecom'), null);
  assert.equal(extractAnchorId('/kids/landing/telecom#'), null);
});

test('buildTelecomWhatsAppHref builds a safe wa.me link with kids message and page URL', () => {
  const href = buildTelecomWhatsAppHref({ pagePath: '/kids/landing/telecom' });
  assert.match(href, /^https:\/\/wa\.me\/962797435966\?text=/);
  const decoded = decodeURIComponent(href.split('?text=')[1] ?? '');
  assert.match(decoded, /كورس الاتصالات المتكاملة للأطفال/);
  assert.match(decoded, /https:\/\/kids\.my-communication\.com\/kids\/landing\/telecom/);

  const customHref = buildTelecomWhatsAppHref({ customMessage: 'رسالة مخصصة' });
  assert.equal(
    decodeURIComponent(customHref.split('?text=')[1] ?? ''),
    'رسالة مخصصة',
  );
});

test('pageScrollProgress reports the share of the page scrolled and stays between 0 and 1', () => {
  assert.equal(pageScrollProgress(0, 2000, 500), 0);
  assert.equal(pageScrollProgress(450, 2000, 500), FLOATS_REVEAL_AFTER);
  assert.equal(pageScrollProgress(1500, 2000, 500), 1);
  assert.equal(pageScrollProgress(5000, 2000, 500), 1);
  assert.equal(pageScrollProgress(-40, 2000, 500), 0);
  assert.equal(pageScrollProgress(300, 500, 500), 0);
  assert.equal(pageScrollProgress(300, 400, 500), 0);
});

test('the assistant launcher offset stays inside the widget accepted range', () => {
  assert.ok(TELECOM_LAUNCHER_OFFSET_Y > 20);
  assert.ok(TELECOM_LAUNCHER_OFFSET_Y <= 200);
});
