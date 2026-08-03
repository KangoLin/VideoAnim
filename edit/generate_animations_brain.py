"""Generate 5 warm-minimalist animation overlays for the brain science video.

Reuses the proven PIL + PNG-sequence + ffmpeg (MOV/png, rgba) pipeline from the
repo's edit/generate_animations.py, adapted to 1920x1080@24 to match the render
pipeline output. Style: warm off-white + coral accent, semi-transparent rounded
cards placed in the top / upper-center area so the baby subject and bottom
subtitles stay clear.
"""
import math
import os
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

WIDTH = 1920
HEIGHT = 1080
FPS = 24

COLOR_CARD = (44, 38, 34, 150)
COLOR_TEXT = (255, 246, 240, 255)
COLOR_ACCENT = (255, 150, 110, 255)
COLOR_SUB = (225, 210, 200, 235)
COLOR_DIM = (235, 222, 213, 200)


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


def ease_in_out_cubic(t: float) -> float:
    if t < 0.5:
        return 4.0 * t ** 3
    return 1.0 - (-2.0 * t + 2.0) ** 3 / 2.0


def text_w(draw, text, font):
    bbox = draw.textbbox((0, 0), text, font=font)
    return bbox[2] - bbox[0]


def centered_x(draw, text, font, tracking=0):
    if tracking > 0 and len(text) > 1:
        total = sum(text_w(draw, c, font) for c in text) + tracking * (len(text) - 1)
    else:
        total = text_w(draw, text, font)
    return (WIDTH - total) // 2


def draw_spaced(draw, xy, text, font, fill, tracking=0):
    x, y = xy
    if tracking > 0 and len(text) > 1:
        for c in text:
            cw = text_w(draw, c, font)
            draw.text((x, y), c, font=font, fill=fill)
            x += cw + tracking
    else:
        draw.text((x, y), text, font=font, fill=fill)


def rounded_card(draw, cx, y, w, h, radius=28, fill=COLOR_CARD):
    x0 = cx - w // 2
    y0 = y
    draw.rounded_rectangle(
        [x0, y0, x0 + w, y0 + h], radius=radius, fill=fill
    )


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


def fade_curve(t, fade_in=0.45, fade_out=None):
    """alpha multiplier: 0 -> 1 during fade_in, hold, 1 -> 0 at end."""
    if fade_out is not None and t > (1.0 - fade_out):
        return max(0.0, (1.0 - t) / fade_out)
    return min(1.0, t / fade_in)


def slot_1():
    """Opening title '大脑冷知识' top card. 0.3-3.2s output, 2.9s."""
    dur = 2.9
    n = int(dur * FPS)
    f_in, f_out = 0.45, 0.4
    frames = []
    main_font = get_font(66)
    en_font = get_font(24)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        up = int((1 - ease_out_cubic(min(1, t / f_in))) * 24)
        card_w, card_h = 720, 150
        cy, yy = WIDTH // 2, 70 + up
        rounded_card(draw, cy, yy, card_w, card_h)
        alpha = int(255 * a)
        title = "大脑冷知识"
        tf = get_font(66)
        draw_spaced(draw, (centered_x(draw, title, tf, 6), yy + 28), title, tf,
                    (*COLOR_TEXT[:3], alpha), 6)
        sub = "BRAIN  FACTS"
        draw_spaced(draw, (centered_x(draw, sub, en_font, 10), yy + card_h - 46), sub,
                    en_font, (*COLOR_SUB[:3], int(230 * a)), 10)
        frames.append(img)
    return frames, dur


def slot_2():
    """'860亿 个神经元' count-up card. 14.6-20.0s output, 5.4s."""
    dur = 5.4
    n = int(dur * FPS)
    f_in, f_out = 0.45, 0.35
    frames = []
    small_font = get_font(30)
    num_font = get_font(120)
    unit_font = get_font(66)
    label_font = get_font(30)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        card_w, card_h = 780, 300
        cy, yy = WIDTH // 2, 250
        rounded_card(draw, cy, yy, card_w, card_h)
        alpha = int(255 * a)
        top = "大脑里大约有"
        draw_spaced(draw, (centered_x(draw, top, small_font, 4), yy + 26),
                    top, small_font, (*COLOR_SUB[:3], alpha), 4)
        # count-up 0 -> 860 over ~0.9s starting after card fade-in
        ct = (t - 0.5) / 0.9
        cnt = 0 if ct <= 0 else min(860, int(ease_out_cubic(ct) * 860))
        num_y = yy + 74
        draw_spaced(draw, (centered_x(draw, f"{cnt}", num_font, 0) - 70, num_y),
                    f"{cnt}", num_font, (*COLOR_ACCENT[:3], alpha), 0)
        draw.text((centered_x(draw, "亿", unit_font) + 160, num_y + 46),
                  "亿", font=unit_font, fill=(*COLOR_TEXT[:3], alpha))
        bot = "个神经元"
        draw_spaced(draw, (centered_x(draw, bot, label_font, 6), yy + card_h - 52),
                    bot, label_font, (*COLOR_DIM[:3], alpha), 6)
        frames.append(img)
    return frames, dur


