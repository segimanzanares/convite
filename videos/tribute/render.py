#!/usr/bin/env python3
"""Demo de video semblanza de XV años (1920x1080, 30 fps) hecho con código.

Las fotos se muestran en el orden de su nombre de archivo. Las primeras 20 van con el piano y las demás con el pop
rock; cada foto dura 6 tiempos de su canción, así que los cambios caen en el beat. Todo lo demás (tiara, mariposas,
globos, confeti, flores, destellos, textos) se dibuja con pycairo; ffmpeg une los cuadros y mezcla las dos canciones.

Desde la raíz del proyecto:
    python3 videos/tribute/render.py                     # -> videos/tribute/output/semblanza-xv.mp4
    python3 videos/tribute/render.py --stills 5,20,100   # sólo cuadros PNG en esos segundos
    python3 videos/tribute/render.py --name Sofía --photos ~/fotos

Requiere ffmpeg, pycairo y Pillow.
"""

import argparse
import glob
import math
import multiprocessing as mp
import os
import random
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(HERE, 'output')
FONT_DIR = os.path.join(ROOT, 'resources', 'fonts', 'pdf')
W, H, FPS = 1920, 1080, 30


def configure_fonts():
    """Cormorant Garamond y Great Vibes vienen en el repo; fontconfig las encuentra con esta config."""
    os.makedirs(OUT, exist_ok=True)
    conf = os.path.join(OUT, 'fonts.conf')
    with open(conf, 'w') as fh:
        fh.write('<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>'
                 '<include ignore_missing="yes">/etc/fonts/fonts.conf</include>'
                 f'<dir>{FONT_DIR}</dir><cachedir>{OUT}/fontconfig</cachedir></fontconfig>')
    os.environ['FONTCONFIG_FILE'] = conf


configure_fonts()

import cairo  # noqa: E402
from PIL import Image, ImageFilter, ImageOps  # noqa: E402

# ---------------------------------------------------------------- música y ritmo

# Tempo y primer tiempo medidos sobre cada canción (autocorrelación de los ataques): los cambios de foto caen ahí.
PIANO = {'file': '~/Descargas/piano-emotional.mp3', 'bpm': 85.0, 'first': 0.372, 'length': 108.0}
POP = {'file': '~/Descargas/sunshine-pop-rock.mp3', 'bpm': 83.0, 'first': 0.023, 'length': 91.81}
POP_START = 98.0  # segundo del video en que entra el pop rock (el piano se desvanece debajo de la portada de XV)
BEATS_PER_PHOTO = 6
PIANO_PHOTOS = 20


def beat(song, k, offset=0.0):
    return offset + song['first'] + k * 60.0 / song['bpm']


# ---------------------------------------------------------------- paleta y utilidades

