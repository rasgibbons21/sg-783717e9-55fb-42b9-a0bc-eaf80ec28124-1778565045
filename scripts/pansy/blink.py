"""Blink overlays for the new Pansy.
Closed (and half-closed) eyes come from the blink frames of Ras's video. They are moved onto each pose
with a similarity transform that maps the video's eye centres onto the pose's eye centres, colour-matched
at the edge, and cut out with a soft oval mask. Output: RGBA overlays the same size as the pose image."""
import numpy as np
from PIL import Image, ImageFilter


def phase_shift(a, b):
    """Shift (dy, dx) that moves b onto a (grayscale float arrays of equal size)."""
    A = np.fft.fft2(a - a.mean()); B = np.fft.fft2(b - b.mean())
    R = A * np.conj(B); R /= np.abs(R) + 1e-9
    r = np.abs(np.fft.ifft2(R))
    dy, dx = np.unravel_index(r.argmax(), r.shape)
    h, w = a.shape
    if dy > h // 2: dy -= h
    if dx > w // 2: dx -= w
    return dy, dx


def gray(im, box):
    return np.asarray(im.convert("L").crop(box)).astype(np.float32)


def similarity(src_pts, dst_pts):
    """Affine matrix (for PIL, dst->src) of the similarity mapping src_pts onto dst_pts."""
    (s1, s2), (d1, d2) = np.array(src_pts, float), np.array(dst_pts, float)
    vs, vd = s2 - s1, d2 - d1
    scale = np.linalg.norm(vd) / np.linalg.norm(vs)
    ang = np.arctan2(vd[1], vd[0]) - np.arctan2(vs[1], vs[0])
    c, s = np.cos(ang) * scale, np.sin(ang) * scale
    M = np.array([[c, -s], [s, c]])
    t = d1 - M @ s1
    Minv = np.linalg.inv(M)
    tinv = -Minv @ t
    return (Minv[0, 0], Minv[0, 1], tinv[0], Minv[1, 0], Minv[1, 1], tinv[1])


def overlay(src, src_eyes, dst_size, dst_eyes, base=None, rx=0.52, ry=0.40, ry_top=0.31, feather=0.03, eye_scale=(1.0, 1.0)):
    """Warp src so its eyes land on dst_eyes; return RGBA overlay with a soft mask around both eyes."""
    W, H = dst_size
    warped = src.convert("RGB").transform((W, H), Image.AFFINE, similarity(src_eyes, dst_eyes), Image.BICUBIC)
    d = float(np.linalg.norm(np.subtract(dst_eyes[1], dst_eyes[0])))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    m = np.zeros((H, W), np.float32)
    cx = (dst_eyes[0][0] + dst_eyes[1][0]) / 2
    for (ex, ey), k in zip(dst_eyes, eye_scale):
        ryy = np.where(yy < ey, ry_top, ry) * d * k
        outer = (xx < ex) if ex < cx else (xx > ex)
        rxx = np.where(outer, rx * 1.3, rx) * d * k
        e = ((xx - ex) / rxx) ** 2 + ((yy - ey) / ryy) ** 2
        m = np.maximum(m, np.clip((1 - e) / 0.25, 0, 1))
    mask = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(float(feather * d)))
    ma = np.asarray(mask).astype(np.float32) / 255
    w = np.asarray(warped).astype(np.float32)
    if base is not None:
        # Match colour on the soft rim of the mask so the patch melts into the face.
        b = np.asarray(base.convert("RGB")).astype(np.float32)
        rim = (ma > 0.05) & (ma < 0.6)
        w = np.clip(w + (b[rim].mean(0) - w[rim].mean(0)), 0, 255)
    return Image.fromarray(np.dstack([w, ma * 255]).astype(np.uint8), "RGBA")
