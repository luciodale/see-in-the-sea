/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import {
  COUNTRY_CODES,
  countryName,
  isCountryCode,
  normalizeSearchText,
  searchCountries,
} from '../src/utils/countries';
import { readNationality } from '../src/utils/nationality';

function codes(query: string, lang: 'en' | 'it' = 'en') {
  return searchCountries(query, lang).map(o => o.code);
}

describe('country list', () => {
  test('every code has a real name in both languages', () => {
    for (const code of COUNTRY_CODES) {
      expect(countryName(code, 'en')).not.toBe(code);
      expect(countryName(code, 'it')).not.toBe(code);
    }
  });

  test('codes are unique', () => {
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
  });
});

describe('isCountryCode', () => {
  test.each([
    ['IT', true],
    ['XK', true],
    ['it', false],
    ['AQ', false],
    ['', false],
    [null, false],
    [42, false],
  ])('%p → %p', (value, expected) => {
    expect(isCountryCode(value)).toBe(expected);
  });
});

describe('normalizeSearchText', () => {
  test('ignores case, accents and punctuation', () => {
    expect(normalizeSearchText('  Côte d’Ivoire ')).toBe('cote d ivoire');
  });
});

describe('searchCountries', () => {
  test('an empty query lists every country with Italy first', () => {
    const all = codes('');
    expect(all).toHaveLength(COUNTRY_CODES.length);
    expect(all[0]).toBe('IT');
  });

  test('prefix matches come before matches inside a word', () => {
    expect(codes('ita')[0]).toBe('IT');
    expect(codes('mal').slice(0, 2)).toEqual(['MW', 'MY']);
  });

  test('a later word of the name matches', () => {
    expect(codes('kingdom')).toContain('GB');
  });

  test('an Italian page finds countries by their English name', () => {
    expect(codes('germany', 'it')).toEqual(['DE']);
    expect(codes('germ', 'it')[0]).toBe('DE');
  });

  test('aliases match', () => {
    expect(codes('usa')[0]).toBe('US');
    expect(codes('uk')[0]).toBe('GB');
    expect(codes('olanda', 'it')[0]).toBe('NL');
  });

  test('accents are optional', () => {
    expect(codes('cote')).toContain('CI');
  });

  test('nonsense matches nothing', () => {
    expect(codes('zzqx')).toEqual([]);
  });

  test('names follow the page language', () => {
    expect(searchCountries('germ', 'it')[0]?.name).toBe('Germania');
  });
});

describe('readNationality', () => {
  test.each([
    [{ nationality: 'IT' }, 'IT'],
    [{ nationality: 'Italy' }, null],
    [{}, null],
    [undefined, null],
  ])('%p → %p', (metadata, expected) => {
    expect<string | null>(readNationality(metadata)).toBe(expected);
  });
});