def hexc(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


IVORY = hexc('#fbf5ef')
BLUSH = hexc('#f4dade')
ROSE = hexc('#d48a9d')
ROSE_DEEP = hexc('#a85570')
GOLD = hexc('#d4ad62')
GOLD_LIGHT = hexc('#f3dc9e')
GOLD_DEEP = hexc('#9c7432')
PLUM = hexc('#3b2033')
PLUM_DEEP = hexc('#22111d')
LILAC = hexc('#c9b2e0')
WHITE = (1, 1, 1)
CONFETTI = [ROSE, GOLD, GOLD_LIGHT, LILAC, hexc('#f7b6c2'), WHITE, hexc('#9fd3c7')]


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def prog(t, a, b):
    return clamp((t - a) / (b - a)) if b > a else float(t >= a)


def ease_out(x):
    return 1 - (1 - x) ** 3


def ease_in_out(x):
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def ease_back(x):
    c = 1.9
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def window(t, a, b, fin=0.6, fout=0.6):
    """1 dentro de [a, b], con entrada y salida suaves."""
    return ease_in_out(prog(t, a, a + fin)) * ease_in_out(1 - prog(t, b - fout, b))


def mix(a, b, k):
    return tuple(a[i] + (b[i] - a[i]) * k for i in range(3))


# ---------------------------------------------------------------- texto

FONTS = {
    'serif': ('Cormorant Garamond', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL),
    'italic': ('Cormorant Garamond', cairo.FONT_SLANT_ITALIC, cairo.FONT_WEIGHT_NORMAL),
    'semibold': ('Cormorant Garamond', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD),
    'script': ('Great Vibes', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL),
}


def set_font(ctx, font, size):
    fam, slant, weight = FONTS[font]
    ctx.select_font_face(fam, slant, weight)
    ctx.set_font_size(size)


def gold_pattern(x0, y0, x1, y1, shine=0.5):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    g.add_color_stop_rgb(0, *GOLD_DEEP)
    g.add_color_stop_rgb(clamp(shine - 0.25), *GOLD)
    g.add_color_stop_rgb(clamp(shine), *GOLD_LIGHT)
    g.add_color_stop_rgb(clamp(shine + 0.25), *GOLD)
    g.add_color_stop_rgb(1, *GOLD_DEEP)
    return g


def text(ctx, s, x, y, size, font='serif', color=WHITE, p=1.0, mode='fade', tracking=0.0, rise=24,
         alpha=1.0, gold=False, shine=0.5, shadow=0.0, scale_in=False):
    """Texto centrado en x. mode: fade (aparece y sube), wipe (se escribe de izquierda a derecha), letters."""
    if p <= 0 or alpha <= 0 or not s:
        return
    set_font(ctx, font, size)
    adv = [ctx.text_extents(ch).x_advance for ch in s]
    width = sum(adv) + tracking * (len(s) - 1)
    x0 = x - width / 2

    def path(dy=0.0, ox=0.0, oy=0.0, letters_p=None):
        cx = x0
        for i, ch in enumerate(s):
            ly = dy
            if letters_p is not None:
                st = 0.55 * i / max(1, len(s) - 1)
                lp = ease_out(prog(letters_p, st, st + 0.45))
                if lp <= 0:
                    cx += adv[i] + tracking
                    continue
                ly += (1 - lp) * rise
            ctx.move_to(cx + ox, y + ly + oy)
            ctx.text_path(ch)
            cx += adv[i] + tracking

    e = ease_out(p)
    dy = (1 - e) * rise if mode == 'fade' else 0.0
    ctx.save()
    if scale_in:
        k = 0.6 + 0.4 * ease_back(clamp(p))
        ctx.translate(x, y - size * 0.3)
        ctx.scale(k, k)
        ctx.translate(-x, -(y - size * 0.3))
    ctx.push_group()
    lp = p if mode == 'letters' else None
    if shadow > 0:
        for off, a in ((size * 0.035, 0.5), (size * 0.07, 0.25)):
            path(dy, off * 0.6, off, lp)
            ctx.set_source_rgba(0, 0, 0, a * shadow)
            ctx.fill()
    path(dy, letters_p=lp)
    if gold:
        ctx.set_source(gold_pattern(x0, y - size * 0.8, x0 + width, y + size * 0.2, shine))
    else:
        ctx.set_source_rgb(*color)
    ctx.fill()
    ctx.pop_group_to_source()
    if mode == 'wipe':
        feather = 160
        edge = x0 - feather + (width + 2 * feather) * ease_in_out(clamp(p))
        m = cairo.LinearGradient(edge - feather, 0, edge, 0)
        m.add_color_stop_rgba(0, 0, 0, 0, alpha)
        m.add_color_stop_rgba(1, 0, 0, 0, 0)
        ctx.mask(m)
    else:
        ctx.paint_with_alpha(alpha * (1.0 if mode == 'letters' else e))
    ctx.restore()


# ---------------------------------------------------------------- trazos e ilustraciones

def bezier(p0, p1, p2, p3, n=40):
    pts = []
    for i in range(n + 1):
        u = i / n
        a, b, c, d = (1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3
        pts.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return pts


def stroke_partial(ctx, polylines, p, width, source):
    """Dibuja la fracción p de la longitud total de las polilíneas, en orden: el trazo se dibuja solo."""
    if p <= 0:
        return
    lens = [sum(math.dist(pl[i], pl[i + 1]) for i in range(len(pl) - 1)) for pl in polylines]
    budget = sum(lens) * clamp(p)
    ctx.set_line_width(width)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    for pl, ln in zip(polylines, lens):
        if budget <= 0:
            break
        ctx.move_to(*pl[0])
        for i in range(len(pl) - 1):
            seg = math.dist(pl[i], pl[i + 1])
            if budget >= seg:
                ctx.line_to(*pl[i + 1])
                budget -= seg
            else:
                k = budget / seg if seg else 0
                ctx.line_to(pl[i][0] + (pl[i + 1][0] - pl[i][0]) * k, pl[i][1] + (pl[i + 1][1] - pl[i][1]) * k)
                budget = 0
                break
    ctx.set_source(source)
    ctx.stroke()


def tiara_lines(cx, cy, r):
    """Tiara de línea: banda, picos con arcos y volutas bajo cada pico."""
    peaks = [(-1.0, 0.10), (-0.66, 0.30), (-0.33, 0.44), (0.0, 0.70), (0.33, 0.44), (0.66, 0.30), (1.0, 0.10)]

    def sag(x):
        return 0.16 * r * (1 - x * x)

    band = bezier((cx - r, cy), (cx - r * 0.4, cy + r * 0.32), (cx + r * 0.4, cy + r * 0.32), (cx + r, cy))
    band2 = bezier((cx + r * 0.94, cy + r * 0.08), (cx + r * 0.38, cy + r * 0.40),
                   (cx - r * 0.38, cy + r * 0.40), (cx - r * 0.94, cy + r * 0.08))
    top = []
    for i in range(len(peaks) - 1):
        (xa, ha), (xb, hb) = peaks[i], peaks[i + 1]
        pa = (cx + xa * r, cy + sag(xa) - ha * r)
        pb = (cx + xb * r, cy + sag(xb) - hb * r)
        mx = (xa + xb) / 2
        valley = (cx + mx * r, cy + sag(mx) - 0.06 * r)
        top += bezier(pa, (pa[0], pa[1] + 0.12 * r), (valley[0] - 0.05 * r, valley[1]), valley, 16)
        top += bezier(valley, (valley[0] + 0.05 * r, valley[1]), (pb[0], pb[1] + 0.12 * r), pb, 16)
    swirls = []
    for x, hgt in peaks[1:-1]:
        px, py = cx + x * r, cy + sag(x) - hgt * r * 0.45
        rr = r * (0.07 + 0.05 * hgt)
        swirls.append([(px + rr * math.cos(a), py + rr * math.sin(a))
                       for a in [math.pi / 2 + i * 2 * math.pi / 36 for i in range(37)]])
    jewels = [(cx + x * r, cy + sag(x) - hgt * r - 0.035 * r, 0.035 * r * (1.8 if x == 0 else 1)) for x, hgt in peaks]
    return [band, top, band2] + swirls, jewels


def draw_tiara(ctx, cx, cy, r, p, t, glow=1.0):
    lines, jewels = tiara_lines(cx, cy, r)
    shine = (t * 0.35) % 1.6 - 0.3
    if glow > 0:
        g = cairo.RadialGradient(cx, cy - r * 0.2, 0, cx, cy - r * 0.2, r * 1.3)
        g.add_color_stop_rgba(0, *GOLD_LIGHT, 0.28 * glow * ease_out(p))
        g.add_color_stop_rgba(1, *GOLD_LIGHT, 0)
        ctx.set_source(g)
        ctx.paint()
    stroke_partial(ctx, lines, ease_in_out(prog(p, 0, 0.8)), max(2.5, r * 0.022),
                   gold_pattern(cx - r, cy - r, cx + r, cy + r * 0.3, shine))
    for i, (x, y, jr) in enumerate(jewels):
        jp = ease_back(prog(p, 0.6 + i * 0.04, 0.8 + i * 0.04))
        if jp <= 0:
            continue
        ctx.arc(x, y, jr * jp, 0, 2 * math.pi)
        col = ROSE if i == 3 else GOLD_LIGHT
        rg = cairo.RadialGradient(x - jr * 0.3, y - jr * 0.3, 0, x, y, jr * jp)
        rg.add_color_stop_rgb(0, *WHITE)
        rg.add_color_stop_rgb(1, *col)
        ctx.set_source(rg)
        ctx.fill()
    if p >= 1:
        sparkle(ctx, cx, cy - r * 0.78, r * 0.14, 0.5 + 0.5 * math.sin(t * 4), GOLD_LIGHT)


def sparkle(ctx, x, y, s, a, color=WHITE):
    """Destello de cuatro puntas."""
    if a <= 0 or s <= 0:
        return
    ctx.save()
    ctx.translate(x, y)
    g = cairo.RadialGradient(0, 0, 0, 0, 0, s * 0.9)
    g.add_color_stop_rgba(0, *color, 0.55 * a)
    g.add_color_stop_rgba(1, *color, 0)
    ctx.set_source(g)
    ctx.arc(0, 0, s * 0.9, 0, 2 * math.pi)
    ctx.fill()
    pts = [(0, -s), (s, 0), (0, s), (-s, 0)]
    ctx.move_to(*pts[0])
    for i in range(4):
        cur, nxt = pts[i], pts[(i + 1) % 4]
        c = ((cur[0] + nxt[0]) * 0.12, (cur[1] + nxt[1]) * 0.12)
        ctx.curve_to(*c, *c, *nxt)
    ctx.close_path()
    ctx.set_source_rgba(*color, a)
    ctx.fill()
    ctx.restore()


def butterfly(ctx, x, y, size, heading, flap, colors=(ROSE, GOLD_LIGHT), alpha=1.0):
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(heading)
    ctx.scale(size / 100, size / 100)
    k = 0.18 + 0.82 * abs(math.cos(flap))
    for side in (1, -1):
        ctx.save()
        ctx.scale(side * k, 1)
        ctx.move_to(0, -4)
        ctx.curve_to(28, -70, 96, -78, 86, -22)
        ctx.curve_to(80, 2, 34, 6, 0, 2)
        ctx.move_to(0, 4)
        ctx.curve_to(42, 8, 74, 40, 48, 64)
        ctx.curve_to(26, 76, 6, 42, 0, 10)
        g = cairo.LinearGradient(0, -60, 70, 60)
        g.add_color_stop_rgba(0, *colors[0], alpha)
        g.add_color_stop_rgba(1, *colors[1], alpha)
        ctx.set_source(g)
        ctx.fill_preserve()
        ctx.set_line_width(3)
        ctx.set_source_rgba(*PLUM, 0.55 * alpha)
        ctx.stroke()
        ctx.arc(52, -34, 7, 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.75 * alpha)
        ctx.fill()
        ctx.restore()
    ctx.set_source_rgba(*PLUM, alpha)
    ctx.save()
    ctx.scale(1, 5)
    ctx.arc(0, 1, 5, 0, 2 * math.pi)
    ctx.restore()
    ctx.fill()
    ctx.set_line_width(2.5)
    for side in (1, -1):
        ctx.move_to(0, -22)
        ctx.curve_to(side * 6, -40, side * 14, -48, side * 22, -54)
    ctx.stroke()
    ctx.restore()


def balloon(ctx, x, y, r, color, t, phase):
    ctx.save()
    sway = math.sin(t * 1.3 + phase) * 0.08
    ctx.translate(x, y)
    ctx.rotate(sway)
    # Cordón ondulado
    ctx.move_to(0, r * 1.25)
    for i in range(1, 21):
        v = i / 20
        ctx.line_to(math.sin(v * 9 + t * 3 + phase) * r * 0.12, r * 1.25 + v * r * 2.6)
    ctx.set_line_width(2)
    ctx.set_source_rgba(1, 1, 1, 0.7)
    ctx.stroke()
    ctx.save()
    ctx.scale(1, 1.2)
    ctx.arc(0, 0, r, 0, 2 * math.pi)
    ctx.restore()
    g = cairo.RadialGradient(-r * 0.35, -r * 0.5, r * 0.05, 0, 0, r * 1.3)
    g.add_color_stop_rgb(0, *mix(color, WHITE, 0.65))
    g.add_color_stop_rgb(0.5, *color)
    g.add_color_stop_rgb(1, *mix(color, PLUM, 0.35))
    ctx.set_source(g)
    ctx.fill()
    ctx.move_to(-r * 0.12, r * 1.28)
    ctx.line_to(r * 0.12, r * 1.28)
    ctx.line_to(0, r * 1.17)
    ctx.close_path()
    ctx.set_source_rgb(*mix(color, PLUM, 0.3))
    ctx.fill()
    ctx.restore()


def heart(ctx, x, y, s, color, alpha):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s / 32, s / 32)
    ctx.move_to(0, 10)
    ctx.curve_to(-30, -12, -14, -34, 0, -18)
    ctx.curve_to(14, -34, 30, -12, 0, 10)
    ctx.set_source_rgba(*color, alpha)
    ctx.fill()
    ctx.restore()


def flower(ctx, x, y, r, p, rot, color=BLUSH):
    if p <= 0:
        return
    r *= ease_back(p)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    for i in range(5):
        ctx.save()
        ctx.rotate(i * 2 * math.pi / 5)
        ctx.translate(0, -r * 0.55)
        ctx.scale(0.62, 1)
        ctx.arc(0, 0, r * 0.55, 0, 2 * math.pi)
        ctx.restore()
        g = cairo.RadialGradient(0, 0, 0, 0, 0, r * 1.1)
        g.add_color_stop_rgb(0, *ROSE)
        g.add_color_stop_rgb(1, *color)
        ctx.set_source(g)
        ctx.fill()
    ctx.arc(0, 0, r * 0.22, 0, 2 * math.pi)
    ctx.set_source_rgb(*GOLD)
    ctx.fill()
    ctx.restore()


def sprig(ctx, x, y, ang, length, p, side=1, flowers=True):
    """Rama que crece desde (x, y) hacia ang, con hojas y flores."""
    if p <= 0:
        return
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(ang)
    stem = bezier((0, 0), (length * 0.35, -length * 0.12 * side), (length * 0.7, length * 0.1 * side), (length, 0), 48)
    stroke_partial(ctx, [stem], ease_in_out(prog(p, 0, 0.7)), 3, cairo.SolidPattern(*GOLD_DEEP, 0.9))
    for i in range(1, 8):
        u = i / 8
        lp = ease_back(prog(p, u * 0.6, u * 0.6 + 0.3))
        if lp <= 0:
            continue
        px, py = stem[int(u * 48)]
        for s in (1, -1):
            ctx.save()
            ctx.translate(px, py)
            ctx.rotate(-0.9 * s + 0.15)
            ctx.scale(lp, lp)
            ln = 46 * (1 - u * 0.4)
            ctx.move_to(0, 0)
            ctx.curve_to(ln * 0.3, -ln * 0.35, ln * 0.75, -ln * 0.3, ln, 0)
            ctx.curve_to(ln * 0.75, ln * 0.3, ln * 0.3, ln * 0.35, 0, 0)
            ctx.set_source_rgba(*mix(GOLD, hexc('#8fa58a'), 0.55), 0.9)
            ctx.fill()
            ctx.restore()
    if flowers:
        fx, fy = stem[-1]
        flower(ctx, fx, fy, 34, prog(p, 0.65, 1.0), 0.3)
        mx, my = stem[30]
        flower(ctx, mx, my + 20 * side, 22, prog(p, 0.55, 0.9), 1.1, hexc('#fbe7ea'))
    ctx.restore()


def moon(ctx, x, y, r, alpha):
    if alpha <= 0:
        return
    ctx.save()
    ctx.push_group()
    ctx.arc(x, y, r, 0, 2 * math.pi)
    ctx.set_source_rgb(*GOLD_LIGHT)
    ctx.fill()
    ctx.set_operator(cairo.OPERATOR_CLEAR)
    ctx.arc(x + r * 0.45, y - r * 0.25, r * 0.88, 0, 2 * math.pi)
    ctx.fill()
    ctx.pop_group_to_source()
    ctx.paint_with_alpha(alpha)
    ctx.restore()


def flourish(ctx, cx, cy, half, p, color=GOLD_LIGHT, alpha=1.0):
    """Línea con remates en espiral bajo los títulos."""
    pts_r = [(cx + half * v, cy + math.sin(v * math.pi) * 0) for v in [i / 30 for i in range(31)]]
    curl_r = [(cx + half + 12 * math.cos(a) - 12, cy - 12 * math.sin(a) + 0) for a in [i * 0.25 for i in range(26)]]
    left = [(2 * cx - x, y) for x, y in pts_r + curl_r]
    right = pts_r + curl_r
    stroke_partial(ctx, [right], p, 2, cairo.SolidPattern(*color, alpha))
    stroke_partial(ctx, [left], p, 2, cairo.SolidPattern(*color, alpha))
    if p > 0.2:
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(math.pi / 4)
        s = 7 * ease_back(prog(p, 0.2, 0.6))
        ctx.rectangle(-s, -s, 2 * s, 2 * s)
        ctx.set_source_rgba(*color, alpha)
        ctx.fill()
        ctx.restore()


# ---------------------------------------------------------------- partículas

def dust(ctx, t, amount=1.0, seed=7, n=70, color=GOLD_LIGHT):
    if amount <= 0:
        return
    rng = random.Random(seed)
    for _ in range(n):
        x0, y0 = rng.uniform(0, W), rng.uniform(0, H + 60)
        sp, dr, r = rng.uniform(14, 40), rng.uniform(-12, 12), rng.uniform(1.5, 4.5)
        ph, tw = rng.uniform(0, 6.28), rng.uniform(1.0, 2.6)
        x = (x0 + dr * t + 30 * math.sin(t * 0.4 + ph)) % W
        y = (y0 - sp * t) % (H + 60) - 30
        a = amount * (0.35 + 0.65 * (0.5 + 0.5 * math.sin(t * tw + ph)))
        g = cairo.RadialGradient(x, y, 0, x, y, r * 3)
        g.add_color_stop_rgba(0, *color, 0.85 * a)
        g.add_color_stop_rgba(0.3, *color, 0.45 * a)
        g.add_color_stop_rgba(1, *color, 0)
        ctx.set_source(g)
        ctx.arc(x, y, r * 3, 0, 2 * math.pi)
        ctx.fill()


def confetti(ctx, t, t0, ox, oy, n=120, seed=1, spread=1.0, dur=3.2):
    """Ráfaga de confeti lanzada desde (ox, oy) en t0, con gravedad, giro y aleteo."""
    u = t - t0
    if u < 0 or u > dur:
        return
    rng = random.Random(seed)
    fade = 1 - prog(u, dur - 0.8, dur)
    for _ in range(n):
        ang = rng.uniform(-math.pi * 0.95, -math.pi * 0.05)
        sp = rng.uniform(500, 1300) * spread
        vx, vy = math.cos(ang) * sp, math.sin(ang) * sp
        drag = rng.uniform(1.6, 2.6)
        k = (1 - math.exp(-drag * u)) / drag
        x = ox + vx * k + math.sin(u * 3 + ang * 5) * 30
        y = oy + vy * k + 260 * u * u * 0.9 + 120 * u
        w, h = rng.uniform(8, 16), rng.uniform(14, 26)
        rot = rng.uniform(0, 6) + u * rng.uniform(-8, 8)
        flip = math.cos(u * rng.uniform(6, 14) + ang)
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(rot)
        ctx.scale(1, flip)
        col = rng.choice(CONFETTI)
        if rng.random() < 0.25:
            ctx.arc(0, 0, w * 0.5, 0, 2 * math.pi)
        else:
            ctx.rectangle(-w / 2, -h / 2, w, h)
        ctx.set_source_rgba(*col, 0.95 * fade)
        ctx.fill()
        ctx.restore()


def confetti_rain(ctx, t, t0, t1, n=70, seed=3):
    """Confeti que cae suave de arriba durante [t0, t1]."""
    a = window(t, t0, t1, 0.4, 1.0)
    if a <= 0:
        return
    rng = random.Random(seed)
    for _ in range(n):
        x0, sp = rng.uniform(0, W), rng.uniform(140, 300)
        delay = rng.uniform(0, 3.0)
        u = t - t0 - delay
        if u < 0:
            continue
        y = (-40 + sp * u) % (H + 80) - 40
        x = x0 + math.sin(u * 2 + x0) * 40
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(u * rng.uniform(-4, 4))
        ctx.scale(1, math.cos(u * rng.uniform(5, 10)))
        ctx.rectangle(-6, -10, 12, 20)
        ctx.set_source_rgba(*rng.choice(CONFETTI), 0.9 * a)
        ctx.fill()
        ctx.restore()


# ---------------------------------------------------------------- fotos

class Photo:
    """Una foto preparada para el cuadro: horizontal a pantalla completa, vertical enmarcada sobre su versión
    desenfocada."""

    def __init__(self, path):
        im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
        self.portrait = im.width / im.height < 1.2
        if self.portrait:
            fh = 900
            fw = round(im.width * fh / im.height)
            self.fg = self._surface(im.resize((fw, fh), Image.LANCZOS))
            self.fw, self.fh = fw, fh
            bg = ImageOps.fit(im, (480, 270), Image.LANCZOS).filter(ImageFilter.GaussianBlur(14))
            bg = bg.point(lambda v: int(v * 0.62))
            self.bg = self._surface(bg.resize((W, H), Image.BICUBIC))
            pad = 60
            sh = Image.new('L', (fw + 2 * pad + 40, fh + 2 * pad + 40), 0)
            sh.paste(255, (pad, pad, pad + fw + 40, pad + fh + 40))
            sh = sh.filter(ImageFilter.GaussianBlur(26))
            black = Image.new('RGBA', sh.size, (0, 0, 0, 0))
            black.putalpha(sh.point(lambda v: int(v * 0.6)))
            self.shadow = self._surface(black, alpha=True)
            self.pad = pad
        else:
            big = ImageOps.fit(im, (round(W * 1.12), round(H * 1.12)), Image.LANCZOS)
            self.cover = self._surface(big)

    def _surface(self, im, alpha=False):
        if not alpha:
            im = im.convert('RGBA')
        buf = bytearray(im.tobytes('raw', 'BGRa'))
        surf = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, im.width, im.height)
        self.__dict__.setdefault('_buffers', []).append(buf)  # cairo no copia los bytes: deben seguir vivos
        return surf

    def paint(self, ctx, k, idx, shift_x=0.0, bump=0.0):
        """k: avance 0..1 del movimiento de cámara. shift_x desplaza la foto vertical para dejar sitio al texto."""
        zoom_in = idx % 2 == 0
        if not self.portrait:
            z = (1.0 + 0.09 * k if zoom_in else 1.09 - 0.09 * k) + bump
            s = z / 1.12
            sw, sh = self.cover.get_width() * s, self.cover.get_height() * s
            fx = 0.5 + (0.12 if idx % 4 < 2 else -0.12) * (k - 0.5)
            ctx.save()
            ctx.translate((W - sw) * fx, (H - sh) * 0.5)
            ctx.scale(s, s)
            ctx.set_source_surface(self.cover, 0, 0)
            ctx.get_source().set_filter(cairo.FILTER_GOOD)
            ctx.paint()
            ctx.restore()
            return
        ctx.save()
        z = 1.08 + 0.05 * k + bump
        ctx.translate(W / 2, H / 2)
        ctx.scale(z, z)
        ctx.translate(-W / 2, -H / 2)
        ctx.set_source_surface(self.bg, 0, 0)
        ctx.paint()
        ctx.restore()
        z = 0.97 + 0.05 * k + bump
        rot = (1 if idx % 2 else -1) * (0.035 - 0.025 * ease_out(k))
        cx = W / 2 + shift_x
        border = 18
        ctx.save()
        ctx.translate(cx, H / 2 + 6)
        ctx.rotate(rot)
        ctx.scale(z, z)
        ctx.set_source_surface(self.shadow, -self.fw / 2 - border - self.pad, -self.fh / 2 - border - self.pad + 14)
        ctx.paint()
        ctx.rectangle(-self.fw / 2 - border, -self.fh / 2 - border, self.fw + 2 * border, self.fh + 2 * border)
        ctx.set_source_rgb(*IVORY)
        ctx.fill()
        ctx.set_source_surface(self.fg, -self.fw / 2, -self.fh / 2)
        ctx.get_source().set_filter(cairo.FILTER_GOOD)
        ctx.paint()
        ctx.restore()


