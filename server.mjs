// Production server: serves the built site (dist/) and receives the contact form (POST /api/contact).
// Messages are always written to the logs. Optional delivery (Coolify environment variables):
//   SMTP_HOST, SMTP_PORT (587), SMTP_USER, SMTP_PASS, SMTP_SECURE ("true" for port 465), CONTACT_TO, CONTACT_FROM
//   CONTACT_WEBHOOK: a Discord webhook URL (the message is posted there too)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

const ROOT = process.env.SITE_DIR || join(process.cwd(), 'dist');
const PORT = Number(process.env.PORT || 80);
const HOST = process.env.HOST || '0.0.0.0';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };

let mailer = null;
if (process.env.SMTP_HOST) {
  const nodemailer = (await import('nodemailer')).default;
  mailer = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined });
}

const hits = new Map(); // ip -> [timestamps], max 5 messages per 10 minutes
const limited = (ip) => {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 600_000);
  list.push(now); hits.set(ip, list);
  return list.length > 5;
};
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max);

async function contact(req, res) {
  let body = '';
  for await (const c of req) { body += c; if (body.length > 20_000) return send(res, 413, { ok: false }); }
  let d; try { d = JSON.parse(body); } catch { return send(res, 400, { ok: false }); }
  if (d.website) return send(res, 200, { ok: true }); // honeypot: a bot filled the hidden field
  const m = { provider: clean(d.provider, 40), name: clean(d.name, 120), email: clean(d.email, 200), company: clean(d.company, 160), topic: clean(d.topic, 40),
    budget: clean(d.budget, 40), timeline: clean(d.timeline, 40), message: clean(d.message, 5000) };
  if (!m.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email) || m.message.length < 10 || !d.consent) return send(res, 422, { ok: false });
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (limited(ip)) return send(res, 429, { ok: false });
  const text = `New message from the ${m.provider} website\n\nName: ${m.name}\nEmail: ${m.email}\nCompany: ${m.company || '-'}\nSubject: ${m.topic}\nBudget: ${m.budget || '-'}\nTimeline: ${m.timeline || '-'}\n\n${m.message}`;
  console.log(`[contact] ${new Date().toISOString()}\n${text}\n`);
  const jobs = [];
  if (mailer && process.env.CONTACT_TO) jobs.push(mailer.sendMail({ from: process.env.CONTACT_FROM || process.env.SMTP_USER, to: process.env.CONTACT_TO, replyTo: m.email, subject: `[${m.provider}] ${m.topic}: ${m.name}`, text }));
  if (process.env.CONTACT_WEBHOOK) jobs.push(fetch(process.env.CONTACT_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: text.slice(0, 1900) }) }));
  const out = await Promise.allSettled(jobs);
  out.filter((o) => o.status === 'rejected').forEach((o) => console.error('[contact] delivery failed:', o.reason?.message || o.reason));
  if (jobs.length && out.every((o) => o.status === 'rejected')) return send(res, 502, { ok: false });
  send(res, 200, { ok: true });
}

function send(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); }

async function file(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  p = normalize(p).replace(/^(\.\.[/\\])+/, '');
  let f = join(ROOT, p);
  if (!f.startsWith(ROOT)) return send(res, 403, {});
  try {
    const s = await stat(f);
    if (s.isDirectory()) {
      if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' }); return res.end(); }
      f = join(f, 'index.html');
    }
    const ext = extname(f);
    const data = await readFile(f);
    const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
    headers['Cache-Control'] = ext === '.html' ? 'no-cache' : 'public, max-age=2592000';
    if (ext === '.mp4' && req.headers.range) {
      const [a, b] = req.headers.range.replace('bytes=', '').split('-');
      const start = a === '' ? Math.max(0, data.length - Number(b)) : Number(a);
      const end = a === '' || !b ? data.length - 1 : Math.min(Number(b), data.length - 1);
      if (!(start <= end)) { res.writeHead(416, { 'Content-Range': `bytes */${data.length}` }); return res.end(); }
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${data.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
      return res.end(data.subarray(start, end + 1));
    }
    res.writeHead(200, { ...headers, 'Accept-Ranges': 'bytes' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    const nf = await readFile(join(ROOT, '404.html')).catch(() => 'Not found');
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(nf);
  }
}

createServer((req, res) => {
  if (req.url.startsWith('/api/contact')) return req.method === 'POST' ? contact(req, res).catch((e) => (console.error(e), send(res, 500, { ok: false }))) : send(res, 405, {});
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, {});
  file(req, res);
}).listen(PORT, HOST, () => console.log(`site on http://${HOST}:${PORT} (mail: ${mailer ? 'smtp' : 'off'}, webhook: ${process.env.CONTACT_WEBHOOK ? 'on' : 'off'})`));
