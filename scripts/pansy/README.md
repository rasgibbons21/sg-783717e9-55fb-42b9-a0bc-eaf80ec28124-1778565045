# Pansy mascot assets

How the files in `public/pansy` were made from Ras's Dec 2026 mascot pictures and clip.

1. `ffmpeg -i clip.mp4 frames/%03d.png` (24 fps, 145 frames).
2. `python3 -I build.py frames/ uploads/ out/` cuts out each pose (`matte.py`), makes the half-shut and shut
   blink overlays from the clip's closed-eye frames 62 and 63 (`blink.py`), and writes `meta.json`
   (sizes and eye centres, copied into `src/config/pansyPoses.ts`).
3. Wave intro: `ffmpeg -framerate 24 -i out/intro-frames/%03d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 36 -an pansy-wave-intro.webm`

The upload file names inside `build.py` are the ones from the chat where Ras sent the art.
