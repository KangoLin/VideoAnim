"""Generate 7 tech-style animation overlays for the brain science video v2.

Reuses the proven PIL + PNG-sequence + ffmpeg (MOV/png, rgba) pipeline, output
1920x1080@24 to match the render pipeline. Style: neon cyan #00F5FF /
purple #BD00FF / green #00FF88 on dark translucent HUD cards, placed ONLY in the
red-box side regions (left x:60..480, right x:1440..1860) so the centered baby
portrait and bottom subtitle zone (top:870+) stay clear.

Deterministic: all particle/network positions come from a seeded LCG.
"""
import math
import os
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

WIDTH = 1920
HEIGHT = 1080
FPS = 24

# Tech palette
CYAN = (0, 245, 255, 255)
PURPLE = (189, 0, 255, 255)
GREEN = (0, 255, 136, 255)
WHITE = (235, 250, 255, 255)
DIM = (160, 210, 230, 235)
CARD_FILL = (8, 18, 40, 172)
CARD_FILL2 = (12, 6, 30, 172)
BORDER = (0, 245, 255, 255)

# Side-region geometry (red boxes) — keep vertical span clear of subtitle zone
LEFT_X0, LEFT_X1, LEFT_CX = 60, 480, 270
RIGHT_X0, RIGHT_X1, RIGHT_CX = 1440, 1860, 1650
MAX_Y = 760


class LCG:
    """Minimal deterministic PRNG (seed → stable layout every render)."""

    def __init__(self, seed: int):
        self.s = seed & 0xFFFFFFFF

    def rand(self) -> float:
        self.s = (1664525 * self.s + 1013904223) & 0xFFFFFFFF
        return self.s / 0xFFFFFFFF


def get_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    candidates = [
        r"C:\Windows\Fonts\msyhbd.ttc",
        r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        r"C:\Windows\Fonts\simsun.ttc",
    ]
    if not bold:
        candidates = [c for c in candidates if "msyhbd" not in c.lower()] + candidates
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()


def ease_out_cubic(t: float) -> float:
    return 1.0 - (1.0 - t) ** 3


def text_w(draw, text, font):
    bbox = draw.textbbox((0, 0), text, font=font)
    return bbox[2] - bbox[0]


def draw_spaced(draw, xy, text, font, fill, tracking=0):
    x, y = xy
    if tracking > 0 and len(text) > 1:
        for c in text:
            cw = text_w(draw, c, font)
            draw.text((x, y), c, font=font, fill=fill)
            x += cw + tracking
    else:
        draw.text((x, y), text, font=font, fill=fill)