# ---------------------------------------------------------------- guion

ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']
# Capítulos (foto en que empiezan) y frases sobre algunas fotos; los números son la posición de la foto (1 = la primera).
CHAPTERS = {1: 'Mi llegada', 4: 'Mis primeros años', 12: 'Creciendo', 21: 'Mi esencia', 29: 'Mis amigas',
            31: 'Mis XV años'}
CAPTIONS = {
    3: 'Llegaste a llenar de luz nuestro hogar',
    7: 'Cada cumpleaños, una nueva aventura',
    11: 'Siempre soñando en grande',
    15: 'Burbujas, risas y mil travesuras',
    18: 'Floreciendo a mi manera',
    24: 'Brillar con luz propia',
    27: 'Aprendiendo a volar',
    30: 'Las que siempre están',
    34: 'Rodeada de quienes más quiero',
    37: 'Un sueño hecho realidad',
}
# Fotos con globos al entrar (las de los cumpleaños y las del pop) y con ráfaga de confeti en el cambio.
BALLOONS = {5, 7, 10, 16, 21, 24, 29, 31, 35, 38}
BURSTS = {5, 7, 10, 16, 21, 29, 31, 36}
HEARTS = {30, 34, 35}


class Script:
    def __init__(self, photos, name):
        self.name = name
        self.photos = photos
        n = len(photos)
        self.slots = []  # (inicio, fin, sección)
        for i in range(min(PIANO_PHOTOS, n)):
            a = beat(PIANO, 18 + BEATS_PER_PHOTO * i)
            self.slots.append((a, beat(PIANO, 18 + BEATS_PER_PHOTO * (i + 1)), 'piano'))
        self.intro_end = beat(PIANO, 18)
        self.card_start = beat(PIANO, 18 + BEATS_PER_PHOTO * PIANO_PHOTOS)
        self.card_end = beat(POP, 8, POP_START)
        for j in range(max(0, n - PIANO_PHOTOS)):
            a = beat(POP, 8 + BEATS_PER_PHOTO * j, POP_START)
            self.slots.append((a, beat(POP, 8 + BEATS_PER_PHOTO * (j + 1), POP_START), 'pop'))
        self.close_start = self.slots[-1][1]
        self.duration = POP_START + POP['length'] + 0.6
        self.pop_beats = [beat(POP, k, POP_START) for k in range(int(POP['length'] * POP['bpm'] / 60) + 1)]
        rng = random.Random(11)
        # Vuelos de mariposa: cada dos fotos del piano, cruzando la pantalla por arriba o por abajo
        self.flights = []
        for i in range(0, PIANO_PHOTOS, 2):
            a, b, _ = self.slots[i]
            ltr = rng.random() < 0.5
            y0, y1 = rng.choice([(rng.uniform(120, 300), rng.uniform(80, 260)), (rng.uniform(760, 950), rng.uniform(600, 820))])
            x0, x1 = (-120, W + 120) if ltr else (W + 120, -120)
            self.flights.append((a + rng.uniform(0.3, 1.2), rng.uniform(6.0, 8.0), (x0, y0),
                                 (W * rng.uniform(0.25, 0.4), y0 - rng.uniform(150, 300)),
                                 (W * rng.uniform(0.6, 0.75), y1 + rng.uniform(150, 300)), (x1, y1),
                                 rng.uniform(70, 100), rng.choice([(ROSE, GOLD_LIGHT), (LILAC, BLUSH), (GOLD, BLUSH)])))

    def slot_at(self, t):
        return [(i, s) for i, s in enumerate(self.slots) if s[0] - 1.0 <= t < s[1] + 1.0]


