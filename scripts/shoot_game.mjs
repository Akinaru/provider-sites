// Sharp 1920x1080 screenshots of a real round, to pick the game screenshot shown on the home page (shot.webp).
// node scripts/shoot_game.mjs <slot-folder> <out-dir> <event-id> [mode] [every-ms]
// The slot's dist/ (served here) + its mock RGS, silent headless Chrome, replay of a book event.
import { chromium } from '/Users/maximegallotta/Documents/Developpement/Slots/AdrenaForge/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, readFileSync, existsSync, statSync } from 'node:fs';
import http from 'node:http';
import { join, extname } from 'node:path';
const [slot, out, event, mode = 'base', every = '700'] = process.argv.slice(2);
const dir = `/Users/maximegallotta/Documents/Developpement/Slots/${slot}`;
const GP = 3683, RP = 3684;
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const web = http.createServer((q, r) => {
  let f = join(dir, 'dist', decodeURIComponent(q.url.split('?')[0]));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
}).listen(GP, '127.0.0.1');
const kids = [
  spawn(process.execPath, ['tools/mock-rgs.mjs', '--port', String(RP), '--balance', '100000'], { cwd: dir, stdio: 'ignore' }),
];
let b;
try {
  await new Promise(r => setTimeout(r, 1500));
  b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
    args: ['--mute-audio', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(`http://127.0.0.1:${GP}/?replay=true&game=g&version=1&mode=${mode}&event=${event}&amount=1000000&rgs_url=http://127.0.0.1:${RP}/rgs&lang=en&currency=USD&device=desktop`, { waitUntil: 'load' });
  await p.waitForSelector('[data-testid="replay-go"]', { timeout: 60000 });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/s000.png` });
  await p.click('[data-testid="replay-go"]');
  const end = Date.now() + 120000; let n = 1;
  while (Date.now() < end) {
    await p.waitForTimeout(Number(every));
    if (await p.$('[data-testid="replay-again"]')) break;
    if (await p.$('[data-testid="bonus-intro"]')) await p.click('[data-testid="bonus-intro"]').catch(() => {});
    await p.screenshot({ path: `${out}/s${String(n++).padStart(3, '0')}.png` });
  }
  console.log(slot, 'shots', n);
} finally { if (b) await b.close(); kids.forEach(k => k.kill()); web.close(); }
