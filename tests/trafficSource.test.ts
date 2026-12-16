/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import {
  readTrafficSource,
  sanitizeTrafficSource,
  TRAFFIC_SOURCE_COOKIE,
  trafficSourceCookieFor,
} from '../src/utils/trafficSource';

describe('sanitizeTrafficSource', () => {
  test.each([
    ['instagram_ad', 'instagram_ad'],
    ['  Instagram_Ad ', 'instagram_ad'],
    ['ig.reel-dec26', 'ig.reel-dec26'],
    ['', null],
    [null, null],
    [undefined, null],
    ['<script>', null],
    ['has space', null],
    ['a'.repeat(65), null],
  ])('%p becomes %p', (input, expected) => {
    expect(sanitizeTrafficSource(input)).toBe(expected);
  });
});

describe('readTrafficSource', () => {
  test('finds the cookie among others', () => {
    expect(
      readTrafficSource(`a=1; ${TRAFFIC_SOURCE_COOKIE}=instagram_ad; b=2`)
    ).toBe('instagram_ad');
  });

  test('is null without a header or the cookie', () => {
    expect(readTrafficSource(null)).toBeNull();
    expect(readTrafficSource('a=1; b=2')).toBeNull();
  });

  test('rejects a tampered value', () => {
    expect(readTrafficSource(`${TRAFFIC_SOURCE_COOKIE}=bad%20value`)).toBe(
      null
    );
  });
});

describe('trafficSourceCookieFor', () => {
  test('sets the cookie for a landing with utm_source', () => {
    const cookie = trafficSourceCookieFor(
      '?utm_source=instagram_ad&utm_campaign=dec26'
    );
    expect(cookie).toStartWith(`${TRAFFIC_SOURCE_COOKIE}=instagram_ad;`);
    expect(cookie).toContain('Path=/');
    expect(cookie).toContain('SameSite=Lax');
  });

  test('leaves the cookie alone without a usable source', () => {
    expect(trafficSourceCookieFor('')).toBeNull();
    expect(trafficSourceCookieFor('?utm_source=')).toBeNull();
    expect(trafficSourceCookieFor('?utm_source=%3Cx%3E')).toBeNull();
  });
});
