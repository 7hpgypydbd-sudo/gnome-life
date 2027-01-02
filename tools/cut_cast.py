"""Cut the new-look neighbours (art day 26, painted in ChatGPT on flat magenta) into clean sprites.

usage: python3 tools/cut_cast.py SRC_DIR OUT_DIR
  SRC_DIR: the full-size pictures (02-mabel.png ...), OUT_DIR: usually sprites/
Writes cast-folk-<id>[-N].webp (standing figure, 600 px tall) and cast-face-<id>.webp (96 x 96 journal face) for each
neighbour in CAST below. The sandbox garden shows these in place of folk-<id> / face-<id> (index.html NEW_CAST).

Cleaning: the background is found by a flood from the picture's edge over magenta-ish pixels (so pink hats, lilac
shawls and plum cloaks inside the figure are never touched), plus closed magenta holes (between an arm and the body).
Each edge pixel is then unmixed: how much of it is background is measured along the line from the magenta to the
nearest solid colour of the figure, and the magenta share is taken back out, so loose hair ends in its own colour
instead of a pink fringe. Barnaby's hat is turned from near-red to a browner rust-orange (red stays Wendel's colour).
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

# source file, sprite key, face box (left, top, size as fractions of the cut figure's width/height; None = auto)
CAST = [
    ('02-mabel.png', 'mabel'),
    ('03-tobias.png', 'tobias'),
    ('04-rowan.png', 'fernsby'),
    ('05-ivy.png', 'fernsby-2'),
    ('06-posy.png', 'fernsby-3'),
    ('07-pip.png', 'fernsby-4'),
    ('08b-bert-lavender-hat.png', 'pebbleworth'),
    ('09-mags.png', 'pebbleworth-2'),
    ('10-clem.png', 'clem'),
    ('11-barnaby.png', 'barnaby'),
    ('12-nettle.png', 'nettle'),
    ('13-juniper.png', 'juniper'),
    ('04b-rowan-holding-twig-right.png', 'fernsby-twig'),   # spare: Rowan with his water-finding twig (his arrival)
    ('06b-posy-puddle-jump.png', 'fernsby-3-jump'),         # spare: Posy jumping in a puddle
]
HEIGHT = 600
# journal faces, one per household: figure key -> (household id, zoom, nudge up)
FACES = {'mabel': ('mabel', 1.0, 0), 'tobias': ('tobias', 1.0, 0), 'fernsby': ('fernsby', 0.8, 0.03), 'pebbleworth': ('pebbleworth', 1.3, 0.03),
         'clem': ('clem', 0.8, 0), 'barnaby': ('barnaby', 1.35, 0.05), 'nettle': ('nettle', 0.74, 0), 'juniper': ('juniper', 0.8, 0)}


def rgb2hsv(c):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    mx, mn = c.max(-1), c.min(-1); d = mx - mn + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0)
    return h, s, mx


def hsv2rgb(h, s, v):
    h = (h % 360) / 60; i = np.floor(h).astype(int) % 6; f = h - np.floor(h)
    p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    out = np.stack([np.choose(i, [v, q, p, p, t, v]), np.choose(i, [t, v, v, q, p, p]), np.choose(i, [p, p, t, v, v, q])], -1)
    return out


def cut(path):
    C = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    H, W, _ = C.shape
    edge = np.concatenate([C[:4].reshape(-1, 3), C[-4:].reshape(-1, 3), C[:, :4].reshape(-1, 3), C[:, -4:].reshape(-1, 3)])
    B = np.median(edge, 0)
    d = np.linalg.norm(C - B, axis=-1)
    r, g, b = C[..., 0], C[..., 1], C[..., 2]
    mag = np.minimum(r, b) - g                      # magenta strength: ~250 for the background, near 0 for browns and greens
    bgish = (mag > 95) & (d < 230)
    lab, n = ndi.label(bgish)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outside = np.isin(lab, list(border))
    holes, hn = ndi.label(((d < 45) | ((mag > 60) & (r > g + 60) & (b > g + 60))) & ~outside)   # also shaded magenta pockets (a shadow between braid and dress)      # closed pockets of pure background (between arm and body, under a pole)
    if hn:
        sizes = ndi.sum(np.ones_like(d), holes, range(1, hn + 1))
        outside |= np.isin(holes, [i + 1 for i, s in enumerate(sizes) if s > 40])
    solid = ~ndi.binary_dilation(outside, iterations=2)
    # thin hair ends and outlines the painter blended into the magenta look "solid" but are pinkish: near the outside, and not
    # part of a big pink area with a solid middle (Mags's hat, Nettle's plum hat), they count as part-background too
    pinkish = (mag > 22) & (r > g + 20) & (b > g + 10)
    meant = ndi.binary_dilation(ndi.binary_erosion(pinkish & solid, iterations=5), iterations=9)
    near = ndi.distance_transform_edt(~outside) <= 9
    solid &= ~((pinkish & near & ~meant) | (near & (mag > 55)))   # mag > 55: strong magenta, lighter than any painted hat
    # nearest solid pixel's colour for every pixel
    _, (iy, ix) = ndi.distance_transform_edt(~solid, return_indices=True)
    F = C[iy, ix]
    FB = F - B
    alpha = np.clip(((C - B) * FB).sum(-1) / np.maximum((FB * FB).sum(-1), 1), 0, 1)
    alpha[solid] = 1
    alpha[(d < 28)] = 0
    dist = ndi.distance_transform_edt(~solid)
    alpha[dist > 10] = 0                            # far from the figure: only background haze
    # unmix the colour: take the magenta share back out, leaning on the neighbour's solid colour where it is mostly background
    a3 = np.maximum(alpha, 1e-3)[..., None]
    un = np.clip((C - (1 - a3) * B) / a3, 0, 255)
    w = np.clip((alpha - 0.25) / 0.5, 0, 1)[..., None]
    col = np.where(solid[..., None], C, w * un + (1 - w) * F)
    # any pink cast left on the rim (not inside the figure): pull it to the solid neighbour's colour
    rim = ~solid & (alpha > 0)
    pink = (np.minimum(col[..., 0], col[..., 2]) - col[..., 1]) > (np.minimum(F[..., 0], F[..., 2]) - F[..., 1]) + 18
    col[rim & pink] = F[rim & pink]
    # drop specks: keep the figure's big pieces only
    lab2, n2 = ndi.label(alpha > 0.5)
    if n2 > 1:
        sizes = ndi.sum(np.ones_like(alpha), lab2, range(1, n2 + 1)); keep = [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.01]
        k = ndi.binary_dilation(np.isin(lab2, keep), iterations=3); alpha[~k] = 0
    rgba = np.dstack([col, alpha * 255]).clip(0, 255).astype(np.uint8)
    ys, xs = np.nonzero(alpha > 0.03)
    return rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def browner_hat(rgba):
    """Barnaby: his near-red pointed hat -> rust-orange brown. Only the saturated red in the top part (the hat), not his nose or cheeks."""
    c = rgba[..., :3].astype(np.float32) / 255; h, s, v = rgb2hsv(c)
    Hh = rgba.shape[0]; y = np.arange(Hh)[:, None] / Hh
    red = ((h > 335) | (h < 21)) & (s > 0.5) & (rgba[..., 3] > 0)
    lab, n = ndi.label(ndi.binary_erosion(red, iterations=4))   # eroded first, so thin joins to the nose and cheeks break
    if n:   # the hat is the red piece that reaches highest
        tops = ndi.minimum(np.broadcast_to(np.arange(Hh)[:, None], red.shape), lab, range(1, n + 1))
        sizes = ndi.sum(lab > 0, lab, range(1, n + 1))
        hat = [i + 1 for i, (t, sz) in enumerate(zip(tops, sizes)) if t < Hh * 0.08 and sz > 500]
        m = np.isin(lab, hat)
        m = ndi.binary_dilation(m, iterations=7) & ((h > 330) | (h < 22)) & (s > 0.4)   # the hat's soft edges, never the skin (hue ~27, paler)
        h2 = np.where(m, 22.0, h); s2 = np.where(m, s * 0.78, s); v2 = np.where(m, v * 0.86, v)
        new = (hsv2rgb(h2, s2, v2) * 255).clip(0, 255).astype(np.uint8); rgba = rgba.copy(); rgba[m, :3] = new[m]
    return rgba


def face(im, zoom=1.0, dy=0.0):
    """A 96 x 96 journal face from a cut figure: finds the face by its skin colour in the top half, then frames head and shoulders."""
    a = np.asarray(im).astype(np.float32); c = a[..., :3] / 255; h, s, v = rgb2hsv(c)
    top = int(a.shape[0] * 0.5)
    skin = (h > 5) & (h < 35) & (s > 0.15) & (s < 0.55) & (v > 0.72) & (a[..., 3] > 250)
    skin[top:] = False
    lab, n = ndi.label(ndi.binary_opening(skin, iterations=2))
    sizes = ndi.sum(lab > 0, lab, range(1, n + 1)); k = int(np.argmax(sizes)) + 1
    ys, xs = np.nonzero(lab == k)
    fw = xs.max() - xs.min(); cx = (xs.max() + xs.min()) / 2; cy = (ys.max() + ys.min()) / 2
    side = fw * 2.1 / zoom; y0 = cy - side * (0.5 + dy)
    box = (int(cx - side / 2), int(y0), int(cx + side / 2), int(y0 + side))
    return im.crop(box).resize((96, 96), Image.LANCZOS)


def main():
    src, out = sys.argv[1], sys.argv[2]
    for fn, key in CAST:
        p = os.path.join(src, fn)
        if not os.path.exists(p): print('missing', fn); continue
        rgba = cut(p)
        if key == 'barnaby': rgba = browner_hat(rgba)
        im = Image.fromarray(rgba, 'RGBA')
        im = im.resize((round(im.width * HEIGHT / im.height), HEIGHT), Image.LANCZOS)
        im.save(os.path.join(out, f'cast-folk-{key}.webp'), quality=90, method=6)
        if key in FACES: face(im, *FACES[key][1:]).save(os.path.join(out, f'cast-face-{FACES[key][0]}.webp'), quality=90, method=6)
        print(key, im.size)


if __name__ == '__main__':
    main()