# ---------------------------------------------------------------- escenas

def scene_intro(ctx, t, sc):
    g = cairo.RadialGradient(W / 2, H * 0.45, 100, W / 2, H / 2, 1200)
    g.add_color_stop_rgb(0, *IVORY)
    g.add_color_stop_rgb(1, *BLUSH)
    ctx.set_source(g)
    ctx.paint()
    for (x, y, ang, side, d) in ((0, 0, 0.55, 1, 0.0), (W, 0, math.pi - 0.55, -1, 0.3),
                                 (0, H, -0.55, -1, 0.6), (W, H, math.pi + 0.55, 1, 0.9)):
        sprig(ctx, x, y, ang, 420, prog(t, 0.2 + d, 3.6 + d), side)
    draw_tiara(ctx, W / 2, 340, 210, prog(t, 0.6, 3.6), t)
    text(ctx, sc.name, W / 2, 610, 230, 'script', p=prog(t, 3.0, 5.6), mode='wipe', gold=True, shine=(t * 0.3) % 1.6 - 0.3)
    text(ctx, 'MIS  XV  AÑOS', W / 2, 715, 46, 'semibold', color=ROSE_DEEP, p=prog(t, 5.4, 6.8), tracking=14,
         mode='letters')
    flourish(ctx, W / 2, 765, 220, prog(t, 6.2, 7.6), GOLD_DEEP)
    text(ctx, 'Quince años de recuerdos, sueños y amor', W / 2, 850, 50, 'italic', color=PLUM, p=prog(t, 7.4, 9.0))
    for i, (x, y) in enumerate(((560, 520), (1380, 470), (700, 300), (1240, 260), (1460, 680))):
        sparkle(ctx, x, y, 22 + 8 * (i % 2), window(t, 3.5 + i * 0.6, 12.5, 0.4, 1.0) * (0.5 + 0.5 * math.sin(t * 3 + i)),
                GOLD)
    dust(ctx, t, 0.8, color=GOLD)


