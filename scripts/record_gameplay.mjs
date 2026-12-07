// node rec.mjs <slotDir> <outDir> <seconds> [mode]
import { chromium } from '/Users/maximegallotta/Documents/Developpement/Slots/AdrenaForge/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
const [slot, out, secs = '40', event = '', mode = 'base'] = process.argv.slice(2);
const dir = `/Users/maximegallotta/Documents/Developpement/Slots/${slot}`;
const GP = 3681, RP = 3682;
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const kids = [
  spawn('python3', ['-m', 'http.server', String(GP), '--bind', '127.0.0.1', '--directory', `${dir}/dist`], { stdio: 'ignore' }),
  spawn(process.execPath, ['tools/mock-rgs.mjs', '--port', String(RP), '--balance', '100000'], { cwd: dir, stdio: 'ignore' }),
];
await new Promise(r => setTimeout(r, 1500));
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--mute-audio', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  const url = event ? `http://127.0.0.1:${GP}/?replay=true&game=g&version=1&mode=${mode}&event=${event}&amount=1000000&rgs_url=http://127.0.0.1:${RP}/rgs&lang=en&currency=USD&device=desktop` : `http://127.0.0.1:${GP}/?sessionID=rec${Date.now()}&rgs_url=http://127.0.0.1:${RP}/rgs&lang=en&currency=USD&device=desktop`;
  await p.goto(url, { waitUntil: 'load' });
  console.log('gl', await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); const d = c?.getExtension('WEBGL_debug_renderer_info'); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'none'; }));
  const startSel = event ? '[data-testid="replay-go"]' : '[data-testid="continue"]';
  await p.waitForSelector(startSel, { timeout: 60000 }).catch(() => console.log('no start button'));
  await p.waitForTimeout(1500);
  const cdp = await p.context().newCDPSession(p);
  let n = 0; const t0 = Date.now();
  cdp.on('Page.screencastFrame', async f => {
    writeFileSync(`${out}/f${String(n++).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64'));
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1600, maxHeight: 900, everyNthFrame: 1 });
  await p.click(startSel).catch(() => p.mouse.click(800, 450));
  const end = Date.now() + Number(secs) * 1000;
  await p.waitForTimeout(2500);
  if (event) {
    while (Date.now() < end) {
      if (await p.$('[data-testid="replay-again"]')) { await p.waitForTimeout(1500); break; }
      if (await p.$('[data-testid="bonus-intro"]')) await p.waitForTimeout(1800).then(() => p.click('[data-testid="bonus-intro"]').catch(() => {}));
      await p.waitForTimeout(400);
    }
  } else while (Date.now() < end) { await p.keyboard.press('Space'); await p.waitForTimeout(4500); }
  await cdp.send('Page.stopScreencast');
  writeFileSync(`${out}/meta.json`, JSON.stringify({ n, secs: (Date.now() - t0) / 1000 })); console.log('frames', n, 'fps', (n / ((Date.now() - t0) / 1000)).toFixed(1));
  await p.screenshot({ path: `${out}-last.png` });
} finally { await b.close(); kids.forEach(k => k.kill()); }
