#!/usr/bin/env bun
/**
 * copy-flags.ts
 *
 * Copies the 3:2 SVG flag of every country in COUNTRY_CODES
 * (src/utils/countries.ts) from the country-flag-icons package (MIT) into
 * public/flags/, so the nationality picker serves them as same origin static
 * files: no third party request, nothing added to the JS bundle.
 *
 * Rerun after changing COUNTRY_CODES or upgrading country-flag-icons:
 *   bun run flags:copy
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from 'node:fs';
import { join } from 'node:path';
import { COUNTRY_CODES } from '../src/utils/countries';

const SOURCE_DIR = 'node_modules/country-flag-icons/3x2';
const TARGET_DIR = 'public/flags';

const missing = COUNTRY_CODES.filter(
  code => !existsSync(join(SOURCE_DIR, `${code}.svg`))
);
if (missing.length > 0) {
  console.error(`No flag in ${SOURCE_DIR} for: ${missing.join(', ')}`);
  process.exit(1);
}

// Start clean so a code dropped from the list loses its file too
rmSync(TARGET_DIR, { recursive: true, force: true });
mkdirSync(TARGET_DIR, { recursive: true });
for (const code of COUNTRY_CODES) {
  copyFileSync(
    join(SOURCE_DIR, `${code}.svg`),
    join(TARGET_DIR, `${code}.svg`)
  );
}

console.log(`${readdirSync(TARGET_DIR).length} flags written to ${TARGET_DIR}`);