def scene_xv_card(ctx, t, sc):
    g = cairo.RadialGradient(W / 2, H * 0.42, 80, W / 2, H / 2, 1250)
    g.add_color_stop_rgb(0, *mix(PLUM, ROSE_DEEP, 0.35))
    g.add_color_stop_rgb(1, *PLUM_DEEP)
    ctx.set_source(g)
    ctx.paint()
    dust(ctx, t + 40, 1.0, seed=21, n=110)
    rng = random.Random(5)
    for i in range(9):
        x = rng.uniform(120, W - 120)
        start = 0.8 + i * 0.35
        y = H + 220 - (t - start) * rng.uniform(170, 260)
        if t > start:
            balloon(ctx, x, y, rng.uniform(46, 70), rng.choice([ROSE, GOLD, LILAC, BLUSH]), t, i)
    text(ctx, 'Y llegó el momento…', W / 2, 330, 64, 'italic', color=BLUSH, p=prog(t, 0.6, 2.0),
         alpha=1 - prog(t, 5.0, 5.8))
    pop_in = sc.card_end - sc.card_start
    draw_tiara(ctx, W / 2, 470, 160, prog(t, 1.4, 3.8), t)
    text(ctx, '¡Mis XV años!', W / 2, 720, 200, 'script', p=prog(t, 3.0, 4.2), gold=True, shine=(t * 0.4) % 1.6 - 0.3,
         scale_in=True, mode='fade', shadow=0.6)
    for i in range(6):
        ang = i / 6 * 2 * math.pi + t * 0.4
        sparkle(ctx, W / 2 + math.cos(ang) * 520, 640 + math.sin(ang) * 170, 26,
                prog(t, 3.6, 4.2) * (0.5 + 0.5 * math.sin(t * 5 + i)), GOLD_LIGHT)
    confetti(ctx, t, pop_in - 2.2, W / 2, 760, n=90, seed=9, spread=0.9)


