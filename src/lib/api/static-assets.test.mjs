import assert from 'node:assert/strict';
import test from 'node:test';
import { registerTsResolver } from '../../../scripts/test-ts-resolver.mjs';

const hooks = registerTsResolver();
const { getPathMatch } = await import('next/dist/shared/lib/router/utils/path-match.js');
const { PRIVATE_PAGE_SOURCE, STATIC_ASSET_CACHE, STATIC_ASSET_SOURCE } = await import('./static-assets.ts');
// next.config.ts reads __dirname, which a plain ESM import does not provide.
globalThis.__dirname = new URL('../../..', import.meta.url).pathname;
const nextConfig = (await import('../../../next.config.ts')).default;
hooks.deregister();

const isStaticAsset = getPathMatch(STATIC_ASSET_SOURCE);
const isPrivatePage = getPathMatch(PRIVATE_PAGE_SOURCE);

async function configuredHeaders(pathname) {
  const applied = {};
  for (const rule of await nextConfig.headers()) {
    if (!getPathMatch(rule.source)(pathname)) continue;
    for (const header of rule.headers) applied[header.key.toLowerCase()] = header.value;
  }
  return applied;
}

test('a file from public/ is served as cacheable and never as private', async () => {
  for (const pathname of [
    '/file.svg',
    '/network-bootcamp/academy-logo.png',
    '/network-bootcamp/gsap.min.js',
    '/wireless-course-landing.html',
    '/kids/hero.webp',
    '/payments/visa.svg',
    '/hiring/team.woff2',
  ]) {
    assert.ok(isStaticAsset(pathname), `${pathname} should match the static asset rule`);
    assert.equal(isPrivatePage(pathname), false, `${pathname} must not take the private rule`);
    assert.equal((await configuredHeaders(pathname))['cache-control'], STATIC_ASSET_CACHE);
  }
});

test('only a lab may be framed, and only by this site', async () => {
  assert.equal((await configuredHeaders('/labs/little-signal.html'))['x-frame-options'], 'SAMEORIGIN');
  assert.equal((await configuredHeaders('/labs/brick-fax-lab.html'))['x-frame-options'], 'SAMEORIGIN');
  assert.equal((await configuredHeaders('/labs/brick-fax-lab.html'))['cache-control'], STATIC_ASSET_CACHE);
  assert.equal((await configuredHeaders('/kids'))['x-frame-options'], 'DENY');
});

test('the content-hashed roots keep a year', async () => {
  for (const pathname of ['/img/auth-image.png', '/figma/logo.svg', '/landing/hero.webp', '/pdfjs/viewer.js', '/favicon.ico']) {
    assert.equal(
      (await configuredHeaders(pathname))['cache-control'],
      'public, max-age=31536000, immutable',
      pathname,
    );
  }
});

test('a route that only looks like a file stays private', () => {
  for (const pathname of ['/auth.md', '/llms.txt', '/robots.txt']) {
    assert.equal(isStaticAsset(pathname), false, `${pathname} is a route, not a file`);
    assert.ok(isPrivatePage(pathname), `${pathname} should take the private rule`);
  }
});

test('the sitemap keeps the cache headers it sets itself', async () => {
  for (const pathname of ['/sitemap.xml', '/sitemap/courses', '/sitemap/courses.xml']) {
    assert.equal(isStaticAsset(pathname), false, `${pathname} is a route, not a file`);
    assert.equal(isPrivatePage(pathname), false, `${pathname} keeps its own headers`);
    assert.equal(
      (await configuredHeaders(pathname))['cache-control'],
      undefined,
      `${pathname} takes no cache header from the config, so the route's own one stands`,
    );
  }
});

test('nothing but the sitemap escapes the private rule', async () => {
  for (const pathname of [
    '/',
    '/courses',
    '/courses/ccna',
    '/courses/ccna/landing',
    '/login',
    '/register',
    '/profile',
    '/account',
    '/kids',
    '/hiring',
    '/blog',
    '/booklets',
    '/bundles',
    '/bootcamps',
    '/bootcamps/ai-bootcamp',
    '/cart',
    '/checkout',
    '/checkout/success',
    '/certificates',
    '/common-questions',
    '/about-my-communication',
    '/instructors',
    '/consultation',
    '/learn/ccna/lesson-1',
    '/admin/ar',
    '/robots.txt',
    '/auth.md',
    '/llms.txt',
    '/sitemap',
    '/sitemap/a/b',
    '/sitemaps',
    '/sitemap.xmlfoo',
  ]) {
    assert.equal(isStaticAsset(pathname), false, `${pathname} is not a static asset`);
    assert.ok(isPrivatePage(pathname), `${pathname} must take the private rule`);
    assert.equal(
      (await configuredHeaders(pathname))['cache-control'],
      'private, no-store, max-age=0, must-revalidate',
      pathname,
    );
  }
});

test('Next assets, API answers and handoff links are never handed to a shared cache', () => {
  // These set their own headers in the route handler; neither config rule may claim them.
  for (const pathname of ['/_next/static/chunks/main.js', '/api/openapi.json', '/h/ABCDEFGHIJKLMNOPQRSTUVWXYZ']) {
    assert.equal(isStaticAsset(pathname), false, `${pathname} is not a public file`);
    assert.equal(isPrivatePage(pathname), false, `${pathname} keeps its own headers`);
  }
});
