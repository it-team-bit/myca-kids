import { NextResponse, type NextRequest } from 'next/server';
import { DEFER_LANDING_TRACKERS_HEADER } from '@/lib/analytics/trackerLoader';
import { shouldDeferTrackers } from '@/lib/analytics/deferTrackers';
import {
  accessMaxAge,
  COOKIE_BASE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  TOKEN_COOKIE,
} from '@/lib/api/config';
import { publicApiOrigin } from '@/lib/api/asset-url';
import { isSessionRenderedRequest, PRIVATE_CDN_HEADERS, withVaryCookie } from '@/lib/api/cache-policy';
import { rotateSession } from '@/lib/api/rotate';
import { ownsItsOwnCsp } from '@/lib/http/cspOwnership';
import { LOCALE_HEADER, localeFromPath } from '@/lib/i18n/locale';
import { isMainSitePath } from '@/lib/main-site';

async function refreshSession(request: NextRequest, response: NextResponse): Promise<void> {
  const hasAccess = request.cookies.has(TOKEN_COOKIE);
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (hasAccess || !refreshToken) return;

  const rotation = await rotateSession(refreshToken);

  if (rotation.outcome !== 'rotated') {
    if (rotation.outcome === 'rejected') response.cookies.delete(REFRESH_COOKIE);
    return;
  }

  const rotated = rotation.session;
  request.cookies.set(TOKEN_COOKIE, rotated.accessToken);
  request.cookies.set(REFRESH_COOKIE, rotated.refreshToken);

  response.cookies.set(TOKEN_COOKIE, rotated.accessToken, {
    ...COOKIE_BASE,
    maxAge: accessMaxAge(rotated.expiresIn),
  });
  response.cookies.set(REFRESH_COOKIE, rotated.refreshToken, {
    ...COOKIE_BASE,
    maxAge: REFRESH_MAX_AGE,
  });
}

const AD_PIXEL_SOURCES = [
  'https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com',
  'https://www.googletagmanager.com https://td.doubleclick.net https://stats.g.doubleclick.net https://googleads.g.doubleclick.net https://ad.doubleclick.net',
  'https://www.google.com https://www.google.com.eg https://www.googleadservices.com',
  'https://connect.facebook.net https://www.facebook.com https://graph.facebook.com',
  'https://demo-1.conversionsapigateway.com https://mpc-prod-21-1053047382554.us-central1.run.app https://mpc-prod-23-s6uit34pua-ue.a.run.app https://mpc-pilot-2-s6uit34pua-ue.a.run.app',
  'https://analytics.tiktok.com https://analytics-ipv6.tiktok.com',
  'https://tr.snapchat.com https://sc-static.net',
  'https://static.ads-twitter.com https://analytics.twitter.com https://t.co',
  'https://px.ads.linkedin.com https://px4.ads.linkedin.com https://snap.licdn.com',
  'https://*.clarity.ms https://c.bing.com',
];

function connectSources(): string {
  const sources = [
    "'self'",
    publicApiOrigin(),
    ...AD_PIXEL_SOURCES,
    'https://api.stripe.com https://m.stripe.com',
    'https://www.paypal.com https://www.sandbox.paypal.com',
    'https://api-m.paypal.com https://api-m.sandbox.paypal.com',
    'https://checkout.tabby.ai https://api.tabby.ai https://meter.checkout.tabby.ai',
    'https://checkout.tabby.sa https://widgets.tabby.sa',
    'https://widget.agentic-bot.tech https://api.agentic-bot.tech wss://api.agentic-bot.tech',
  ].filter((source): source is string => Boolean(source));
  return `connect-src ${[...new Set(sources)].join(' ')}`;
}

const DEV_EVAL = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '';

function buildCsp(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic' https: 'unsafe-inline'${DEV_EVAL}`,
    "worker-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://cdn.tabby.ai https://cdn.tabby.sa",
    "media-src 'self' https://cdn.sanity.io",
    connectSources(),
    [
      "frame-src 'self'",
      'https://player.vimeo.com https://www.youtube.com https://www.youtube-nocookie.com',
      'https://www.google.com',
      'https://www.googletagmanager.com https://td.doubleclick.net',
      'https://www.facebook.com',
      'https://js.stripe.com https://hooks.stripe.com',
      'https://www.paypal.com https://www.sandbox.paypal.com https://c.paypal.com',
      'https://checkout.tabby.ai https://checkout.tabby.sa',
      'https://api.agentic-bot.tech https://widget.agentic-bot.tech',
    ].join(' '),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://www.facebook.com",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

function hasSessionCookie(request: NextRequest): boolean {
  return request.cookies.has(TOKEN_COOKIE) || request.cookies.has(REFRESH_COOKIE);
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname, searchParams } = request.nextUrl;
  if (isMainSitePath(pathname)) return new NextResponse(null, { status: 204 });

  const nonce = crypto.randomUUID().replace(/-/g, '');
  request.headers.set('x-nonce', nonce);
  request.headers.set(LOCALE_HEADER, localeFromPath(pathname));
  request.headers.set(DEFER_LANDING_TRACKERS_HEADER, shouldDeferTrackers(pathname) ? '1' : '0');

  const response = NextResponse.next({ request: { headers: request.headers } });
  if (!ownsItsOwnCsp(pathname)) response.headers.set('Content-Security-Policy', buildCsp(nonce));

  await refreshSession(request, response);

  const hasSession = hasSessionCookie(request);

  // A page renders inside the root layout, which draws the account menu from the session, so its
  // HTML is never the same for two visitors: it must not reach a shared cache, whoever asked for
  // it. A cache rule that keeps one visitor's render and replays it to the next hands over that
  // student's name, courses and progress, which is what happened on the homepage.
  if (
    pathname === '/checkout/success' ||
    hasSession ||
    isSessionRenderedRequest(request.method, request.headers, searchParams)
  ) {
    for (const [name, value] of Object.entries(PRIVATE_CDN_HEADERS)) {
      response.headers.set(name, value);
    }
    response.headers.set('Vary', withVaryCookie(response.headers.get('Vary')));
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|labs/little-signal\\.html|labs/brick-fax-lab\\.html|.*\\.(?:css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|txt|xml|json|webmanifest|pdf|mp4|webm|mp3|m4a|wasm)$).*)',
  ],
};
