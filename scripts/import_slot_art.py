"""Copies each slot's marketing art from the local slot folders into content/<provider>/assets.
Run from the provider-sites folder on the studio Mac: python3 scripts/import_slot_art.py
(the slot folders sit next to this repo; they are not needed to build the site)."""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SLOTS = ROOT.parent
sys.path.insert(0, str(SLOTS / 'aki-labs-skills/skills/aki-art-production/tools'))
from cutlib import soft_cut  # cut by the exact background colour

PROVIDER_OF = {'cocktail-mambo': 'ouja', 'cristiane-spa': 'ouja', 'frame-fever': 'palmclub', 'angel-crush': 'hotbrownie', 'groove-bot': 'botl', 'hay-babe': 'botl'}  # every other slot is Aki Labs
OUT = None

def save(img, dest, width, q=82):
    slot = dest.split('/')[0]
    dest = ROOT / 'content' / PROVIDER_OF.get(slot, 'akilabs') / 'assets' / dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    if img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.save(dest, 'WEBP', quality=q, method=6)
    print(dest.relative_to(ROOT), img.size)

def trim(img):
    return img.crop(img.getchannel('A').getbbox())

def src(p):
    return Image.open(SLOTS / p)

JOBS = {
    'grumpy-mole': {
        'key': 'grumpy-mole/public/art/grumpy_mole_1920x1080.png',
        'slide': 'grumpy-mole/public/art/scenes/base-landscape.webp',
        'gallery': ['grumpy-mole/public/art/scenes/base-landscape.webp', 'grumpy-mole/public/art/scenes/bonus-landscape-pc.webp'],
    },
    'ice-cold-agent': {
        'key': 'ice-cold-agent/art-source/thumbnail/thumbnail.png',
        'logo': 'ice-cold-agent/art-source/thumbnail/v2/title.png',
        'slide': 'ice-cold-agent/public/art/scenes/base-landscape.webp',
        'gallery': ['ice-cold-agent/public/art/screens/missions/key-gala.webp', 'ice-cold-agent/public/art/screens/missions/key-yacht.webp',
                    'ice-cold-agent/public/art/screens/missions/key-heliport.webp'],
    },
    'carnival-snacks': {
        'key': '_aside/carnival-snacks/thumbnail-jobs-2026-12-05/thumbnail-16x9.png',
        'logo_cut': 'carnival-snacks/art-source/logo/raw/master.png',
        'slide': 'carnival-snacks/public/art/scenes/base-landscape.webp',
        'gallery': ['carnival-snacks/public/art/scenes/base-landscape.webp', 'carnival-snacks/public/art/scenes/caravan/bg.webp',
                    'carnival-snacks/public/art/scenes/kitchen/bg.webp', 'carnival-snacks/public/art/scenes/coldroom/bg.webp'],
    },
    'cocktail-mambo': {
        # key: art-source/cocktail-mambo-key.png = thumbnails/background-16x9.png + thumbnails/character.png (logo added by the page)
        'key': 'provider-sites/art-source/cocktail-mambo-key.png',
        'logo': 'cocktail-mambo-workshop/art-source/raw/logo/logo.webp',
        'slide': 'cocktail-mambo/public/art/scenes/terrace/bg.webp',
        'gallery': ['cocktail-mambo/public/art/scenes/bar/bg.webp', 'cocktail-mambo/public/art/scenes/terrace/bg.webp',
                    'cocktail-mambo/public/art/scenes/terrace-day/bg.webp', 'provider-sites/art-source/cocktail-mambo-freespins.png'],
    },
    'angel-crush': {
        # key: thumbnails/background-16x9.png + thumbnails/character.png; logo: public/art/ui/titles parts put back together
        'key': 'provider-sites/art-source/angel-crush-key.png',
        'logo': 'provider-sites/art-source/angel-crush-logo.png',
        'slide': 'angel-crush/thumbnails/background-16x9.png',
        'gallery': ['angel-crush/public/art/scenes/sunset/bg.webp', 'provider-sites/art-source/angel-crush-play-1.webp',
                    'provider-sites/art-source/angel-crush-play-2.webp', 'provider-sites/art-source/angel-crush-play-3.webp'],
    },
    'groove-bot': {
        # key: thumbnails/background-16x9.png + thumbnails/character.png; logo: public/art/ui/titles parts put back together
        'key': 'provider-sites/art-source/groove-bot-key.png',
        'logo': 'provider-sites/art-source/groove-bot-logo.png',
        'slide': 'groove-bot/thumbnails/background-16x9.png',
        'gallery': ['groove-bot/public/art/scenes/loft/bg.webp', 'groove-bot/public/art/scenes/loft-night/bg.webp',
                    'groove-bot/thumbnails/background-16x9.png', 'groove-bot/public/art/transitions/blind.webp'],
    },
    'kebab-babe': {
        # key: thumbnails/background-16x9.png + thumbnails/character.png; logo: public/art/ui/titles parts put back together;
        # scenes: public/art/scenes/<name> layers flattened at rest
        'key': 'provider-sites/art-source/kebab-babe-key.png',
        'logo': 'provider-sites/art-source/kebab-babe-logo.png',
        'slide': 'provider-sites/art-source/kebab-babe-shop.png',
        'gallery': ['provider-sites/art-source/kebab-babe-shop.png', 'provider-sites/art-source/kebab-babe-night.png',
                    'provider-sites/art-source/kebab-babe-sunset.png', 'kebab-babe/thumbnails/background-16x9.png'],
    },
    'astro-buddies': {
        # key: Moon scene (bg + props from the manifest) + Spine rest poses of the astronaut and the satellite;
        # logo: public/art/ui/titles parts put back together (logo-parts.json); scenes: decor composites from the manifests
        'key': 'provider-sites/art-source/astro-buddies-key.png',
        'logo': 'provider-sites/art-source/astro-buddies-logo.png',
        'slide': 'provider-sites/art-source/astro-buddies-moon.png',
        'gallery': ['provider-sites/art-source/astro-buddies-moon.png', 'provider-sites/art-source/astro-buddies-cockpit.png',
                    'provider-sites/art-source/astro-buddies-meteor.png', 'astro-buddies/public/art/transitions/doors.webp'],
    },
    'hay-babe': {
        # key: thumbnails/background-16x9.png + thumbnails/character.png; logo: public/art/ui/titles parts put back together;
        # gallery: living decors drawn still (garden view shifted to hide a leftover mark on the crate)
        'key': 'provider-sites/art-source/hay-babe-key.png',
        'logo': 'provider-sites/art-source/hay-babe-logo.png',
        'slide': 'hay-babe/thumbnails/background-16x9.png',
        'gallery': ['provider-sites/art-source/hay-babe-scene-1.png', 'provider-sites/art-source/hay-babe-scene-2.png',
                    'provider-sites/art-source/hay-babe-scene-3.png', 'provider-sites/art-source/hay-babe-scene-4.png'],
    },
    'cristiane-spa': {
        # key: thumbnails/background-16x9.png + thumbnails/character.png; logo: public/art/ui/titles parts put back together;
        # play pictures: scripts/shoot_game.mjs
        'key': 'provider-sites/art-source/cristiane-spa-key.png',
        'logo': 'provider-sites/art-source/cristiane-spa-logo.png',
        'slide': 'provider-sites/art-source/cristiane-spa-key.png',
        'gallery': ['cristiane-spa/thumbnails/background-16x9.png', 'provider-sites/art-source/cristiane-spa-play-1.png',
                    'provider-sites/art-source/cristiane-spa-play-2.png', 'provider-sites/art-source/cristiane-spa-play-3.png'],
    },
    'frame-fever': {
        # key: thumbnails/background-16x9.png + thumbnails/character.png; logo: public/art/ui/titles parts put back together;
        # play pictures: scripts/shoot_game.mjs
        'key': 'provider-sites/art-source/frame-fever-key.png',
        'logo': 'provider-sites/art-source/frame-fever-logo.png',
        'slide': 'provider-sites/art-source/frame-fever-key.png',
        'gallery': ['provider-sites/art-source/frame-fever-play-1.png', 'provider-sites/art-source/frame-fever-play-2.png',
                    'frame-fever/public/art/transitions/comic.webp', 'frame-fever/public/art/transitions/comic-workshop.webp'],
    },
}

