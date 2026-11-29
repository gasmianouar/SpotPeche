"""Dessine les appâts de MER (assets/catalog/bait-<id>[@2x|@3x].png).

Même style plat que les appâts d'eau douce (120 × 60 px en 1x, fond transparent).
  python scripts/catalog/draw_sea_baits.py assets/catalog
"""
import math
import os
import sys

from PIL import Image, ImageDraw

W, H = 360, 180  # repère de dessin = taille @3x
SS = 4  # suréchantillonnage pour l'anticrénelage
INK = '#37474B'


def rgba(hex_color: str, alpha: int = 255):
    h = hex_color.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (alpha,)


class Canvas:
    def __init__(self):
        self.img = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.img)

    def s(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def poly(self, pts, fill, outline=None, width=0):
        self.d.polygon(self.s(pts), fill=rgba(fill), outline=rgba(outline) if outline else None, width=int(width * SS))

    def ellipse(self, box, fill, outline=None, width=0):
        x0, y0, x1, y1 = box
        self.d.ellipse([x0 * SS, y0 * SS, x1 * SS, y1 * SS], fill=rgba(fill) if fill else None,
                       outline=rgba(outline) if outline else None, width=int(width * SS))

    def line(self, pts, color, width, round_caps=True):
        self.d.line(self.s(pts), fill=rgba(color), width=int(width * SS), joint='curve')
        if round_caps:
            r = width / 2
            for x, y in (pts[0], pts[-1]):
                self.ellipse((x - r, y - r, x + r, y + r), color)

    def tube(self, pts, color, width):
        """Trait épais aux jointures arrondies (corps de ver)."""
        r = width / 2
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            steps = max(1, int(math.hypot(x1 - x0, y1 - y0) / 2))
            for k in range(steps + 1):
                x = x0 + (x1 - x0) * k / steps
                y = y0 + (y1 - y0) * k / steps
                self.ellipse((x - r, y - r, x + r, y + r), color)

    def save(self, folder, name):
        for scale, size in (('', (120, 60)), ('@2x', (240, 120)), ('@3x', (360, 180))):
            self.img.resize(size, Image.LANCZOS).save(os.path.join(folder, f'bait-{name}{scale}.png'))


def wave(x0, x1, cy, amp, waves, n=120):
    return [(x0 + (x1 - x0) * i / n, cy + amp * math.sin(2 * math.pi * waves * i / n)) for i in range(n + 1)]


def worm(c, color, dark, width, amp, waves, rings=True, x0=40, x1=320, taper=False):
    pts = wave(x0, x1, 92, amp, waves)
    if taper:
        for i, (x, y) in enumerate(pts):
            w = width * (1.0 - 0.55 * i / len(pts))
            c.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), color)
    else:
        c.tube(pts, color, width)
    if rings:
        for i in range(8, len(pts) - 8, 9):
            x, y = pts[i]
            nx, ny = pts[i + 1]
            ang = math.atan2(ny - y, nx - x) + math.pi / 2
            half = width * (0.36 if not taper else 0.36 * (1.0 - 0.55 * i / len(pts)))
            c.line([(x - half * math.cos(ang), y - half * math.sin(ang)), (x + half * math.cos(ang), y + half * math.sin(ang))],
                   dark, 2.2, round_caps=False)


def bibi(c):
    # Siponcle : corps trapu, épais, peau quadrillée.
    pts = [(70 + i * 2.2, 98 - 10 * math.sin(i / 100 * math.pi)) for i in range(101)]
    c.tube(pts, '#EBCB9E', 46)
    for i in range(6, 100, 8):
        x, y = pts[i]
        c.line([(x - 3, y - 19), (x + 3, y + 19)], '#C9A271', 2.2, round_caps=False)
    for dy in (-9, 0, 9):
        c.line([(p[0], p[1] + dy) for p in pts[4:97]], '#D8B486', 1.6, round_caps=False)
    c.ellipse((282, 70, 296, 84), '#D49A8A')


def crevette(c):
    body = '#F0A58C'
    dark = '#D9775B'
    cx, cy = 180, 110
    seg = []
    for k in range(7):
        a = math.pi * (0.95 - k * 0.13)
        r = 78 - k * 6
        seg.append((cx + r * math.cos(a), cy - r * math.sin(a) * 0.9, 34 - k * 3))
    for x, y, w in seg:
        c.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), body)
    for x, y, w in seg[1:]:
        c.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), None, dark, 1.6)
    # queue en éventail
    tx, ty, _ = seg[-1]
    c.poly([(tx, ty), (tx + 30, ty + 2), (tx + 22, ty + 22)], dark)
    # tête, œil, antennes
    hx, hy, _ = seg[0]
    c.ellipse((hx - 30, hy - 22, hx + 12, hy + 18), body)
    c.ellipse((hx - 26, hy - 10, hx - 18, hy - 2), '#263238')
    c.line([(hx - 28, hy - 14), (hx - 70, hy - 60), (hx - 40, hy - 78)], dark, 2, round_caps=False)
    c.line([(hx - 26, hy - 8), (hx - 80, hy - 30)], dark, 2, round_caps=False)
    for k in range(1, 5):
        x, y, w = seg[k]
        c.line([(x, y + w / 2 - 2), (x - 6, y + w / 2 + 14)], dark, 2, round_caps=False)


