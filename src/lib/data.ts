import hub from '../../hub/site.json';

export type QA = { q: string; a: string };
export type Named = { name: string; text: string };
export type Pic = Named & { img?: string | string[] };
export type Symbols = { tiers: string[]; note: string; pays: { img: string; name: string; values: string[] }[]; special: (Named & { img: string[] })[] };
export type Slot = {
  slug: string; provider: string; order: number; name: string; tagline: string; genre: string;
  status: 'live' | 'soon' | 'dev'; released?: string; color: string; summary: string;
  about: string[]; howToPlay: string[];
  specs: Record<string, string>; tags: string[];
  features: Pic[]; bonuses: Pic[]; faq: QA[]; symbols?: Symbols;
  keyHasLogo: boolean; playUrl: string;
  gallery: string[]; hasLogo: boolean; tile?: string; hubTile?: string; shot?: string; slide?: string; video?: string; poster?: string;
};
export type Provider = {
  id: string; order: number; name: string; domain: string; tagline: string; description: string; keywords: string[];
  intro: string[]; about: string; story: string[]; values: Named[];
  color: string; colorInk: string; mark: string; platform: string; email: string;
  socials: { label: string; url: string }[];
};

const id = process.env.PROVIDER || 'akilabs';
const providerFiles = import.meta.glob('../../content/*/provider.json', { eager: true, import: 'default' });
const slotFiles = import.meta.glob('../../content/*/slots/*.json', { eager: true, import: 'default' });
const assetFiles = Object.keys(import.meta.glob('../../content/*/assets/**/*.{webp,png,jpg,svg,mp4}'));

const pid = (f: string) => f.split('/')[3];

export const providers: Provider[] = Object.entries(providerFiles)
  .map(([f, p]) => ({ id: pid(f), ...(p as Omit<Provider, 'id'>) }))
  .sort((a, b) => a.order - b.order);
/** The hub (slots.akinaru.fr, PROVIDER=slots): every slot of every provider; its pages are in hub/. */
export const isHub = id === 'slots';
const found = isHub ? ({ id, ...hub } as Provider) : providers.find((p) => p.id === id);
if (!found) throw new Error(`Unknown provider ${id}`);
export const provider: Provider = found;
export const siblings = providers.filter((p) => p.id !== id);
export const siteUrl = (p: Provider) => `https://${p.domain}`;

const assetsOf = (prov: string, slug: string) =>
  assetFiles.filter((f) => f.startsWith(`../../content/${prov}/assets/${slug}/`)).map((f) => f.split('/').pop()!);

export const allSlots: Slot[] = Object.entries(slotFiles)
  .filter(([, s]) => !(s as any).hidden) // "hidden": true in the slot JSON takes it off every site
  .map(([f, s]) => {
    const slug = f.split('/').pop()!.replace('.json', '');
    const prov = pid(f);
    const files = assetsOf(prov, slug);
    return {
      slug, provider: prov, ...(s as any),
      gallery: files.filter((n) => n.startsWith('scene-')).sort(),
      hasLogo: files.includes('logo.webp'),
      tile: files.includes('tile.webp') ? 'tile.webp' : undefined,
      hubTile: ['tile.webp', 'hub-tile.webp'].find((n) => files.includes(n)),
      shot: files.includes('shot.webp') ? 'shot.webp' : undefined,
      slide: files.includes('slide.webp') ? 'slide.webp' : files.find((n) => n.startsWith('scene-')),
      video: files.includes('gameplay.mp4') ? 'gameplay.mp4' : undefined,
      poster: files.includes('gameplay-poster.webp') ? 'gameplay-poster.webp' : undefined,
    } as Slot;
  })
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
const RANK = { live: 0, soon: 1, dev: 2 };
export const slots = isHub
  ? [...allSlots].sort((a, b) => RANK[a.status] - RANK[b.status] || (b.released ?? '').localeCompare(a.released ?? ''))
  : allSlots.filter((s) => s.provider === id);
export const slotsOf = (p: string) => allSlots.filter((s) => s.provider === p);

export const asset = (slug: string, file: string) => `/assets/${slug}/${file}`;
export const STATUS: Record<Slot['status'], string> = { live: 'Out now', soon: 'Coming soon', dev: 'In the lab' };
export const SPEC_LABELS: Record<string, string> = { grid: 'Grid', pays: 'Pays', rtp: 'RTP', maxWin: 'Max win', modes: 'Bet modes' };

// figures shown on the home and studio pages, read from the slots
const rtps = [...new Set(slots.map((s) => s.specs.rtp))].sort();
export const RTP = rtps.length > 1 ? `${rtps[0]} to ${rtps.at(-1)}` : rtps[0] ?? '96.20%';
export const RTP_STAT = rtps.length > 1 ? `${parseInt(rtps[0])}%+` : RTP;
const win = (s: Slot) => Number(s.specs.maxWin.replace(/\D/g, ''));
export const MAX_WIN = slots.length ? [...slots].sort((a, b) => win(b) - win(a))[0].specs.maxWin : '5,000×';
