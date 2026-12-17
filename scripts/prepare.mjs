// Before dev/build: copies content/<PROVIDER>/assets into public/assets,
// and its mark into public/studios/<id>.svg. Each site only knows its own provider.
import { cpSync, rmSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
const id = process.env.PROVIDER || 'akilabs';
const hub = id === 'slots';
if (!hub && !existsSync(`content/${id}/provider.json`)) {
  console.error(`Unknown provider "${id}": content/${id}/provider.json is missing.`);
  process.exit(1);
}
for (const d of ['public/assets', 'public/studios']) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
if (existsSync(`content/${id}/assets`)) cpSync(`content/${id}/assets`, 'public/assets', { recursive: true });
const mark = `content/${id}/assets/studio/mark.svg`;
if (existsSync(mark)) cpSync(mark, `public/studios/${id}.svg`);
if (hub) {
  // the hub (slots.akinaru.fr) shows every provider: its marks and the pictures of each slot's card
  cpSync('hub/mark.svg', 'public/studios/slots.svg');
  for (const p of readdirSync('content')) {
    if (!existsSync(`content/${p}/provider.json`)) continue;
    cpSync(`content/${p}/assets/studio/mark.svg`, `public/studios/${p}.svg`);
    for (const s of readdirSync(`content/${p}/assets`)) for (const f of ['tile.webp', 'hub-tile.webp', 'card.webp', 'key.webp', 'logo.webp', 'shot.webp'])
      if (existsSync(`content/${p}/assets/${s}/${f}`)) cpSync(`content/${p}/assets/${s}/${f}`, `public/assets/${s}/${f}`);
  }
}
console.log(`provider: ${id}`);
