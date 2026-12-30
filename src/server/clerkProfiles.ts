import { type ClerkClient, createClerkClient, type User } from '@clerk/backend';
import type { CountryCode } from '../utils/countries';
import { readNationality } from '../utils/nationality';

/**
 * Clerk profile data for the admin tables, fetched only for the emails a
 * page actually shows, instead of listing every Clerk user.
 *
 * - One request per 100 emails (the most Clerk's email filter accepts), so a
 *   contest with 300 entrants costs 3 requests, sent in parallel.
 * - Answers are kept in memory for a minute per Worker isolate: the admin
 *   page and the judging view ask for the same people back to back.
 */
const EMAILS_PER_REQUEST = 100;
const CACHE_TTL_MS = 60_000;

export type ClerkProfile = {
  firstName?: string;
  lastName?: string;
  createdAt?: string;
  lastActiveAt?: string;
  nationality: CountryCode | null;
};

// null: Clerk has no user with that email, also worth remembering
type CacheEntry = { profile: ClerkProfile | null; expiresAt: number };

const cache = new Map<string, CacheEntry>();
const clients = new Map<string, ClerkClient>();

function clerkFor(secretKey: string) {
  let client = clients.get(secretKey);
  if (!client) {
    client = createClerkClient({ secretKey });
    clients.set(secretKey, client);
  }
  return client;
}

function toProfile(user: User): ClerkProfile {
  return {
    firstName: user.firstName ?? undefined,
    lastName: user.lastName ?? undefined,
    createdAt: new Date(user.createdAt).toISOString(),
    lastActiveAt: user.lastActiveAt
      ? new Date(user.lastActiveAt).toISOString()
      : undefined,
    nationality: readNationality(user.unsafeMetadata),
  };
}

function chunk<T>(items: T[], size: number) {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

async function fetchChunk(client: ClerkClient, emails: string[], now: number) {
  try {
    const { data: users } = await client.users.getUserList({
      emailAddress: emails,
      limit: EMAILS_PER_REQUEST,
    });

    const found = new Map<string, ClerkProfile>();
    for (const user of users) {
      const profile = toProfile(user);
      for (const { emailAddress } of user.emailAddresses) {
        found.set(emailAddress.toLowerCase(), profile);
      }
    }

    for (const email of emails) {
      cache.set(email, {
        profile: found.get(email) ?? null,
        expiresAt: now + CACHE_TTL_MS,
      });
    }
  } catch (error) {
    // Not cached, so the next request retries; the table shows dashes
    console.error('[clerkProfiles] Clerk lookup failed:', error);
  }
}

function pruneExpired(now: number) {
  for (const [email, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(email);
  }
}

/** Profiles keyed by lowercased email. Emails Clerk does not know are absent. */
export async function fetchClerkProfilesByEmail(
  secretKey: string,
  emails: Iterable<string>
) {
  const now = Date.now();
  pruneExpired(now);

  const wanted = new Set(Array.from(emails, email => email.toLowerCase()));
  const missing = [...wanted].filter(email => !cache.has(email));

  const client = clerkFor(secretKey);
  await Promise.all(
    chunk(missing, EMAILS_PER_REQUEST).map(emailChunk =>
      fetchChunk(client, emailChunk, now)
    )
  );

  const profiles = new Map<string, ClerkProfile>();
  for (const email of wanted) {
    const profile = cache.get(email)?.profile;
    if (profile) profiles.set(email, profile);
  }
  return profiles;
}