def slot_3():
    """'每天只耗 20瓦' card. 31.0-36.6s output, 5.6s."""
    dur = 5.6
    n = int(dur * FPS)
    f_in, f_out = 0.4, 0.35
    frames = []
    small_font = get_font(30)
    num_font = get_font(120)
    unit_font = get_font(66)
    label_font = get_font(30)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        card_w, card_h = 820, 300
        cy, yy = WIDTH // 2, 250
        rounded_card(draw, cy, yy, card_w, card_h)
        alpha = int(255 * a)
        top = "大脑每天消耗的能量"
        draw_spaced(draw, (centered_x(draw, top, small_font, 4), yy + 26),
                    top, small_font, (*COLOR_SUB[:3], alpha), 4)
        num_y = yy + 74
        num = "20"
        draw_spaced(draw, (centered_x(draw, num, num_font, 0) - 60, num_y),
                    num, num_font, (*COLOR_ACCENT[:3], alpha), 0)
        draw.text((centered_x(draw, "瓦", unit_font) + 130, num_y + 46),
                  "瓦", font=unit_font, fill=(*COLOR_TEXT[:3], alpha))
        bot = "只够点亮一盏灯泡"
        draw_spaced(draw, (centered_x(draw, bot, label_font, 6), yy + card_h - 52),
                    bot, label_font, (*COLOR_DIM[:3], alpha), 6)
        frames.append(img)
    return frames, dur


def slot_4():
    """'系统一' keyword card. 56.2-60.0s output, 3.8s."""
    dur = 3.8
    n = int(dur * FPS)
    f_in, f_out = 0.4, 0.35
    frames = []
    main_font = get_font(64)
    en_font = get_font(24)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        card_w, card_h = 560, 150
        cy, yy = WIDTH // 2, 70
        rounded_card(draw, cy, yy, card_w, card_h)
        alpha = int(255 * a)
        title = "系统一"
        draw_spaced(draw, (centered_x(draw, title, main_font, 8), yy + 20),
                    title, main_font, (*COLOR_TEXT[:3], alpha), 8)
        sub = "SYSTEM 1"
        draw_spaced(draw, (centered_x(draw, sub, en_font, 10), yy + card_h - 46),
                    sub, en_font, (*COLOR_SUB[:3], int(230 * a)), 10)
        frames.append(img)
    return frames, dur


def slot_5():
    """Closing card '你是大脑的主人'. 72.0-78.0s output, 6.0s."""
    dur = 6.0
    n = int(dur * FPS)
    f_in, f_out = 0.45, 0.45
    frames = []
    main_font = get_font(68)
    en_font = get_font(24)
    for i in range(n):
        t = i / n
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        a = fade_curve(t, f_in, f_out)
        if a <= 0:
            frames.append(img)
            continue
        up = int((1 - ease_out_cubic(min(1, t / f_in))) * 22)
        card_w, card_h = 780, 160
        cy, yy = WIDTH // 2, 200 + up
        rounded_card(draw, cy, yy, card_w, card_h)
        alpha = int(255 * a)
        title = "你是大脑的主人"
        draw_spaced(draw, (centered_x(draw, title, main_font, 6), yy + 32),
                    title, main_font, (*COLOR_TEXT[:3], alpha), 6)
        sub = "YOUR BRAIN, YOUR UNIVERSE"
        draw_spaced(draw, (centered_x(draw, sub, en_font, 9), yy + card_h - 48),
                    sub, en_font, (*COLOR_SUB[:3], int(230 * a)), 9)
        frames.append(img)
    return frames, dur


def main():
    base = Path(r"E:\VideoAnim\edit\animations_brain")
    slots = [
        ("slot_1", slot_1),
        ("slot_2", slot_2),
        ("slot_3", slot_3),
        ("slot_4", slot_4),
        ("slot_5", slot_5),
    ]
    for name, fn in slots:
        print(f"Generating {name}...")
        frames, dur = fn()
        render(frames, base / name / "render.mov", dur)
    print("\nAll animations generated!")


if __name__ == "__main__":
    main()
