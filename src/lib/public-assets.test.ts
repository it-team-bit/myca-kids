import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '../..');
const ASSET = /["'`(](\/[\w\-./]+\.(?:avif|gif|html|ico|jpe?g|mp[34]|pdf|png|svg|webm|webp|woff2?))["'`)]/g;

const sources = readdirSync(path.join(ROOT, 'src'), { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(?:css|tsx?)$/.test(file) && !/\.test\.ts$/.test(file));

test('every public file the code names is shipped', () => {
  const missing = sources.flatMap((file) =>
    [...readFileSync(path.join(ROOT, 'src', file), 'utf8').matchAll(ASSET)]
      .filter(([, asset]) => !existsSync(path.join(ROOT, 'public', asset)))
      .map(([, asset]) => `${asset} in ${file}`));

  assert.deepEqual(missing, []);
});

test('the labs that lessons link to from the database are shipped', () => {
  assert.ok(existsSync(path.join(ROOT, 'public/labs/little-signal.html')));
  assert.ok(existsSync(path.join(ROOT, 'public/labs/brick-fax-lab.html')));
});
