// Before dev/build: copies content/<PROVIDER>/assets into public/assets,
// and its mark into public/studios/<id>.svg. Each site only knows its own provider.
import { cpSync, rmSync, existsSync, mkdirSync } from 'node:fs';
const id = process.env.PROVIDER || 'akilabs';
if (!existsSync(`content/${id}/provider.json`)) {
  console.error(`Unknown provider "${id}": content/${id}/provider.json is missing.`);
  process.exit(1);
}
for (const d of ['public/assets', 'public/studios']) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
if (existsSync(`content/${id}/assets`)) cpSync(`content/${id}/assets`, 'public/assets', { recursive: true });
const mark = `content/${id}/assets/studio/mark.svg`;
if (existsSync(mark)) cpSync(mark, `public/studios/${id}.svg`);
console.log(`provider: ${id}`);
