import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-vite-plugin';
import { defineConfig } from 'astro/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://astro.build/config
export default defineConfig({
  site: 'https://www.seeintheseauw.com',
  output: 'static',
  integrations: [
    mdx(),
    // /judges only 301s to the newest edition — keep crawlers off the redirect.
    sitemap({ filter: page => !/\/judges\/?$/.test(new URL(page).pathname) }),
    react(),
  ],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'it'],
    fallback: {
      it: 'en',
    },
    routing: {
      prefixDefaultLocale: false,
      fallbackType: 'rewrite',
    },
  },
  vite: {
    plugins: [
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
        routesDirectory: './src/react/routes',
        generatedRouteTree: './src/react/generated.ts',
      }),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },

      // Use react-dom/server.edge instead of react-dom/server.browser for React 19.
      // Without this, MessageChannel from node:worker_threads needs to be polyfilled.
      // alias: import.meta.env.PROD && {
      //   "react-dom/server": "react-dom/server.edge",
      // } || {},
    },
  },
  server: {
    open: true,
  },
  devToolbar: {
    enabled: false,
  },
  adapter: cloudflare({ imageService: 'cloudflare' }),
});