ONLY = sys.argv[1:]  # optional: slot names to import, e.g. angel-crush
for slot, j in JOBS.items():
    if ONLY and slot not in ONLY:
        continue
    key = src(j['key']).convert('RGB')
    save(key, f'{slot}/key.webp', 1920)
    save(key, f'{slot}/card.webp', 960)
    if 'logo' in j:
        save(trim(src(j['logo']).convert('RGBA')), f'{slot}/logo.webp', 900, 90)
    if 'logo_cut' in j:
        save(trim(soft_cut(SLOTS / j['logo_cut'])), f'{slot}/logo.webp', 900, 90)
    shot = ROOT / 'art-source' / f'{slot}-shot.png'  # game screenshot for the home page (scripts/shoot_game.mjs)
    if shot.exists():
        save(Image.open(shot).convert('RGB'), f'{slot}/shot.webp', 1920, 86)
    if 'slide' in j:
        save(src(j['slide']).convert('RGB'), f'{slot}/slide.webp', 1920)
    for i, g in enumerate(j.get('gallery', []), 1):
        save(src(g).convert('RGB'), f'{slot}/scene-{i}.webp', 1600)

# studio marks
for pid, svg in [('akilabs', 'providers/aki-labs-brand/logo-mark/final/aki-mark.svg'), ('ouja', 'providers/ouja-games-brand/logo-mark/final/ouja-mark.svg'),
                 ('hotbrownie', 'providers/hot-brownie-games-brand/logo-mark/final/hot-brownie-mark.svg'),
                 ('botl', 'providers/botl-games-brand/logo-mark/final/botl-mark.svg'),
                 ('palmclub', 'providers/palm-club-brand/logo-mark/final/palm-club-mark.svg')]:
    d = ROOT / 'content' / pid / 'assets/studio'
    d.mkdir(parents=True, exist_ok=True)
    (d / 'mark.svg').write_bytes((SLOTS / svg).read_bytes())
# gameplay videos: scripts/record_gameplay.mjs + scripts/encode_gameplay.py (they are not rebuilt here)
