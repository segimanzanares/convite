"""La apertura del video: un sobre cerrado con su sello, que se abre y deja salir la invitación.

La carta sale del sobre con un frente propio (el tipo de evento y los nombres) y luego crece hasta llenar la pantalla,
mientras su frente se funde con los primeros cuadros de la invitación; ahí empieza el resto del video. render.py
dibuja el sobre hasta END y desplaza la invitación CONTENT_AT segundos.
"""

import math

import cairo

from drawing import BLACK, C, H, W, draw_text, ease_in_out, ease_out, mix, prog, rounded_rect
from scenes import KICKERS

# Tiempos de la apertura (segundos desde el inicio del video)
SEAL = (1.0, 1.5)       # el sello se desprende
FLAP = (1.4, 2.3)       # la solapa se abre
SLIDE = (2.2, 3.3)      # la carta sale del sobre
GROW = (3.3, 4.6)       # la carta llena la pantalla y el sobre se va
CONTENT_AT = 2.5        # la invitación empieza aquí, aún oculta: al llenar la pantalla ya muestra sus primeras líneas
END = GROW[1]

# Geometría del sobre (cerrado y en reposo)
EW, EH = 820, 560
EX, EY = (W - EW) / 2, 760
FLAP_H = 330
# La carta dentro del sobre, y cuánto sube al salir
LX, LY, LW, LH = EX + 34, EY + 30, EW - 68, EH - 60
LIFT = LH + 24


def initials(ev):
    letters = [n[0].upper() for n in ev.names if n]
    return '&'.join(letters[:2]) if len(letters) > 1 else (letters[0] if letters else '')


def shadow(ctx, x, y, w, h, alpha, r=18):
    for i in range(10):
        rounded_rect(ctx, x - i * 2.5, y + 14 - i * 1.2, w + i * 5, h + i * 4, r + i * 2)
        ctx.set_source_rgba(0, 0, 0, 0.018 * alpha)
        ctx.fill()


def backdrop(ctx):
    """El fondo detrás del sobre: el color principal apagado, más oscuro en las orillas."""
    base = mix(C.primary, C.background, 0.62 if not C.dark else 0.2)
    edge = mix(C.primary_deep, BLACK, 0.35)
    g = cairo.RadialGradient(W / 2, H * 0.48, 120, W / 2, H * 0.5, 1300)
    g.add_color_stop_rgb(0, *base)
    g.add_color_stop_rgb(1, *edge)
    ctx.set_source(g)
    ctx.paint()


def letter_face(ctx, ev, x, y, w, h, alpha):
    """El frente de la carta mientras sale: papel, doble filo y los nombres."""
    rounded_rect(ctx, x, y, w, h, 10)
    ctx.set_source_rgba(*C.background, alpha)
    ctx.fill()
    s = w / LW
    for inset, width, a in ((18, 2.0, 0.85), (28, 1.0, 0.5)):
        rounded_rect(ctx, x + inset * s, y + inset * s, w - 2 * inset * s, h - 2 * inset * s, 6 * s)
        ctx.set_source_rgba(*C.primary, a * alpha)
        ctx.set_line_width(width * s)
        ctx.stroke()
    cx = x + w / 2
    draw_text(ctx, KICKERS.get(ev.kind, ''), cx, y + 130 * s, 26 * s, 'semibold', C.primary_text, tracking=9 * s,
              max_width=w * 0.8, alpha=alpha)
    names = ev.names_line() if ev.couple else ev.names[0]
    draw_text(ctx, names, cx, y + 285 * s, 104 * s, 'script', accent=True, shine=0.55, max_width=w * 0.84,
              alpha=alpha)
    draw_text(ctx, 'Tienes una invitación', cx, y + 395 * s, 34 * s, 'italic', C.ink_soft, max_width=w * 0.8,
              alpha=alpha)


def envelope_colors():
    body = mix(C.background, C.paper_edge, 0.35)
    return dict(
        inside=mix(C.paper_edge, C.primary_deep, 0.22),
        pocket=body,
        sides=mix(body, C.paper_edge, 0.5),
        flap=mix(C.background, C.paper_edge, 0.15),
        line=mix(C.primary, body, 0.35),
    )


def flap_path(ctx, apex_y):
    ctx.move_to(EX, EY)
    ctx.line_to(EX + EW, EY)
    ctx.line_to(EX + EW / 2, apex_y)
    ctx.close_path()


def seal(ctx, ev, cx, cy, p):
    """El sello de lacre: crece un poco y se desvanece al abrir (p de 0 a 1)."""
    if p >= 1:
        return
    scale = 1 + 0.18 * math.sin(math.pi * min(p * 1.6, 1)) - 0.5 * ease_in_out(p)
    alpha = 1 - ease_in_out(prog(p, 0.35, 1.0))
    r = 70 * scale
    ctx.save()
    ctx.push_group()
    # Borde irregular del lacre
    for i in range(48):
        a = 2 * math.pi * i / 48
        rr = r * (1.0 + 0.06 * math.sin(a * 7) + 0.03 * math.cos(a * 11))
        (ctx.move_to if i == 0 else ctx.line_to)(cx + rr * math.cos(a), cy + rr * math.sin(a))
    ctx.close_path()
    g = cairo.RadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.1)
    g.add_color_stop_rgb(0, *C.primary_light)
    g.add_color_stop_rgb(0.45, *C.primary)
    g.add_color_stop_rgb(1, *C.primary_deep)
    ctx.set_source(g)
    ctx.fill()
    ctx.arc(cx, cy, r * 0.72, 0, 2 * math.pi)
    ctx.set_source_rgba(*C.primary_deep, 0.55)
    ctx.set_line_width(2.2 * scale)
    ctx.stroke()
    text = initials(ev)
    draw_text(ctx, text, cx, cy + r * 0.26, r * (0.9 if len(text) > 1 else 1.05), 'script',
              mix(C.primary_light, (1, 1, 1), 0.5), max_width=r * 1.4)
    ctx.pop_group_to_source()
    ctx.paint_with_alpha(alpha)
    ctx.restore()