def scene_closing(ctx, t, sc, last_photo):
    last_photo.paint(ctx, 1.0, 1)
    ctx.set_source_rgba(*PLUM_DEEP, 0.25 + 0.45 * ease_in_out(prog(t, 0, 1.6)))
    ctx.paint()
    dust(ctx, t + 80, 1.0, seed=31, n=90)
    draw_tiara(ctx, W / 2, 300, 150, prog(t, 0.4, 2.6), t)
    text(ctx, 'Gracias por ser parte de mi historia', W / 2, 470, 66, 'italic', color=IVORY, p=prog(t, 1.0, 2.4),
         shadow=0.8)
    text(ctx, sc.name, W / 2, 680, 220, 'script', p=prog(t, 2.0, 4.2), mode='wipe', gold=True,
         shine=(t * 0.3) % 1.6 - 0.3)
    text(ctx, 'XV  AÑOS', W / 2, 790, 48, 'semibold', color=BLUSH, p=prog(t, 3.8, 5.0), tracking=18, mode='letters')
    flourish(ctx, W / 2, 840, 200, prog(t, 4.4, 5.8))
    confetti(ctx, t, 0.15, W * 0.2, H + 40, n=80, seed=13)
    confetti(ctx, t, 0.15, W * 0.8, H + 40, n=80, seed=14)
    for k, f in enumerate(((-140, 0.4), (W + 140, 1.4))):
        x0, d = f
        u = prog(t, d, d + 6.5)
        if 0 < u < 1:
            pts = bezier((x0, 960 - 760 * k), (W * 0.35, 1040 - 980 * k), (W * 0.65, 900 - 760 * k), (W - x0, 1000 - 860 * k), 60)
            px, py = pts[int(u * 60)]
            nx, ny = pts[min(60, int(u * 60) + 1)]
            butterfly(ctx, px, py, 72, math.atan2(ny - py, nx - px) + math.pi / 2, t * 16 + k,
                      (GOLD, BLUSH) if k else (ROSE, GOLD_LIGHT))


def chapter_title(ctx, t, a, b, number, title, x, y, pop=False):
    p = prog(t, a + 0.3, a + 1.4)
    al = 1 - prog(t, b - 0.7, b - 0.1)
    if p <= 0 or al <= 0:
        return
    g = cairo.RadialGradient(x, y - 40, 40, x, y - 40, 620)
    g.add_color_stop_rgba(0, 0, 0, 0, 0.42 * al * ease_out(p))
    g.add_color_stop_rgba(1, 0, 0, 0, 0)
    ctx.set_source(g)
    ctx.paint()
    text(ctx, f'CAPÍTULO {ROMAN[number]}', x, y - 130, 32, 'semibold', color=GOLD_LIGHT, p=p, tracking=10, alpha=al,
         mode='letters', shadow=0.6)
    text(ctx, title, x, y, 136, 'script', p=prog(t, a + 0.6, a + 1.8), alpha=al, shadow=0.9, scale_in=pop,
         mode='fade' if pop else 'wipe', gold=False)
    flourish(ctx, x, y + 50, 170, prog(t, a + 1.2, a + 2.2), GOLD_LIGHT, al)


