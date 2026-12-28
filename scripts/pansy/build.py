"""Builds the new Pansy assets: each pose (transparent WebP), its half- and fully-closed blink overlays,
and the animated wave intro. Usage: python3 -I build.py <frames dir> <uploads dir> <out dir>"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from PIL import Image
from matte import matte
from blink import phase_shift, gray, overlay

F, U, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
frame = lambda n: os.path.join(F, f"{n:03d}.png")
E58 = [(227, 160), (294, 157)]
box = (170, 100, 350, 210)
base58 = Image.open(frame(58))


def closed_src(n):
    dy, dx = phase_shift(gray(base58, box), gray(Image.open(frame(n)), box))
    return Image.open(frame(n)), [(x - dx, y - dy) for x, y in E58]


HALF, CLOSED = closed_src(62), closed_src(63)

POSES = {
    # name: (source, eye centres, eye mask scale, background mode)
    "wave": (frame(58), E58, (1, 1), "white"),
    "think": (frame(95), [(245, 172), (312, 162)], (1, 1), "white"),
    "present": (frame(144), [(217, 185), (280, 160)], (1, 1.1), "white"),
    "cheer": (U + "c74e1d54-image__14_.jpg", [(620, 407), (782, 442)], (1.15, 1.1), "white"),
    "front": (U + "a018e604-image__16_.jpg", [(615, 415), (785, 420)], (1, 1), "white"),
    "pot": (U + "08f8ec56-image__15_.jpg", [(585, 390), (722, 415)], (1, 1.3), "white"),
}


def bbox_of(img, pad=0.03):
    a = np.asarray(img)[..., 3] > 24
    ys, xs = np.where(a)
    h, w = a.shape
    p = int(pad * max(h, w))
    return (max(xs.min() - p, 0), max(ys.min() - p, 0), min(xs.max() + p + 1, w), min(ys.max() + p + 1, h))


# The wave intro (frames 0..58) and the wave still share one crop so the clip settles exactly on the still.
wave_frames = [matte(frame(n)) for n in range(1, 59)]
wb = [bbox_of(f) for f in wave_frames]
wave_box = (min(b[0] for b in wb), min(b[1] for b in wb), max(b[2] for b in wb), max(b[3] for b in wb))

meta = {}
for name, (src, eyes, k, mode) in POSES.items():
    im = Image.open(src).convert("RGB")
    cut = wave_frames[-1] if name == "wave" else matte(src, mode)
    crop = wave_box if name == "wave" else bbox_of(cut)
    scale = min(1.0, 720 / (crop[3] - crop[1]))
    size = (round((crop[2] - crop[0]) * scale), round((crop[3] - crop[1]) * scale))
    fin = lambda x: x.crop(crop).resize(size, Image.LANCZOS)
    fin(cut).save(f"{OUT}/pansy-{name}.webp", quality=88, method=6)
    for tag, (s_img, s_eyes) in (("blink-half", HALF), ("blink", CLOSED)):
        ov = overlay(s_img, s_eyes, im.size, eyes, base=im, eye_scale=k)
        fin(ov).save(f"{OUT}/pansy-{name}-{tag}.webp", quality=88, method=6)
    eyes_out = [[round((x - crop[0]) * scale / size[0], 4), round((y - crop[1]) * scale / size[1], 4)] for x, y in eyes]
    meta[name] = {"width": size[0], "height": size[1], "eyes": eyes_out}
    print(name, size)

# Wave intro frames, same crop as the wave still; encoded to a transparent WebM with ffmpeg afterwards.
os.makedirs(f"{OUT}/intro-frames", exist_ok=True)
for i, f in enumerate(wave_frames):
    f.crop(wave_box).save(f"{OUT}/intro-frames/{i:03d}.png")
json.dump(meta, open(f"{OUT}/meta.json", "w"), indent=1)
