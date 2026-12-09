"""Copies each slot's official lobby tile into the site.

Rule: the official 3:4 tile of a slot lives in its own folder, `<slot>/thumbnails/<provider>_<slot>_3x4.png`
(for example `angel-crush/thumbnails/hot-brownie-games_angel-crush_3x4.png`). It is the tile uploaded to
Stake Engine. If the file is not there yet, the game is not on Engine yet: the site shows no tile for it
(the game card falls back to card.webp) and the tile will be added later, by running this script again.

Run from the provider-sites folder on the studio Mac: python3 scripts/sync_tiles.py
Then commit content/*/assets/*/tile.webp. The slot folders are not needed to build the site.

Older slots without a thumbnails/ folder (Grumpy Mole, Carnival Snacks, Ice Cold Agent) keep the tile
already committed in the site.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SLOTS = ROOT.parent

for slot_json in sorted(ROOT.glob('content/*/slots/*.json')):
    provider, slot = slot_json.parts[-3], slot_json.stem
    thumbs = SLOTS / slot / 'thumbnails'
    dest = ROOT / 'content' / provider / 'assets' / slot / 'tile.webp'
    if not thumbs.is_dir():
        print(f'{provider}/{slot}: no thumbnails/ folder, tile kept as is ({"yes" if dest.exists() else "none"})')
        continue
    found = sorted(thumbs.glob(f'*_{slot}_3x4.png'))
    if not found:
        if dest.exists():
            dest.unlink()
        print(f'{provider}/{slot}: no tile in thumbnails/ yet (not on Engine): no tile shown')
        continue
    img = Image.open(found[0]).convert('RGB')
    if img.size != (408, 546):
        img = img.resize((408, 546), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, 'WEBP', quality=88, method=6)
    print(f'{provider}/{slot}: tile from {found[0].relative_to(SLOTS)}')