def caption(ctx, t, a, b, s, x, y):
    p = prog(t, a + 0.7, a + 1.8)
    al = 1 - prog(t, b - 0.6, b - 0.1)
    if p <= 0 or al <= 0:
        return
    text(ctx, s, x, y, 66, 'italic', color=WHITE, p=p, alpha=al, shadow=1.0)


def bottom_shade(ctx, alpha):
    g = cairo.LinearGradient(0, H * 0.55, 0, H)
    g.add_color_stop_rgba(0, 0, 0, 0, 0)
    g.add_color_stop_rgba(1, 0, 0, 0, 0.55 * alpha)
    ctx.set_source(g)
    ctx.paint()


def photo_layer(ctx, t, i, slot, sc, cache, bump):
    a, b, section = slot
    n = i + 1
    photo = cache(i)
    has_text = n in CHAPTERS or n in CAPTIONS
    shift = -W * 0.17 if photo.portrait and has_text else 0.0
    k = prog(t, a - 1.0, b + 1.0)
    photo.paint(ctx, k, i, shift, bump)
    tx = W / 2 + W * 0.27 if shift else W / 2
    if n in BALLOONS:
        rng = random.Random(100 + n)
        for j in range(4 if section == 'pop' else 3):
            x = rng.uniform(60, 250) if shift else rng.choice([rng.uniform(80, 420), rng.uniform(W - 420, W - 80)])
            st = a + 0.2 + j * 0.45
            sp = rng.uniform(190, 260)
            if t > st:
                balloon(ctx, x, H + 200 - (t - st) * sp, rng.uniform(44, 66), rng.choice([ROSE, GOLD, LILAC, BLUSH]), t, j + n)
    if n in CHAPTERS:
        number = sorted(CHAPTERS).index(n)
        y = H / 2 + 40 if shift else 560
        chapter_title(ctx, t, a, b, number, CHAPTERS[n], tx, y, pop=section == 'pop')
    if n in CAPTIONS:
        if not shift:
            bottom_shade(ctx, window(t, a, b, 0.8, 0.6))
        caption(ctx, t, a, b, CAPTIONS[n], tx, H / 2 + 20 if shift else H - 110)
    # Ilustraciones de cada foto
    if n <= 2:
        al = window(t, a - 0.5, b + 0.5, 1.0, 1.0)
        moon(ctx, W - 230, 190, 70, 0.9 * al)
        rng = random.Random(n)
        for j in range(9):
            sparkle(ctx, W - 520 + rng.uniform(-200, 420), 120 + rng.uniform(0, 260), rng.uniform(12, 24),
                    al * (0.5 + 0.5 * math.sin(t * 2.4 + j * 1.7)), GOLD_LIGHT)
    if n in HEARTS:
        rng = random.Random(200 + n)
        for j in range(12):
            st = a + rng.uniform(0, 2.5)
            u = t - st
            if 0 < u < 3.2:
                heart(ctx, rng.uniform(120, W - 120) + math.sin(u * 2 + j) * 30, H - 60 - u * rng.uniform(140, 220),
                      rng.uniform(16, 30), rng.choice([ROSE, BLUSH, WHITE]), 0.85 * (1 - prog(u, 2.2, 3.2)))
    if n >= 31:
        rng = random.Random(300 + n)
        for j in range(6):
            sparkle(ctx, rng.uniform(80, W - 80), rng.uniform(60, H - 60), rng.uniform(14, 26),
                    window(t, a, b, 0.5, 0.5) * max(0.0, math.sin(t * 3.1 + j * 2.1)), GOLD_LIGHT)