def crabe(c):
    shell, dark = '#6E8B3D', '#4E6627'
    for side in (-1, 1):
        for k in range(3):
            x = 180 + side * (40 + k * 14)
            c.line([(x, 100), (x + side * 32, 124 + k * 6), (x + side * 40, 150)], dark, 7)
        # pinces
        c.line([(180 + side * 52, 82), (180 + side * 86, 58)], dark, 9)
        c.ellipse((180 + side * 98 - 18, 34, 180 + side * 98 + 18, 66), shell)
        c.poly([(180 + side * 100, 40), (180 + side * 122, 26), (180 + side * 108, 50)], shell)
    c.ellipse((112, 64, 248, 136), shell)
    c.ellipse((132, 72, 228, 104), '#86A453')
    for side in (-1, 1):
        c.line([(180 + side * 14, 70), (180 + side * 18, 56)], dark, 4)
        c.ellipse((180 + side * 18 - 6, 48, 180 + side * 18 + 6, 60), '#263238')


def couteau(c):
    # Coquillage long et droit, bords arrondis, stries.
    c.line([(54, 96), (306, 84)], '#B38B55', 44)
    c.line([(58, 92), (302, 80)], '#D1AE78', 30)
    for k in range(5):
        y0 = 86 + k * 4 - 8
        c.line([(70, y0 + 6), (296, y0 - 6)], '#A07843', 1.4, round_caps=False)
    c.line([(296, 82), (322, 80)], '#F2D6C2', 16)


def moule(c):
    c.poly([(70, 110), (110, 58), (190, 46), (290, 70), (300, 96), (250, 124), (130, 130)], '#2F3C55')
    c.poly([(96, 104), (124, 70), (190, 60), (270, 78), (276, 94), (240, 114), (140, 118)], '#3F5277')
    c.poly([(120, 100), (140, 80), (190, 74), (250, 88), (232, 104), (150, 108)], '#E8924A')
    c.line([(110, 100), (180, 92), (250, 94)], '#C76E2B', 2, round_caps=False)


def sardine(c):
    body, back = '#C9D3DA', '#3E6C93'
    pts = []
    for i in range(61):
        t = math.pi * i / 60
        pts.append((180 - 120 * math.cos(t), 92 - 26 * math.sin(t)))
    for i in range(61):
        t = math.pi * i / 60
        pts.append((180 + 120 * math.cos(t), 92 + 22 * math.sin(t)))
    c.poly(pts, body)
    c.poly([(66, 88), (120, 70), (200, 66), (290, 80), (296, 88)], back)
    c.poly([(296, 92), (338, 64), (330, 92), (338, 120)], back)
    for k in range(6):
        c.ellipse((112 + k * 18, 84, 120 + k * 18, 92), '#2A4C6B')
    c.ellipse((76, 82, 90, 96), '#FFFFFF')
    c.ellipse((80, 86, 87, 93), '#263238')
    c.line([(98, 76), (104, 104)], '#9AA7B0', 2, round_caps=False)


def encornet(c):
    # Lamelles d'encornet (blanc rosé), découpées en bandes.
    colors = ['#F5E6DA', '#F1DCCB', '#F5E6DA']
    for k, col in enumerate(colors):
        y = 62 + k * 26
        c.poly([(60 + k * 10, y), (290 - k * 6, y - 6), (300 - k * 6, y + 14), (70 + k * 10, y + 20)], col)
        c.line([(70 + k * 10, y + 16), (292 - k * 6, y + 10)], '#E2B9A8', 2, round_caps=False)
        for j in range(6):
            x = 96 + j * 34 + k * 6
            c.ellipse((x, y + 4, x + 5, y + 9), '#C98F86')


def pain(c):
    # Mie de pain (pour les mulets) : boules de pain et un quignon.
    c.poly([(70, 120), (78, 70), (120, 50), (176, 52), (200, 80), (196, 124)], '#C8873F')
    c.poly([(84, 116), (90, 76), (122, 60), (170, 62), (186, 84), (184, 118)], '#F3E2BE')
    for x, y, r in ((236, 96, 26), (290, 108, 22), (262, 60, 18)):
        c.ellipse((x - r, y - r, x + r, y + r), '#F6EAD0', '#E0C99A', 2)
    for x, y in ((110, 90), (140, 100), (160, 80), (126, 76)):
        c.ellipse((x, y, x + 6, y + 6), '#E3CFA4')


