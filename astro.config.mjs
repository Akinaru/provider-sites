import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

const id = process.env.PROVIDER || 'akilabs';
const provider = JSON.parse(readFileSync(`content/${id}/provider.json`, 'utf8'));

export default defineConfig({
  site: `https://${provider.domain}`,
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  server: { host: '127.0.0.1' },
});
