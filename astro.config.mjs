import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.PAGES_ORIGIN || 'https://antoniofilhopediatra.com.br',
  base: process.env.PAGES_BASE_PATH || '/',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  vite: { server: { fs: { strict: true } } },
});
