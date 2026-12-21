import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBookmark, loadBookmarks, nextSlug, normalizeUrl } from '../src/lib/bookmarks.ts';

test('normalizes URLs with and without https to the same value', () => {
  assert.equal(normalizeUrl('example.com/path'), 'https://example.com/path');
  assert.equal(normalizeUrl('https://example.com/path'), 'https://example.com/path');
  assert.equal(normalizeUrl('example.com:8080/path'), 'https://example.com:8080/path');
});

test('rejects invalid URLs and non-http protocols', () => {
  assert.equal(normalizeUrl(''), null);
  assert.equal(normalizeUrl('not a url'), null);
  assert.equal(normalizeUrl('javascript:alert(1)'), null);
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  const legacy = JSON.stringify([{ originalUrl: 'https://example.com', shortSlug: 'mona-1' }]);
  for (const raw of [
    null,
    '',
    '{broken',
    '{"url":"https://example.com"}',
    '"legacy"',
    legacy,
  ]) {
    assert.deepEqual(loadBookmarks(raw), []);
  }
});

test('loads only valid bookmark records and removes duplicate slugs', () => {
  const raw = JSON.stringify([
    { url: 'example.com', slug: 'mona-1' },
    { url: 'https://other.example', slug: 'mona-1' },
    { url: 'javascript:alert(1)', slug: 'mona-2' },
    { url: 'https://valid.example', slug: '<script>' },
    null,
  ]);

  assert.deepEqual(loadBookmarks(raw), [
    { url: 'https://example.com/', slug: 'mona-1' },
  ]);
});

test('formats a bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});

test('generates unique base62 slugs', () => {
  assert.equal(nextSlug([]), 'mona-1');
  assert.equal(
    nextSlug([{ url: 'https://example.com/', slug: 'mona-1' }]),
    'mona-2',
  );
  const base62Digits = '123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const occupied = [...base62Digits].map((digit) => ({
    url: 'https://example.com/',
    slug: `mona-${digit}`,
  }));
  assert.equal(nextSlug(occupied), 'mona-10');
});
