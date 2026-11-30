/// <reference types="astro/client" />

interface Env {
  R2_IMAGES_BUCKET?: R2Bucket;
  IMAGES?: ImagesBinding;
  DB?: D1Database;
  PUBLIC_CLERK_PUBLISHABLE_KEY?: string;
  CLERK_SECRET_KEY?: string;
  CLERK_JWT_KEY?: string;
  // Local only: production secret for reading user names (see clerkDirectoryKey)
  CLERK_DIRECTORY_SECRET_KEY?: string;
  IMAGES_API_TOKEN?: string;
  ACCOUNT_ID?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  // Optional overrides so local/test mode can use Stripe test prices
  STRIPE_PRICE_ID_10?: string;
  STRIPE_PRICE_ID_20?: string;
  STRIPE_PRICE_ID_30?: string;
}

type Runtime = import('@astrojs/cloudflare').Runtime<Env>;

declare namespace App {
  interface Locals extends Runtime {
    lang?: import('./i18n').Language;
  }
}
