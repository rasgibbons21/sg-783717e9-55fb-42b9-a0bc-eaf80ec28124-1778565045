"""Background removal for the new Pansy art (white or soft beige studio backgrounds).
Usage: python3 -I matte.py in.jpg out.png [mode]   mode: white | gradient
Writes an RGBA PNG the same size as the input; the floor shadow is kept as a soft real shadow."""
import sys
import numpy as np
from PIL import Image, ImageFilter


def bg_estimate(a):
    # Smooth quadratic surface per channel, fitted to the outer 30px band and the empty top 15%.
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    band = np.zeros((h, w), bool)
    band[:30] = band[-30:] = True; band[:, :30] = band[:, -30:] = True; band[: int(h * 0.15)] = True
    x = xx / w; y = yy / h
    basis = lambda X, Y: np.stack([np.ones_like(X), X, Y, X * X, Y * Y, X * Y, X**3, Y**3, X * X * Y, X * Y * Y], -1)
    B = basis(x[band], y[band])
    full = basis(x, y)
    out = np.empty_like(a)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(B, a[..., c][band], rcond=None)
        out[..., c] = full @ coef
    return out


def flood(cand):
    seed = np.zeros_like(cand)
    seed[0, :] = cand[0, :]; seed[-1, :] = cand[-1, :]; seed[:, 0] = cand[:, 0]; seed[:, -1] = cand[:, -1]
    m = seed
    while True:
        n = m.copy()
        n[1:, :] |= m[:-1, :]; n[:-1, :] |= m[1:, :]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
        n &= cand
        if (n == m).all():
            return m
        m = n


def matte(src, mode="white"):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    lum = a.mean(axis=2)
    spread = a.max(axis=2) - a.min(axis=2)
    if mode == "white":
        border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
        bg = np.broadcast_to(np.median(border, 0), a.shape).astype(np.float32)
        cand = (spread < 9) & (lum > 170)
    else:
        bg = bg_estimate(a)
        diff = np.abs(a - bg).max(axis=2)
        cand = (diff < 16) | ((spread < 9) & (lum < bg.mean(axis=2)) & (lum > 140))
    region = flood(cand)
    # Shadow strength inside the background region: how much darker than the background it is.
    bgl = bg.mean(axis=2)
    shadow = np.clip((bgl - lum - 5) / 60.0, 0, 1) * 0.5
    shadow[~region] = 0
    obj = (~region).astype(np.float32)
    # Drop stray specks (video compression noise): object pixels with almost no object around them.
    dens = np.asarray(Image.fromarray((obj * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(15))).astype(np.float32) / 255
    obj[dens < 0.08] = 0
    objimg = Image.fromarray((obj * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.9))
    oa = np.asarray(objimg).astype(np.float32) / 255.0
    # Un-mix the background from soft edge pixels so no light fringe is left.
    safe = np.maximum(oa, 0.05)[..., None]
    rgb = np.clip((a - (1 - oa[..., None]) * bg) / safe, 0, 255)
    rgb = np.where(oa[..., None] > 0.97, a, rgb)
    # Composite the soft shadow (dark plum) under the object.
    sh = Image.fromarray((shadow * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))
    sa = np.asarray(sh).astype(np.float32) / 255.0
    alpha = oa + sa * (1 - oa)
    shadow_rgb = np.array([45, 30, 60], np.float32)
    out = (rgb * oa[..., None] + shadow_rgb * (sa * (1 - oa))[..., None]) / np.maximum(alpha, 1e-4)[..., None]
    rgba = np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")


if __name__ == "__main__":
    matte(sys.argv[1], sys.argv[3] if len(sys.argv) > 3 else "white").save(sys.argv[2])