def draw(ctx, t, ev, content):
    """La apertura en el segundo t (antes de END). content es el cuadro de la invitación que la carta revela, o
    None antes de que empiece."""
    backdrop(ctx)
    col = envelope_colors()

    appear = ease_out(prog(t, 0.0, 0.9))
    grow = ease_in_out(prog(t, *GROW))
    flap = ease_in_out(prog(t, *FLAP))
    lift = ease_in_out(prog(t, *SLIDE)) * LIFT

    # El sobre entra subiendo y se va hacia abajo mientras la carta crece
    env_dy = (1 - appear) * 90 + grow ** 1.4 * 1200
    env_alpha = appear * (1 - prog(grow, 0.55, 1.0))

    apex = EY + FLAP_H * (1 - 2 * flap)  # la punta de la solapa: abajo cerrada, arriba abierta
    flap_shade = mix(col['flap'], col['inside'], 0.5 * (1 - abs(1 - 2 * flap)))

    # El sobre y la carta en un solo grupo, para que la carta no se transparente mientras el sobre aparece
    ctx.save()
    ctx.push_group()
    ctx.translate(0, env_dy)
    shadow(ctx, EX, EY, EW, EH, 1.0, r=8)
    rounded_rect(ctx, EX, EY, EW, EH, 8)
    ctx.set_source_rgb(*col['inside'])
    ctx.fill_preserve()
    ctx.set_source_rgba(*col['line'], 0.8)
    ctx.set_line_width(2)
    ctx.stroke()
    if flap >= 0.5:  # abierta: la solapa queda detrás de la carta
        flap_path(ctx, apex)
        ctx.set_source_rgb(*flap_shade)
        ctx.fill_preserve()
        ctx.set_source_rgba(*col['line'], 0.6)
        ctx.set_line_width(1.6)
        ctx.stroke()
    # La carta: dentro del sobre mientras sale; al crecer pasa al frente
    if grow <= 0:
        ctx.save()
        ctx.rectangle(0, 0, W, EY + EH - 6)
        ctx.clip()
        letter_face(ctx, ev, LX, LY - lift, LW, LH, 1.0)
        ctx.restore()

    # El frente del sobre: los dos lados y el bolsillo de abajo
    for pts, color in (
        (((EX, EY), (EX + EW * 0.52, EY + EH * 0.56), (EX, EY + EH)), col['sides']),
        (((EX + EW, EY), (EX + EW * 0.48, EY + EH * 0.56), (EX + EW, EY + EH)), col['sides']),
        (((EX, EY + EH), (EX + EW / 2, EY + EH * 0.42), (EX + EW, EY + EH)), col['pocket']),
    ):
        ctx.move_to(*pts[0])
        for pt in pts[1:]:
            ctx.line_to(*pt)
        ctx.close_path()
        ctx.set_source_rgb(*color)
        ctx.fill_preserve()
        ctx.set_source_rgba(*col['line'], 0.45)
        ctx.set_line_width(1.4)
        ctx.stroke()
    # El filo de los lados y de abajo; el de arriba queda detrás, para no cruzar la carta cuando sale
    ctx.move_to(EX, EY)
    ctx.line_to(EX, EY + EH)
    ctx.line_to(EX + EW, EY + EH)
    ctx.line_to(EX + EW, EY)
    ctx.set_source_rgba(*col['line'], 0.8)
    ctx.set_line_width(2)
    ctx.stroke()
    if flap < 0.5:  # cerrada o abriéndose: la solapa va al frente, con el sello en la punta
        flap_path(ctx, apex)
        ctx.set_source_rgb(*flap_shade)
        ctx.fill_preserve()
        ctx.set_source_rgba(*col['line'], 0.7)
        ctx.set_line_width(1.6)
        ctx.stroke()
        seal(ctx, ev, EX + EW / 2, EY + FLAP_H - 14, prog(t, *SEAL))
    ctx.pop_group_to_source()
    ctx.paint_with_alpha(env_alpha)
    ctx.restore()

    if grow > 0:
        # La carta crece de su lugar fuera del sobre hasta la pantalla completa
        x0, y0 = LX, LY - LIFT
        x, y = x0 * (1 - grow), y0 * (1 - grow)
        w, h = LW + (W - LW) * grow, LH + (H - LH) * grow
        shadow(ctx, x, y, w, h, 1 - grow)
        ctx.save()
        rounded_rect(ctx, x, y, w, h, 10 * (1 - grow))
        ctx.clip()
        if content is not None:
            # El cuadro de la invitación, ajustado al ancho de la carta y centrado
            s = w / W
            ctx.save()
            ctx.translate(x, y + (h - H * s) / 2)
            ctx.scale(s, s)
            ctx.set_source_surface(content, 0, 0)
            ctx.paint()
            ctx.restore()
        face = 1 - ease_in_out(prog(grow, 0.05, 0.5))
        if face > 0:
            fw = min(w, LW * (1 + 0.6 * grow))
            fh = fw * LH / LW
            ctx.push_group()
            ctx.rectangle(x, y, w, h)
            ctx.set_source_rgb(*C.background)
            ctx.fill()
            letter_face(ctx, ev, x + (w - fw) / 2, y + (h - fh) / 2, fw, fh, 1.0)
            ctx.pop_group_to_source()
            ctx.paint_with_alpha(face)
        ctx.restore()
