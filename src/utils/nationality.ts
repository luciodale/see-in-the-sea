import { type CountryCode, isCountryCode } from './countries';

/**
 * The nationality lives on the Clerk user, next to the first and last name,
 * as an ISO 3166-1 alpha-2 code in unsafeMetadata (the entrant sets it from
 * the browser, at sign up or later). D1 holds no user rows.
 */
export const NATIONALITY_METADATA_KEY = 'nationality';

export function readNationality(
  metadata: Record<string, unknown> | null | undefined
): CountryCode | null {
  const value = metadata?.[NATIONALITY_METADATA_KEY];
  return isCountryCode(value) ? value : null;
}
