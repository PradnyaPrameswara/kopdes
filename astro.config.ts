import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const isPreview = process.env.KOPDES_PAGES_PREVIEW === 'true';

// https://astro.build/config
export default defineConfig({
  site: isPreview ? 'https://pradnyaprameswara.github.io' : 'https://kopdesmerahputih.web.id',
  base: isPreview ? '/kopdes/' : '/',
  compressHTML: true,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.endsWith('/404/') && !page.endsWith('/404.html'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
