import type { Language } from '../i18n/translations';

/**
 * ISO 3166-1 alpha-2 codes a person can be from: every assigned code minus
 * the uninhabited territories (AQ, BV, GS, HM, IO, TF, UM), plus Kosovo (XK).
 * Names come from Intl.DisplayNames, so they follow the page language
 * without a translation table of our own.
 */
// biome-ignore format: a compact table reads better than 240 lines
export const COUNTRY_CODES = [
  'AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AR', 'AS', 'AT', 'AU',
  'AW', 'AX', 'AZ', 'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ',
  'BL', 'BM', 'BN', 'BO', 'BQ', 'BR', 'BS', 'BT', 'BW', 'BY', 'BZ', 'CA',
  'CC', 'CD', 'CF', 'CG', 'CH', 'CI', 'CK', 'CL', 'CM', 'CN', 'CO', 'CR',
  'CU', 'CV', 'CW', 'CX', 'CY', 'CZ', 'DE', 'DJ', 'DK', 'DM', 'DO', 'DZ',
  'EC', 'EE', 'EG', 'EH', 'ER', 'ES', 'ET', 'FI', 'FJ', 'FK', 'FM', 'FO',
  'FR', 'GA', 'GB', 'GD', 'GE', 'GF', 'GG', 'GH', 'GI', 'GL', 'GM', 'GN',
  'GP', 'GQ', 'GR', 'GT', 'GU', 'GW', 'GY', 'HK', 'HN', 'HR', 'HT', 'HU',
  'ID', 'IE', 'IL', 'IM', 'IN', 'IQ', 'IR', 'IS', 'IT', 'JE', 'JM', 'JO',
  'JP', 'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ',
  'LA', 'LB', 'LC', 'LI', 'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY', 'MA',
  'MC', 'MD', 'ME', 'MF', 'MG', 'MH', 'MK', 'ML', 'MM', 'MN', 'MO', 'MP',
  'MQ', 'MR', 'MS', 'MT', 'MU', 'MV', 'MW', 'MX', 'MY', 'MZ', 'NA', 'NC',
  'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP', 'NR', 'NU', 'NZ', 'OM', 'PA',
  'PE', 'PF', 'PG', 'PH', 'PK', 'PL', 'PM', 'PN', 'PR', 'PS', 'PT', 'PW',
  'PY', 'QA', 'RE', 'RO', 'RS', 'RU', 'RW', 'SA', 'SB', 'SC', 'SD', 'SE',
  'SG', 'SH', 'SI', 'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS', 'ST',
  'SV', 'SX', 'SY', 'SZ', 'TC', 'TD', 'TG', 'TH', 'TJ', 'TK', 'TL', 'TM',
  'TN', 'TO', 'TR', 'TT', 'TV', 'TW', 'TZ', 'UA', 'UG', 'US', 'UY', 'UZ',
  'VA', 'VC', 'VE', 'VG', 'VI', 'VN', 'VU', 'WF', 'WS', 'XK', 'YE', 'YT',
  'ZA', 'ZM', 'ZW',
] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number];

export type CountryOption = {
  code: CountryCode;
  name: string;
};

const COUNTRY_CODE_SET: ReadonlySet<string> = new Set(COUNTRY_CODES);

export function isCountryCode(value: unknown): value is CountryCode {
  return typeof value === 'string' && COUNTRY_CODE_SET.has(value);
}

// Most entrants are Italian: an empty search lists Italy first.
const PINNED_COUNTRY: CountryCode = 'IT';

// Names people type that neither the English nor the Italian name starts with.
const ALIASES: Partial<Record<CountryCode, readonly string[]>> = {
  AE: ['uae', 'emirates', 'emirati'],
  CD: ['drc', 'congo kinshasa'],
  CG: ['congo brazzaville'],
  CZ: ['czech republic', 'czechia', 'repubblica ceca'],
  GB: [
    'uk',
    'britain',
    'great britain',
    'england',
    'scotland',
    'wales',
    'northern ireland',
    'inghilterra',
    'scozia',
    'galles',
    'gran bretagna',
  ],
  KP: ['north korea', 'corea del nord'],
  KR: ['korea', 'south korea', 'corea', 'corea del sud'],
  MK: ['macedonia'],
  NL: ['holland', 'olanda'],
  RU: ['russian federation'],
  SZ: ['swaziland'],
  TR: ['turkiye'],
  US: ['usa', 'america', 'united states of america', 'stati uniti d america'],
  VA: ['holy see', 'vatican', 'santa sede'],
};

const displayNamesByLang = new Map<Language, Intl.DisplayNames>();

function displayNames(lang: Language) {
  let names = displayNamesByLang.get(lang);
  if (!names) {
    names = new Intl.DisplayNames([lang], { type: 'region' });
    displayNamesByLang.set(lang, names);
  }
  return names;
}

export function countryName(code: CountryCode, lang: Language) {
  return displayNames(lang).of(code) ?? code;
}

/** "  Côte d’Ivoire " → "cote d ivoire": case, accents and punctuation ignored. */
export function normalizeSearchText(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

type SearchEntry = CountryOption & { haystacks: readonly string[] };

const entriesByLang = new Map<Language, readonly SearchEntry[]>();

/**
 * Each country is searchable by its name in the page language, its English
 * name (an Italian page still finds "Germany") and its aliases.
 */
function searchEntries(lang: Language) {
  const cached = entriesByLang.get(lang);
  if (cached) return cached;

  const collator = new Intl.Collator(lang);
  const entries = COUNTRY_CODES.map(code => {
    const name = countryName(code, lang);
    const haystacks = new Set([
      normalizeSearchText(name),
      normalizeSearchText(countryName(code, 'en')),
      ...(ALIASES[code] ?? []).map(normalizeSearchText),
    ]);
    return { code, name, haystacks: [...haystacks] };
  }).sort((a, b) => collator.compare(a.name, b.name));

  entriesByLang.set(lang, entries);
  return entries;
}

/** Lower is better: whole name, then prefix, then word prefix, then anywhere. */
function matchRank(haystack: string, query: string) {
  if (haystack === query) return 0;
  if (haystack.startsWith(query)) return 1;
  if (haystack.includes(` ${query}`)) return 2;
  if (haystack.includes(query)) return 3;
  return null;
}

function bestRank(entry: SearchEntry, query: string) {
  let best: number | null = null;
  for (const haystack of entry.haystacks) {
    const rank = matchRank(haystack, query);
    if (rank !== null && (best === null || rank < best)) best = rank;
  }
  return best;
}

function toOption({ code, name }: SearchEntry): CountryOption {
  return { code, name };
}

export function searchCountries(query: string, lang: Language) {
  const entries = searchEntries(lang);
  const normalized = normalizeSearchText(query);

  if (normalized === '') {
    const pinned = entries.filter(e => e.code === PINNED_COUNTRY);
    const rest = entries.filter(e => e.code !== PINNED_COUNTRY);
    return [...pinned, ...rest].map(toOption);
  }

  const ranked: Array<{ entry: SearchEntry; rank: number }> = [];
  for (const entry of entries) {
    const rank = bestRank(entry, normalized);
    if (rank !== null) ranked.push({ entry, rank });
  }
  // Array.sort is stable, so equal ranks keep the alphabetical order.
  return ranked.sort((a, b) => a.rank - b.rank).map(r => toOption(r.entry));
}