class Renderer:
    def __init__(self, photo_paths, name):
        self.paths = photo_paths
        self.sc = Script(photo_paths, name)
        self._cache = {}
        vg = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        c = cairo.Context(vg)
        g = cairo.RadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62)
        g.add_color_stop_rgba(0, 0, 0, 0, 0)
        g.add_color_stop_rgba(1, 0, 0, 0, 0.5)
        c.set_source(g)
        c.paint()
        self.vignette = vg

    def photo(self, i):
        if i not in self._cache:
            if len(self._cache) > 4:
                self._cache.pop(min(self._cache))
            self._cache[i] = Photo(self.paths[i])
        return self._cache[i]

    def pop_pulse(self, t):
        """Golpe en cada tiempo del pop rock: decae rápido, más fuerte en el primer tiempo de cada compás."""
        best = 0.0
        for k, bt in enumerate(self.sc.pop_beats):
            if 0 <= t - bt < 0.5:
                best = max(best, math.exp(-(t - bt) * 9) * (1.0 if k % 2 == 0 else 0.55))
        return best

    def frame(self, t):
        sc = self.sc
        surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        ctx = cairo.Context(surf)
        ctx.set_source_rgb(0, 0, 0)
        ctx.paint()
        pulse = self.pop_pulse(t) if sc.card_end - 0.1 <= t < sc.close_start else 0.0

        drawn = []
        if t < sc.intro_end + 0.6:
            drawn.append((0.0, 'piano', lambda: scene_intro(ctx, t, sc)))
        if sc.card_start - 0.6 <= t < sc.card_end + 0.4:
            drawn.append((sc.card_start, 'piano', lambda: scene_xv_card(ctx, t - sc.card_start, sc)))
        if t >= sc.close_start - 0.4:
            drawn.append((sc.close_start, 'pop', lambda: scene_closing(ctx, t - sc.close_start, sc,
                                                                       self.photo(len(self.paths) - 1))))
        for i, slot in sc.slot_at(t):
            drawn.append((slot[0], slot[2], (lambda i=i, slot=slot: photo_layer(ctx, t, i, slot, sc, self.photo,
                                                                              0.012 * pulse))))
        drawn.sort(key=lambda d: d[0])
        flash = 0.0
        for start, kind, fn in drawn:
            if kind == 'piano':
                a = ease_in_out(prog(t, start - 0.55, start + 0.55)) if start > 0 else 1.0
            else:
                a = 1.0 if t >= start - 0.12 else 0.0
                flash = max(flash, math.exp(-abs(t - start + 0.05) * 9))
            if a <= 0:
                continue
            ctx.push_group()
            fn()
            ctx.pop_group_to_source()
            ctx.paint_with_alpha(a)

        in_piano = t < sc.card_start
        if in_piano:
            # Luz cálida que deriva y mariposas
            lx = W * (0.2 + 0.6 * (0.5 + 0.5 * math.sin(t * 0.11)))
            g = cairo.RadialGradient(lx, -100, 50, lx, -100, 1100)
            g.add_color_stop_rgba(0, 1, 0.86, 0.66, 0.22)
            g.add_color_stop_rgba(1, 1, 0.86, 0.66, 0)
            ctx.set_operator(cairo.OPERATOR_SCREEN)
            ctx.set_source(g)
            ctx.paint()
            ctx.set_operator(cairo.OPERATOR_OVER)
            if t > sc.intro_end - 0.6:
                dust(ctx, t, 0.75)
            for (st, dur, p0, p1, p2, p3, size, cols) in sc.flights:
                u = (t - st) / dur
                if 0 < u < 1:
                    pts = bezier(p0, p1, p2, p3, 80)
                    j = int(u * 80)
                    (px, py), (nx, ny) = pts[j], pts[min(80, j + 1)]
                    butterfly(ctx, px, py + math.sin(t * 5) * 6, size, math.atan2(ny - py, nx - px) + math.pi / 2,
                              t * 15, cols)
        elif t < sc.close_start:
            if t >= sc.card_end - 0.2:
                dust(ctx, t, 0.5 + 0.8 * pulse, seed=17, n=50, color=WHITE)
                if pulse > 0:
                    ctx.set_source_rgba(1, 0.92, 0.85, 0.07 * pulse)
                    ctx.set_operator(cairo.OPERATOR_SCREEN)
                    ctx.paint()
                    ctx.set_operator(cairo.OPERATOR_OVER)
        for i, (a, b, section) in enumerate(sc.slots):
            n = i + 1
            if n in BURSTS:
                confetti(ctx, t, a - 0.05, W * (0.25 if n % 2 else 0.75), H + 30, n=110, seed=n)
                if section == 'pop':
                    confetti(ctx, t, a - 0.05, W * (0.75 if n % 2 else 0.25), H + 30, n=90, seed=n + 50)
        ctx.set_source_surface(self.vignette, 0, 0)
        ctx.paint()
        if flash > 0.01:
            ctx.set_source_rgba(1, 0.97, 0.94, 0.55 * flash)
            ctx.paint()
        # Fundido desde y hacia negro
        black = max(1 - prog(t, 0, 1.2), prog(t, sc.duration - 2.0, sc.duration - 0.2))
        if black > 0:
            ctx.set_source_rgba(0, 0, 0, black)
            ctx.paint()
        surf.flush()
        return surf


# ---------------------------------------------------------------- render

_r = {}


def init_worker(paths, name):
    _r['r'] = Renderer(paths, name)


def render_chunk(job):
    idx, first, last, seg_path = job
    r = _r['r']
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}',
           '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
           seg_path]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(first, last):
        proc.stdin.write(bytes(r.frame(f / FPS).get_data()))
    proc.stdin.close()
    return idx, proc.wait()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--photos', default='~/Imágenes/xv', help='carpeta de fotos, en orden por nombre de archivo')
    ap.add_argument('--name', default='Valentina', help='nombre de la quinceañera')
    ap.add_argument('--out', default=os.path.join(OUT, 'semblanza-xv.mp4'))
    ap.add_argument('--stills', help='segundos separados por coma; guarda PNG en output/stills en lugar del video')
    ap.add_argument('--workers', type=int, default=max(1, (os.cpu_count() or 2) - 2))
    args = ap.parse_args()

    folder = os.path.expanduser(args.photos)
    paths = sorted(p for p in glob.glob(os.path.join(folder, '*'))
                   if p.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')))
    if len(paths) <= PIANO_PHOTOS:
        sys.exit(f'Se necesitan más de {PIANO_PHOTOS} fotos en {folder}')

    if args.stills:
        r = Renderer(paths, args.name)
        stills = os.path.join(OUT, 'stills')
        os.makedirs(stills, exist_ok=True)
        for s in args.stills.split(','):
            t = float(s)
            r.frame(t).write_to_png(os.path.join(stills, f'{t:06.2f}.png'))
        print(f'Duración: {r.sc.duration:.1f} s')
        return

    sc = Script(paths, args.name)
    frames = int(sc.duration * FPS)
    tmp = os.path.join(OUT, 'segments')
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    size = math.ceil(frames / (args.workers * 3))
    jobs = [(k, f, min(frames, f + size), os.path.join(tmp, f'{k:04d}.mp4')) for k, f in enumerate(range(0, frames, size))]
    print(f'{frames} cuadros ({sc.duration:.1f} s) en {len(jobs)} tramos con {args.workers} procesos', flush=True)
    with mp.Pool(args.workers, initializer=init_worker, initargs=(paths, args.name)) as pool:
        for done, (k, code) in enumerate(pool.imap_unordered(render_chunk, jobs), 1):
            if code:
                sys.exit(f'ffmpeg falló en el tramo {k}')
            print(f'tramo {done}/{len(jobs)}', flush=True)
    listing = os.path.join(tmp, 'list.txt')
    with open(listing, 'w') as fh:
        fh.writelines(f"file '{j[3]}'\n" for j in jobs)

    piano, pop = os.path.expanduser(PIANO['file']), os.path.expanduser(POP['file'])
    fade_at = sc.card_start + 0.4
    delay = int(POP_START * 1000)
    audio = (f'[1:a]afade=t=out:st={fade_at:.2f}:d={POP_START + 2.5 - fade_at:.2f}[p];'
             f'[2:a]adelay={delay}|{delay},volume=0.92[r];'
             f'[p][r]amix=inputs=2:normalize=0:duration=longest,'
             f'afade=t=out:st={sc.duration - 3:.2f}:d=3,alimiter=limit=0.95[a]')
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listing, '-i', piano, '-i', pop,
           '-filter_complex', audio, '-map', '0:v', '-map', '[a]', '-t', f'{frames / FPS:.3f}', '-c:v', 'copy',
           '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', args.out]
    code = subprocess.call(cmd)
    shutil.rmtree(tmp, ignore_errors=True)
    print(args.out if code == 0 else 'ffmpeg falló al unir el video')
    sys.exit(code)


if __name__ == '__main__':
    main()
