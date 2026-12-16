// First party attribution: the campaign a visitor arrived from (the ad link's
// utm_source), kept in our own cookie so the payment can record it. No third
// party script reads it.

export const TRAFFIC_SOURCE_COOKIE = 'sits_source';
export const TRAFFIC_SOURCE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const SOURCE_PATTERN = /^[a-z0-9._-]{1,64}$/;

/** A utm_source we are willing to store and show, or null. */
export function sanitizeTrafficSource(value: string | null | undefined) {
  if (!value) return null;
  const source = value.trim().toLowerCase();
  return SOURCE_PATTERN.test(source) ? source : null;
}

/** The traffic source cookie from a Cookie header, or null. */
export function readTrafficSource(cookieHeader: string | null) {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === TRAFFIC_SOURCE_COOKIE) {
      return sanitizeTrafficSource(decodeURIComponent(rest.join('=')));
    }
  }
  return null;
}

/** The cookie to set for a landing URL, or null when it carries no source. */
export function trafficSourceCookieFor(search: string) {
  const source = sanitizeTrafficSource(
    new URLSearchParams(search).get('utm_source')
  );
  if (!source) return null;
  return `${TRAFFIC_SOURCE_COOKIE}=${source}; Max-Age=${TRAFFIC_SOURCE_MAX_AGE_SECONDS}; Path=/; SameSite=Lax; Secure`;
}