def centered_x(draw, text, font, tracking=0, cx=WIDTH // 2):
    if tracking > 0 and len(text) > 1:
        total = sum(text_w(draw, c, font) for c in text) + tracking * (len(text) - 1)
    else:
        total = text_w(draw, text, font)
    return cx - total // 2


def tech_card(draw, x0, y0, x1, y1, radius=18, fill=CARD_FILL, border=BORDER):
    """Dark translucent card with neon glow border + HUD corner brackets."""
    for i, a in ((14, 16), (7, 30)):
        draw.rounded_rectangle(
            [x0 - i, y0 - i, x1 + i, y1 + i], radius=radius + i,
            outline=(*border[:3], a), width=4,
        )
    draw.rounded_rectangle([x0, y0, x1, y1], radius=radius, fill=fill,
                           outline=border, width=3)
    hud_corners(draw, x0, y0, x1, y1, border)


def hud_corners(draw, x0, y0, x1, y1, color=BORDER, length=26, width=4):
    for sx, sy, dx, dy in (
        (x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1),
    ):
        draw.line([sx, sy, sx + length * dx, sy], fill=color, width=width)
        draw.line([sx, sy, sx, sy + length * dy], fill=color, width=width)


def draw_grid(draw, x0, y0, x1, y1, step=56, color=(0, 245, 255, 46)):
    for gx in range(x0, x1 + 1, step):
        draw.line([gx, y0, gx, y1], fill=color, width=1)
    for gy in range(y0, y1 + 1, step):
        draw.line([x0, gy, x1, gy], fill=color, width=1)


def render(frames, output_path: Path, duration: float):
    output_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = output_path.parent / "_tmp_frames"
    tmp.mkdir(parents=True, exist_ok=True)
    for i, frame in enumerate(frames):
        frame.save(tmp / f"frame_{i:04d}.png")
    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", str(tmp / "frame_%04d.png"),
        "-c:v", "png",
        "-pix_fmt", "rgba",
        "-r", str(FPS),
        str(output_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    for f in tmp.glob("*.png"):
        f.unlink()
    tmp.rmdir()
    print(f"  Rendered: {output_path.name} ({len(frames)} frames, {duration:.1f}s)")


def fade_curve(t, fade_in=0.4, fade_out=0.3):
    if fade_out is not None and t > (1.0 - fade_out):
        return max(0.0, (1.0 - t) / fade_out)
    return min(1.0, t / fade_in)


# ---------------- Slot 1: opening title HUD ----------------

def slot_1():
    """'大脑冷知识' title card, LEFT region. output 0.5-3.5s, dur 3.0."""
    dur = 3.0
    n = int(dur * FPS)
    f_in, f_out = 0.5, 0.35
    frames = []
    tf = get_font(84)
    ef = get_font(26)
    sf = get_font(20)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        x0, y0, x1, y1 = LEFT_X0, 140, LEFT_X1, 470
        draw_grid(draw, x0, y0, x1, y1)
        tech_card(draw, x0, y0, x1, y1)
        alpha = int(255 * a)
        up = int((1 - ease_out_cubic(min(1, t / f_in))) * 26)
        title = "大脑冷知识"
        ty = y0 + 78 + up
        for sw, ca in ((16, 60), (8, 110), (3, 220)):
            draw.text((centered_x(draw, title, tf, 8, LEFT_CX), ty), title,
                      font=tf, fill=(*CYAN[:3], int(min(255, ca * a))),
                      stroke_width=sw, stroke_fill=(*CYAN[:3], int(ca * 0.5 * a)))
        draw_spaced(draw, (centered_x(draw, title, tf, 8, LEFT_CX), ty),
                    title, tf, (*WHITE[:3], alpha), 8)
        sub = "BRAIN  FACTS"
        draw_spaced(draw, (centered_x(draw, sub, ef, 10, LEFT_CX), y1 - 92),
                    sub, ef, (*DIM[:3], int(240 * a)), 10)
        # scan line sweeping down
        sy = y0 + 20 + int(((t - 0.08) % 0.9) * (y1 - y0 - 40))
        if 0.12 <= t <= 0.85:
            draw.line([x0 + 12, sy, x1 - 12, sy], fill=(*CYAN[:3], int(170 * a)), width=2)
        tag = "SYSTEM  //  01"
        draw_spaced(draw, (x0 + 24, y0 + 22), tag, sf, (*DIM[:3], int(200 * a)), 3)
        frames.append(img)
    return frames, dur


# ---------------- Slot 2: 1.4kg jelly card ----------------

def slot_2():
    """'1.4公斤 · 果冻' card, RIGHT region. output 2.5-10.0s, dur 7.5."""
    dur = 7.5
    n = int(dur * FPS)
    f_in, f_out = 0.45, 0.3
    frames = []
    lf = get_font(32)
    nf = get_font(170)
    uf = get_font(66)
    bf = get_font(30)
    rng = LCG(7)
    blob_pts = [(rng.rand(), rng.rand()) for _ in range(30)]
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        x0, y0, x1, y1 = RIGHT_X0, 150, RIGHT_X1, 620
        tech_card(draw, x0, y0, x1, y1, fill=CARD_FILL2, border=(0, 255, 136, 255))
        alpha = int(255 * a)
        top = "你 头 顶 的 这 个 东 西"
        draw_spaced(draw, (centered_x(draw, top, lf, 4, RIGHT_CX), y0 + 30),
                    top, lf, (*DIM[:3], alpha), 4)
        # wobbling jelly blob (soft rounded shape)
        cy, cx = y0 + 200, RIGHT_CX
        wob = 1 + 0.09 * math.sin(t * math.pi * 2 * 1.6)
        r = 92
        blob_rx, blob_ry = int(r * wob), int(r * (2 - wob))
        draw.ellipse([cx - blob_rx, cy - blob_ry, cx + blob_rx, cy + blob_ry],
                     fill=(0, 255, 136, int(150 * a)))
        draw.ellipse([cx - int(blob_rx * 0.62), cy - int(blob_ry * 0.7),
                      cx + int(blob_rx * 0.62), cy + int(blob_ry * 0.7)],
                     fill=(160, 255, 210, int(220 * a)))
        for u, v in blob_pts:
            bx = cx + int((u - 0.5) * blob_rx * 1.7)
            by = cy + int((v - 0.5) * blob_ry * 1.7)
            if (bx - cx) ** 2 / blob_rx ** 2 + (by - cy) ** 2 / blob_ry ** 2 <= 1:
                draw.ellipse([bx - 2, by - 2, bx + 2, by + 2],
                             fill=(200, 255, 230, int(200 * a)))
        # big number
        num_y = y0 + 268
        draw_spaced(draw, (centered_x(draw, "1.4", nf, 0, RIGHT_CX) - 40, num_y),
                    "1.4", nf, (*GREEN[:3], alpha), 0)
        draw.text((centered_x(draw, "公斤", uf, 0, RIGHT_CX) + 130, num_y + 96),
                  "公斤", font=uf, fill=(*WHITE[:3], alpha))
        bot = "摸 起 来 像 果 冻 一 样 软"
        draw_spaced(draw, (centered_x(draw, bot, bf, 4, RIGHT_CX), y1 - 66),
                    bot, bf, (*DIM[:3], alpha), 4)
        frames.append(img)
    return frames, dur


# ---------------- Slot 3: 860亿 neuron network ----------------

def slot_3():
    """'860亿个神经元' count-up + neuron network, LEFT. output 10.5-19.0s, dur 8.5."""
    dur = 8.5
    n = int(dur * FPS)
    f_in, f_out = 0.45, 0.3
    frames = []
    lf = get_font(30)
    nf = get_font(150)
    uf = get_font(60)
    bf = get_font(30)
    rng = LCG(860)
    pts = []
    for _ in range(70):
        pts.append((RIGHT_CX, RIGHT_CX, rng.rand(), rng.rand()))
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        x0, y0, x1, y1 = LEFT_X0, 130, LEFT_X1, 640
        tech_card(draw, x0, y0, x1, y1, border=(189, 0, 255, 255))
        alpha = int(255 * a)
        # neuron network (seeded) — faint links + pulsing nodes
        lx, ly, lw, lh = x0 + 40, y0 + 260, x1 - x0 - 80, 150
        nodes = []
        for px, py, u, v in pts:
            nx = lx + u * lw
            ny = ly + v * lh
            pulse = 0.5 + 0.5 * math.sin(t * 4 + px * 6)
            r = 2 + int(pulse * 3)
            nodes.append((nx, ny, r, pulse))
        for idx, (ax, ay, ar, ap) in enumerate(nodes):
            for bx, by, br, bp in nodes[idx + 1:]:
                d2 = (ax - bx) ** 2 + (ay - by) ** 2
                if d2 < 2600:
                    draw.line([ax, ay, bx, by],
                              fill=(189, 0, 255, int(60 * a * ap * bp)), width=1)
        for nx, ny, r, p in nodes:
            draw.ellipse([nx - r, ny - r, nx + r, ny + r],
                         fill=(0, 245, 255, int(200 * a * (0.4 + 0.6 * p))))
        top = "由 神 经 元 组 成"
        draw_spaced(draw, (centered_x(draw, top, lf, 4, LEFT_CX), y0 + 30),
                    top, lf, (*DIM[:3], alpha), 4)
        # count-up 0 -> 860
        ct = (t - 0.5) / 1.1
        cnt = 0 if ct <= 0 else min(860, int(ease_out_cubic(ct) * 860))
        num_y = y0 + 78
        draw_spaced(draw, (centered_x(draw, f"{cnt}", nf, 0, LEFT_CX) - 80, num_y),
                    f"{cnt}", nf, (*PURPLE[:3], alpha), 0)
        draw.text((centered_x(draw, "亿", uf, 0, LEFT_CX) + 120, num_y + 100),
                  "亿", font=uf, fill=(*WHITE[:3], alpha))
        bot = "个 神 经 元"
        draw_spaced(draw, (centered_x(draw, bot, bf, 8, LEFT_CX), y1 - 60),
                    bot, bf, (*DIM[:3], alpha), 8)
        frames.append(img)
    return frames, dur


# ---------------- Slot 4: 2700年 counter ----------------

def slot_4():
    """'2700多年' counter + progress meter, RIGHT. output 19.5-26.5s, dur 7.0."""
    dur = 7.0
    n = int(dur * FPS)
    f_in, f_out = 0.4, 0.3
    frames = []
    lf = get_font(30)
    nf = get_font(150)
    uf = get_font(60)
    bf = get_font(30)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        x0, y0, x1, y1 = RIGHT_X0, 150, RIGHT_X1, 620
        tech_card(draw, x0, y0, x1, y1, border=(0, 245, 255, 255))
        alpha = int(255 * a)
        top = "如 果 每 秒 数 一 个"
        draw_spaced(draw, (centered_x(draw, top, lf, 4, RIGHT_CX), y0 + 30),
                    top, lf, (*DIM[:3], alpha), 4)
        ct = (t - 0.45) / 1.4
        cnt = 0 if ct <= 0 else min(2700, int(ease_out_cubic(ct) * 2700))
        num_y = y0 + 86
        draw_spaced(draw, (centered_x(draw, f"{cnt}", nf, 0, RIGHT_CX) - 80, num_y),
                    f"{cnt}", nf, (*CYAN[:3], alpha), 0)
        draw.text((centered_x(draw, "年", uf, 0, RIGHT_CX) + 120, num_y + 100),
                  "年", font=uf, fill=(*WHITE[:3], alpha))
        # progress meter
        my = y1 - 96
        bar_w = x1 - x0 - 80
        draw.rounded_rectangle([x0 + 40, my, x1 - 40, my + 12], radius=6,
                               fill=(0, 245, 255, int(50 * a)),
                               outline=(0, 245, 255, int(120 * a)), width=1)
        prog = 0.08 + 0.92 * ease_out_cubic(max(0.0, min(1.0, (t - 0.45) / 1.6)))
        draw.rounded_rectangle([x0 + 40, my, x0 + 40 + int(bar_w * prog), my + 12],
                               radius=6, fill=(0, 245, 255, int(200 * a)))
        bot = "数 完 需 要 两 千 七 百 年"
        draw_spaced(draw, (centered_x(draw, bot, bf, 5, RIGHT_CX), y1 - 62),
                    bot, bf, (*DIM[:3], alpha), 5)
        frames.append(img)
    return frames, dur


# ---------------- Slot 5: 20瓦 bulb + energy bar ----------------

def slot_5():
    """'20瓦灯泡' glowing bulb + energy bar, LEFT. output 28.5-38.5s, dur 10.0."""
    dur = 10.0
    n = int(dur * FPS)
    f_in, f_out = 0.4, 0.3
    frames = []
    lf = get_font(30)
    nf = get_font(150)
    uf = get_font(60)
    bf = get_font(30)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        x0, y0, x1, y1 = LEFT_X0, 140, LEFT_X1, 650
        tech_card(draw, x0, y0, x1, y1, border=(0, 245, 255, 255))
        alpha = int(255 * a)
        top = "每 天 消 耗 的 能 量"
        draw_spaced(draw, (centered_x(draw, top, lf, 4, LEFT_CX), y0 + 30),
                    top, lf, (*DIM[:3], alpha), 4)
        # lightbulb icon with glow
        bcx, bcy = LEFT_CX, y0 + 190
        glow_r = 64 + int(14 * math.sin(t * 5))
        draw.ellipse([bcx - glow_r, bcy - glow_r, bcx + glow_r, bcy + glow_r],
                     fill=(255, 220, 90, int(55 * a)))
        r = 52
        draw.ellipse([bcx - r, bcy - r, bcx + r, bcy + r],
                     outline=(255, 220, 90, int(255 * a)), width=6)
        draw.ellipse([bcx - r + 6, bcy - r + 6, bcx + r - 6, bcy + r - 6],
                     fill=(255, 240, 150, int(180 * a)))
        draw.line([bcx - 14, bcy + 8, bcx + 14, bcy + 8],
                  fill=(255, 200, 60, 255), width=5)
        draw.line([bcx - 10, bcy + 24, bcx - 14, bcy + 8],
                  fill=(255, 200, 60, 255), width=4)
        draw.line([bcx + 10, bcy + 24, bcx + 14, bcy + 8],
                  fill=(255, 200, 60, 255), width=4)
        draw.rounded_rectangle([bcx - 18, bcy + 30, bcx + 18, bcy + 50],
                               radius=4, fill=(160, 190, 210, int(220 * a)))
        # rays
        for ang in range(0, 360, 45):
            rad = math.radians(ang)
            if 0 < ang < 180:
                continue
            rx1 = bcx + math.cos(rad) * (r + 16)
            ry1 = bcy + math.sin(rad) * (r + 16)
            rx2 = bcx + math.cos(rad) * (r + 28)
            ry2 = bcy + math.sin(rad) * (r + 28)
            draw.line([rx1, ry1, rx2, ry2], fill=(255, 220, 90, int(180 * a)), width=4)
        # number + energy bar
        num_y = y0 + 310
        draw_spaced(draw, (centered_x(draw, "20", nf, 0, LEFT_CX) - 40, num_y),
                    "20", nf, (255, 220, 90, alpha), 0)
        draw.text((centered_x(draw, "瓦", uf, 0, LEFT_CX) + 90, num_y + 100),
                  "瓦", font=uf, fill=(*WHITE[:3], alpha))
        my = y1 - 104
        bar_w = x1 - x0 - 80
        draw.rounded_rectangle([x0 + 40, my, x1 - 40, my + 12], radius=6,
                               fill=(255, 220, 90, int(45 * a)),
                               outline=(255, 220, 90, int(110 * a)), width=1)
        prog = max(0.0, min(1.0, (t - 0.4) / 1.8))
        draw.rounded_rectangle([x0 + 40, my, x0 + 40 + int(bar_w * prog), my + 12],
                               radius=6, fill=(255, 220, 90, int(200 * a)))
        bot = "只 够 点 亮 一 盏 灯 泡"
        draw_spaced(draw, (centered_x(draw, bot, bf, 5, LEFT_CX), y1 - 62),
                    bot, bf, (*DIM[:3], alpha), 5)
        frames.append(img)
    return frames, dur


# ---------------- Slot 6: System 1 / System 2 comparison ----------------

def slot_6():
    """'系统一/系统二' comparison, RIGHT. output 52.0-66.0s, dur 14.0."""
    dur = 14.0
    n = int(dur * FPS)
    f_in, f_out = 0.4, 0.3
    frames = []
    tf = get_font(56)
    ef = get_font(22)
    lf = get_font(30)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        x0, y0, x1, y1 = RIGHT_X0, 170, RIGHT_X1, 690
        tech_card(draw, x0, y0, x1, y1, fill=CARD_FILL2, border=(189, 0, 255, 255))
        alpha = int(255 * a)
        top = "科 学 家 叫 它"
        draw_spaced(draw, (centered_x(draw, top, lf, 4, RIGHT_CX), y0 + 28),
                    top, lf, (*DIM[:3], alpha), 4)
        # System 1 row (highlighted — narration focus)
        row1_y = y0 + 92
        draw.rounded_rectangle([x0 + 30, row1_y, x1 - 30, row1_y + 120], radius=14,
                               fill=(0, 245, 255, int(46 * a)),
                               outline=(0, 245, 255, int(180 * a)), width=2)
        draw_spaced(draw, (centered_x(draw, "系 统 一", tf, 8, RIGHT_CX), row1_y + 18),
                    "系 统 一", tf, (*CYAN[:3], alpha), 8)
        draw_spaced(draw, (centered_x(draw, "SYSTEM 1", ef, 10, RIGHT_CX), row1_y + 86),
                    "SYSTEM 1", ef, (*DIM[:3], int(220 * a)), 10)
        # System 2 row (delayed)
        s2_t = max(0.0, (t - 0.6) / 0.7)
        row2_y = row1_y + 140
        s2a = int(alpha * min(1, s2_t))
        draw.rounded_rectangle([x0 + 30, row2_y, x1 - 30, row2_y + 120], radius=14,
                               fill=(189, 0, 255, int(40 * s2a)),
                               outline=(189, 0, 255, int(170 * s2a)), width=2)
        draw_spaced(draw, (centered_x(draw, "系 统 二", tf, 8, RIGHT_CX), row2_y + 18),
                    "系 统 二", tf, (*PURPLE[:3], s2a), 8)
        draw_spaced(draw, (centered_x(draw, "SYSTEM 2", ef, 10, RIGHT_CX), row2_y + 86),
                    "SYSTEM 2", ef, (*DIM[:3], int(200 * s2a)), 10)
        # labels
        lab1 = "后 台 · 直 觉"
        draw_spaced(draw, (centered_x(draw, lab1, lf, 4, RIGHT_CX), row2_y + 138),
                    lab1, lf, (*CYAN[:3], int(230 * a)), 4)
        lab2 = "前 台 · 思 考"
        draw_spaced(draw, (centered_x(draw, lab2, lf, 4, RIGHT_CX), row2_y + 186),
                    lab2, lf, (*PURPLE[:3], int(230 * a)), 4)
        frames.append(img)
    return frames, dur


# ---------------- Slot 7: closing universe ----------------

def slot_7():
    """'随身携带的宇宙' closing, LEFT. output 70.0-78.0s, dur 8.0."""
    dur = 8.0
    n = int(dur * FPS)
    f_in, f_out = 0.5, 0.45
    frames = []
    tf = get_font(58)
    sf = get_font(30)
    ef = get_font(20)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        x0, y0, x1, y1 = LEFT_X0, 150, LEFT_X1, 640
        tech_card(draw, x0, y0, x1, y1, border=(0, 245, 255, 255))
        alpha = int(255 * a)
        # brain glyph as orbit system
        bcy, bcx = y0 + 185, LEFT_CX
        draw.ellipse([bcx - 70, bcy - 70, bcx + 70, bcy + 70],
                     fill=(189, 0, 255, int(120 * a)),
                     outline=(0, 245, 255, int(220 * a)), width=5)
        # orbit rings
        for rr, rot in ((104, 0.6), (130, 1.9)):
            for k in range(0, 360, 12):
                ang = math.radians(k + rot * 180 / math.pi)
                ex = bcx + math.cos(ang) * rr
                ey = bcy + math.sin(ang) * rr * 0.32
                draw.ellipse([ex - 2, ey - 2, ex + 2, ey + 2],
                             fill=(0, 245, 255, int(150 * a)))
        # orbiting satellite
        oang = math.radians((t * 160) % 360)
        sx = bcx + math.cos(oang) * 104
        sy = bcy + math.sin(oang) * 104 * 0.32
        draw.ellipse([sx - 5, sy - 5, sx + 5, sy + 5], fill=(255, 220, 90, int(240 * a)))
        # brain squiggle inside circle
        for ang in range(0, 360, 6):
            rad = math.radians(ang)
            ix = bcx + math.cos(rad) * 40
            iy = bcy + math.sin(rad) * 40
            if -0.4 < math.sin(rad * 2) < 0.4:
                continue
            draw.ellipse([ix - 2, iy - 2, ix + 2, iy + 2],
                         fill=(200, 245, 255, int(210 * a)))
        title = "随身携带的宇宙"
        ty = y0 + 330
        draw_spaced(draw, (centered_x(draw, title, tf, 4, LEFT_CX), ty),
                    title, tf, (*WHITE[:3], alpha), 4)
        sub = "大 脑 就 是 你 的 宇 宙"
        draw_spaced(draw, (centered_x(draw, sub, sf, 4, LEFT_CX), ty + 100),
                    sub, sf, (*DIM[:3], int(230 * a)), 4)
        en = "YOUR BRAIN, YOUR UNIVERSE"
        draw_spaced(draw, (centered_x(draw, en, ef, 5, LEFT_CX), y1 - 30),
                    en, ef, (*DIM[:3], int(200 * a)), 5)
        frames.append(img)
    return frames, dur


def main():
    base = Path(__file__).resolve().parent / "animations_brain_v2"
    slots = [
        ("slot_1", slot_1),
        ("slot_2", slot_2),
        ("slot_3", slot_3),
        ("slot_4", slot_4),
        ("slot_5", slot_5),
        ("slot_6", slot_6),
        ("slot_7", slot_7),
    ]
    for name, fn in slots:
        print(f"Generating {name}...")
        frames, dur = fn()
        render(frames, base / name / "render.mov", dur)
    print("\nAll animations generated!")


if __name__ == "__main__":
    main()
