import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

const id = process.env.PROVIDER || 'akilabs';
const hub = id === 'slots'; // slots.akinaru.fr: every slot of every provider, pages in hub/
const provider = JSON.parse(readFileSync(hub ? 'hub/site.json' : `content/${id}/provider.json`, 'utf8'));

export default defineConfig({
  site: `https://${provider.domain}`,
  srcDir: hub ? './hub' : './src',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  server: { host: '127.0.0.1' },
});