def jig(c):
    # Jig métallique : lame allongée, bleu sur le dos, argent sur les flancs, assist hook.
    pts = [(60, 92), (100, 76), (240, 72), (296, 86), (300, 96), (240, 108), (100, 108)]
    c.poly(pts, '#D6DDE2')
    c.poly([(60, 92), (100, 76), (240, 72), (296, 86), (220, 88), (100, 90)], '#2F6FB5')
    c.line([(110, 98), (250, 96)], '#FFFFFF', 4)
    c.ellipse((70, 86, 82, 98), '#E5B83A')
    c.line([(52, 92), (40, 92)], INK, 3)
    c.line([(40, 92), (34, 110), (44, 128), (56, 120)], INK, 3, round_caps=False)


def popper(c):
    # Leurre de surface : tête creuse, corps orange et blanc, hameçons triples.
    body = [(80, 74), (250, 70), (300, 86), (300, 98), (250, 112), (80, 110)]
    c.poly(body, '#FFFFFF')
    c.poly([(80, 74), (250, 70), (300, 86), (250, 90), (80, 92)], '#F07C2A')
    c.ellipse((64, 72, 96, 112), '#F07C2A')
    c.ellipse((70, 80, 90, 104), '#B24E10')
    c.ellipse((110, 78, 124, 92), '#FFFFFF')
    c.ellipse((114, 82, 121, 89), '#263238')
    for x in (150, 268):
        c.line([(x, 110), (x, 128)], INK, 3, round_caps=False)
        c.line([(x - 8, 136), (x, 128), (x + 8, 136)], INK, 3, round_caps=False)
    c.line([(300, 92), (322, 92)], INK, 3)


def turlutte(c):
    # Turlutte (seiches, calmars) : corps fuselé coloré et couronne d'aiguilles à l'arrière.
    c.poly([(70, 92), (110, 70), (250, 70), (270, 92), (250, 114), (110, 114)], '#F2994A')
    c.poly([(110, 70), (250, 70), (262, 82), (100, 82)], '#E85D75')
    for k in range(4):
        x = 128 + k * 32
        c.line([(x, 74), (x + 10, 110)], '#C24F1E', 2.4, round_caps=False)
    c.ellipse((90, 82, 104, 96), '#FFFFFF')
    c.ellipse((94, 86, 101, 93), '#263238')
    c.line([(270, 92), (290, 92)], INK, 4)
    for k in range(-3, 4):
        ang = k * 0.22
        x1 = 290 + 34 * math.cos(ang)
        y1 = 92 + 34 * math.sin(ang)
        c.line([(290, 92), (x1, y1)], '#B0BEC5', 2.6, round_caps=False)
        c.line([(x1, y1), (x1 - 6, y1 - 6)], '#B0BEC5', 2.6, round_caps=False)
    c.line([(70, 92), (46, 92)], INK, 3)


def mitraillette(c):
    # Mitraillette : bas de ligne avec plusieurs hameçons à plumes colorées.
    c.line([(40, 46), (320, 46)], '#90A4AE', 2.4, round_caps=False)
    colors = ['#E53935', '#FDD835', '#43A047', '#1E88E5', '#FB8C00']
    for k, col in enumerate(colors):
        x = 70 + k * 56
        c.line([(x, 46), (x, 70)], '#90A4AE', 2, round_caps=False)
        c.poly([(x - 9, 70), (x + 9, 70), (x + 4, 126), (x - 4, 126)], col)
        c.poly([(x - 4, 70), (x + 4, 70), (x + 1, 120), (x - 1, 120)], '#FFFFFF')
        c.line([(x, 126), (x, 140), (x + 8, 146), (x + 12, 138)], INK, 2.6, round_caps=False)


DRAWINGS = {
    'bibi': bibi,
    'dure': lambda c: worm(c, '#9C8B5E', '#7A6B42', 20, 22, 1.6),
    'americain': lambda c: worm(c, '#C2554F', '#8E2F2B', 22, 26, 1.4),
    'arenicole': lambda c: worm(c, '#5D4037', '#3E2723', 34, 14, 1.0, taper=True),
    'mourron': lambda c: worm(c, '#8E2C3C', '#5E1A26', 16, 28, 2.0),
    'gravette': lambda c: worm(c, '#7C8C5A', '#C58B6B', 14, 24, 2.2),
    'crevette': crevette,
    'crabe': crabe,
    'couteau': couteau,
    'moule': moule,
    'sardine': sardine,
    'encornet': encornet,
    'pain': pain,
    'jig': jig,
    'popper': popper,
    'turlutte': turlutte,
    'mitraillette': mitraillette,
}

if __name__ == '__main__':
    folder = sys.argv[1] if len(sys.argv) > 1 else 'assets/catalog'
    for name, draw in DRAWINGS.items():
        canvas = Canvas()
        draw(canvas)
        canvas.save(folder, name)
    print(f'{len(DRAWINGS)} appâts de mer dessinés dans {folder}')
