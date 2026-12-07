import sys, json, glob, subprocess, os
from PIL import Image, ImageStat
d, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(f'{d}/f*.jpg')); meta = json.load(open(f'{d}/meta.json'))
fps = meta['n'] / meta['secs']
def bright(f): return sum(ImageStat.Stat(Image.open(f).convert('L').resize((64, 36))).mean)
start = next(i for i in range(0, len(fs), 5) if bright(fs[i]) > 80)
start += int(fps * 0.4)
os.makedirs(os.path.dirname(out), exist_ok=True)
lst = f'{d}/list.txt'
with open(lst, 'w') as fh:
    for f in fs[start:]: fh.write(f"file '{os.path.abspath(f)}'\nduration {1/fps:.5f}\n")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', 'scale=1280:720:flags=lanczos,fps=30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '31', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out], check=True)
Image.open(fs[start + int(fps * 3)]).convert('RGB').resize((1280, 720), Image.LANCZOS).save(out.replace('.mp4', '-poster.webp'), 'WEBP', quality=80)
print(out, 'start', start, 'dur', (len(fs) - start) / fps, os.path.getsize(out) // 1024, 'KB')
