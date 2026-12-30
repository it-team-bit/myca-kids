import assert from 'node:assert/strict';
import test from 'node:test';
import { labPath } from './lab-url.ts';

const SITES = ['https://kids.my-communication.com', 'https://www.my-communication.com'] as const;
const LAB = '/labs/little-signal.html';

test('a relative lab path stays on this site', () => {
  assert.equal(labPath(LAB, SITES), LAB);
  assert.equal(labPath('labs/little-signal.html', SITES), LAB);
  assert.equal(labPath('/labs/brick-fax-lab.html', SITES), '/labs/brick-fax-lab.html');
  assert.equal(
    labPath('https://kids.my-communication.com/labs/brick-fax-lab.html', SITES),
    '/labs/brick-fax-lab.html',
  );
});

test('a lab saved with either site address opens from this site', () => {
  for (const origin of [
    'https://kids.my-communication.com',
    'https://my-communication.com',
    'https://www.my-communication.com',
    'http://my-communication.com',
  ]) {
    assert.equal(labPath(`${origin}${LAB}`, SITES), LAB, origin);
  }
});

test('the query and the hash survive', () => {
  assert.equal(labPath(`https://my-communication.com${LAB}?level=2#start`, SITES), `${LAB}?level=2#start`);
});

test('a lab on another host or a look-alike host is refused', () => {
  for (const url of [
    `https://evil.example${LAB}`,
    `//evil.example${LAB}`,
    `https://my-communication.com.evil.example${LAB}`,
    `https://career1.my-communication.com${LAB}`,
  ]) {
    assert.equal(labPath(url, SITES), null, url);
  }
});

test('a path outside the labs folder is refused', () => {
  for (const url of ['/labsx/a.html', '/other/labs/a.html', '/labs/../kids', 'https://my-communication.com/videos/labs/x.mp4']) {
    assert.equal(labPath(url, SITES), null, url);
  }
});

test('missing or non-web URLs are refused', () => {
  for (const url of [null, undefined, '', 'javascript:/labs/x', 'data:text/html,/labs/x', 'http://']) {
    assert.equal(labPath(url, SITES), null, String(url));
  }
});
