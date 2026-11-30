// Secret used only to READ user names from Clerk (Rivela nomi, Invia, the
// users list). Locally, CLERK_DIRECTORY_SECRET_KEY can hold the production
// secret so an offline judging session shows real names while sign in stays
// on the test instance. Unset, it falls back to CLERK_SECRET_KEY.
export function getClerkDirectoryKey(env: Env) {
  return env.CLERK_DIRECTORY_SECRET_KEY || env.CLERK_SECRET_KEY;
}
