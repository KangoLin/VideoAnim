"""Generate 4 minimalist animation overlays for the video.

All animations are rendered at 1072x1920 (source resolution) with transparent backgrounds.
Output: WebM files with alpha channel for compositing.
"""
import math
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# Video dimensions (matching source)
WIDTH = 1072
HEIGHT = 1920
FPS = 30

# Color palette - minimalist warm
COLOR_TEXT = (245, 241, 234, 255)      # warm off-white
COLOR_ACCENT = (180, 160, 140, 255)    # warm beige accent
COLOR_DIM = (160, 155, 145, 200)       # muted text
COLOR_LINE = (200, 190, 175, 255)      # separator line

# Fonts - try system fonts, fallback to default
def get_font(size: int) -> ImageFont.FreeTypeFont:
    candidates = [
        r"C:\Windows\Fonts\msyh.ttc",      # Microsoft YaHei
        r"C:\Windows\Fonts\msyhbd.ttc",    # Microsoft YaHei Bold
        r"C:\Windows\Fonts\simhei.ttf",    # SimHei
        r"C:\Windows\Fonts\simsun.ttc",    # SimSun
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()

def ease_out_cubic(t: float) -> float:
    """Smooth ease-out for natural motion."""
    return 1.0 - (1.0 - t) ** 3

def ease_in_out_cubic(t: float) -> float:
    if t < 0.5:
        return 4.0 * t ** 3
    return 1.0 - (-2.0 * t + 2.0) ** 3 / 2.0

def draw_centered_text(draw, text, y, font, fill, tracking=8):
    """Draw centered text with letter spacing."""
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    x = (WIDTH - text_width) // 2
    # Draw with manual letter spacing for precise control
    if tracking > 0 and len(text) > 1:
        total_w = sum(draw.textbbox((0, 0), c, font=font)[2] for c in text)
        total_w += tracking * (len(text) - 1)
        x = (WIDTH - total_w) // 2
        for i, char in enumerate(text):
            char_w = draw.textbbox((0, 0), char, font=font)[2]
            draw.text((x, y), char, font=font, fill=fill)
            x += char_w + tracking
    else:
        draw.text((x, y), text, font=font, fill=fill)

def render_animation(frames: list, output_path: Path, duration: float):
    """Render a list of PIL frames to video using ffmpeg."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    # Save frames as temporary PNG files
    tmp_dir = output_path.parent / "_tmp_frames"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    
    for i, frame in enumerate(frames):
        frame.save(tmp_dir / f"frame_{i:04d}.png")
    
    # Encode with ffmpeg - use PNG codec in MOV container for alpha preservation
    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", str(tmp_dir / "frame_%04d.png"),
        "-c:v", "png",
        "-pix_fmt", "rgba",
        "-r", str(FPS),
        str(output_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    
    # Cleanup
    for f in tmp_dir.glob("*.png"):
        f.unlink()
    tmp_dir.rmdir()
    
    print(f"  Rendered: {output_path.name} ({len(frames)} frames, {duration:.1f}s)")


def make_slot_1() -> list:
    """Opening title: '极简主义' - fade in with subtle scale. Duration: 2.8s"""
    duration = 2.8
    total_frames = int(duration * FPS)
    frames = []
    
    title_font = get_font(120)
    subtitle_font = get_font(36)
    line_font = get_font(24)
    
    for i in range(total_frames):
        t = i / total_frames
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Fade in with slight overshoot
        alpha = ease_out_cubic(min(1.0, t * 1.5))
        
        # Subtle scale animation (1.0 -> 1.04 -> 1.0)
        if t < 0.3:
            scale = 1.0 + (t / 0.3) * 0.04
        else:
            scale = 1.04 - ((t - 0.3) / 0.7) * 0.04
        scale = max(1.0, scale)
        
        # Draw vertical line accent (left side)
        line_x = WIDTH // 2
        line_height = int(80 * alpha)
        if line_height > 2:
            draw.line(
                [(line_x, HEIGHT // 2 - 200), (line_x, HEIGHT // 2 - 200 + line_height)],
                fill=COLOR_LINE, width=2
            )
        
        # Title text with fade and scale
        title_alpha = int(255 * alpha)
        title_color = (*COLOR_TEXT[:3], title_alpha)
        
        # Draw main title
        title_text = "极简主义"
        title_y = HEIGHT // 2 - 280
        draw_centered_text(draw, title_text, title_y, title_font, title_color, tracking=12)
        
        # Subtitle line
        sub_alpha = int(255 * max(0, (t - 0.3) * 2))
        if sub_alpha > 0:
            sub_color = (*COLOR_DIM[:3], sub_alpha)
            sub_text = "MINIMALISM"
            sub_y = title_y + 160
            draw_centered_text(draw, sub_text, sub_y, subtitle_font, sub_color, tracking=16)
        
        # Thin separator
        sep_alpha = int(255 * max(0, (t - 0.5) * 2))
        if sep_alpha > 0:
            sep_color = (*COLOR_LINE[:3], min(255, sep_alpha))
            sep_y = sub_y + 60
            draw.line(
                [(WIDTH // 2 - 60, sep_y), (WIDTH // 2 + 60, sep_y)],
                fill=sep_color, width=1
            )
        
        frames.append(img)
    
    return frames


def make_slot_2() -> list:
    """Key phrase: '少即是多' - typewriter reveal. Duration: 3.5s"""
    duration = 3.5
    total_frames = int(duration * FPS)
    frames = []
    
    main_font = get_font(88)
    en_font = get_font(32)
    num_chars = 4
    reveal_duration = 2.0  # seconds to reveal all chars
    
    for i in range(total_frames):
        t = i / total_frames
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        bg_alpha = 0
        
        # Calculate which characters are revealed
        chars_revealed = min(num_chars, int(t / reveal_duration * num_chars + 0.5))
        
        # After reveal, fade out in last 0.5s
        fade_out = 1.0
        if t > 0.86:  # last 0.5s of 3.5s
            fade_out = max(0, 1.0 - (t - 0.86) / 0.14)
        
        main_alpha = int(255 * fade_out)
        main_color = (*COLOR_TEXT[:3], main_alpha)
        
        text = "少即是多"
        y = HEIGHT // 2 - 100
        
        # Typewriter: reveal chars one by one with slight bounce
        for ci, char in enumerate(text):
            char_start = (ci / num_chars) * reveal_duration
            char_progress = max(0, min(1.0, (t - char_start) / 0.15))
            if ci < chars_revealed or char_progress > 0:
                # Bounce scale for each char
                char_scale = 0.8 + 0.2 * ease_out_cubic(char_progress) if char_progress > 0 else 0
                char_alpha = int(255 * char_progress * fade_out)
                if char_alpha > 0:
                    # Calculate position
                    bbox = draw.textbbox((0, 0), char, font=main_font)
                    char_w = bbox[2] - bbox[0]
                    # Center all text
                    total_w = sum(
                        draw.textbbox((0, 0), c, font=main_font)[2]
                        for c in text[:ci]
                    ) + sum(
                        draw.textbbox((0, 0), c, font=main_font)[2]
                        for c in text[ci+1:]
                    ) + draw.textbbox((0, 0), char, font=main_font)[2]
                    x_start = (WIDTH - total_w) // 2
                    
                    # Draw char with scale offset
                    scale_offset = int((1 - char_scale) * 20)
                    cx = x_start + sum(
                        draw.textbbox((0, 0), c, font=main_font)[2]
                        for c in text[:ci]
                    )
                    cy = y + scale_offset
                    
                    # Simple scale by adjusting font size approach - just offset for now
                    draw.text((cx, cy), char, font=main_font, fill=(*COLOR_TEXT[:3], char_alpha))
        
        # English sub-text after 少即是多 appears
        en_alpha = int(255 * fade_out * max(0, (t - 1.2) / 0.5))
        if en_alpha > 0:
            en_color = (*COLOR_DIM[:3], en_alpha)
            en_text = "LESS IS MORE"
            en_y = y + 130
            draw_centered_text(draw, en_text, en_y, en_font, en_color, tracking=20)
        
        # Accent dot animation
        dot_alpha = int(255 * fade_out * max(0, (t - 0.5) / 0.3))
        if dot_alpha > 0:
            dot_color = (*COLOR_ACCENT[:3], dot_alpha)
            dot_y = y - 40 + int(10 * math.sin(t * 6))
            draw.ellipse(
                [WIDTH // 2 - 5, dot_y - 5, WIDTH // 2 + 5, dot_y + 5],
                fill=dot_color
            )
        
        frames.append(img)
    
    return frames


def make_slot_3() -> list:
    """Philosophy text: '剥离繁复 回归本质' - sequential slide in. Duration: 4.5s"""
    duration = 4.5
    total_frames = int(duration * FPS)
    frames = []
    
    main_font = get_font(72)
    sub_font = get_font(30)
    
    phrases = ["剥离繁复", "回归本质"]
    phrase_times = [0.0, 1.8]  # when each phrase starts
    
    for i in range(total_frames):
        t = i / total_frames
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        fade_out = 1.0
        if t > 0.89:  # last 0.5s of 4.5s
            fade_out = max(0, 1.0 - (t - 0.89) / 0.11)
        
        # Draw each phrase with slide-in
        for pi, phrase in enumerate(phrases):
            p_start = phrase_times[pi]
            if t < p_start:
                continue
            
            p_progress = min(1.0, (t - p_start) / 0.8)
            eased = ease_out_cubic(p_progress)
            
            alpha = int(255 * eased * fade_out)
            if alpha <= 0:
                continue
            
            color = (*COLOR_TEXT[:3], alpha)
            
            # Slide in from respective direction
            slide_offset = int((1 - eased) * 80)
            if pi == 0:  # From left
                x_offset = -slide_offset
            else:  # From right
                x_offset = slide_offset
            
            y = HEIGHT // 2 - 50 + pi * 110
            bbox = draw.textbbox((0, 0), phrase, font=main_font)
            text_w = bbox[2] - bbox[0]
            x = (WIDTH - text_w) // 2 + x_offset
            
            # Draw with letter spacing
            tracking = 10
            total_w = sum(draw.textbbox((0, 0), c, font=main_font)[2] for c in phrase)
            total_w += tracking * (len(phrase) - 1)
            x = (WIDTH - total_w) // 2 + x_offset
            
            for ci, char in enumerate(phrase):
                char_w = draw.textbbox((0, 0), char, font=main_font)[2]
                draw.text((x, y), char, font=main_font, fill=color)
                x += char_w + tracking
        
        # Decorative element - thin line that grows
        line_progress = ease_out_cubic(max(0, min(1.0, (t - 0.5) / 0.6)))
        line_alpha = int(200 * line_progress * fade_out)
        if line_alpha > 0:
            line_color = (*COLOR_LINE[:3], line_alpha)
            mid_y = HEIGHT // 2 + 50
            half_w = int(100 * line_progress)
            draw.line(
                [(WIDTH // 2 - half_w, mid_y), (WIDTH // 2 + half_w, mid_y)],
                fill=line_color, width=1
            )
        
        # Bottom label "DESIGN PHILOSOPHY"
        label_alpha = int(180 * fade_out * max(0, (t - 1.0) / 0.5))
        if label_alpha > 0:
            label_color = (*COLOR_DIM[:3], label_alpha)
            draw_centered_text(draw, "DESIGN PHILOSOPHY", HEIGHT // 2 + 100, sub_font, label_color, tracking=18)
        
        frames.append(img)
    
    return frames


def make_slot_4() -> list:
    """Closing card: '克制即力量' - elegant fade. Duration: 3.0s"""
    duration = 3.0
    total_frames = int(duration * FPS)
    frames = []
    
    main_font = get_font(96)
    en_font = get_font(28)
    accent_font = get_font(34)
    
    for i in range(total_frames):
        t = i / total_frames
        img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Staggered fade-in
        title_alpha = int(255 * ease_out_cubic(min(1.0, t / 0.6)))
        sub_alpha = int(255 * ease_out_cubic(max(0, min(1.0, (t - 0.4) / 0.5))))
        accent_alpha = int(255 * ease_out_cubic(max(0, min(1.0, (t - 0.8) / 0.5))))
        
        # Main text "克制即力量"
        if title_alpha > 0:
            title_color = (*COLOR_TEXT[:3], title_alpha)
            draw_centered_text(draw, "克制即力量", HEIGHT // 2 - 180, main_font, title_color, tracking=14)
        
        # English "RESTRAINT IS POWER"
        if sub_alpha > 0:
            sub_color = (*COLOR_DIM[:3], sub_alpha)
            draw_centered_text(draw, "RESTRAINT IS POWER", HEIGHT // 2 - 40, en_font, sub_color, tracking=22)
        
        # Divider line
        line_alpha = int(200 * ease_out_cubic(max(0, min(1.0, (t - 0.3) / 0.5))))
        if line_alpha > 0:
            line_color = (*COLOR_LINE[:3], line_alpha)
            line_y = HEIGHT // 2 + 40
            draw.line(
                [(WIDTH // 2 - 80, line_y), (WIDTH // 2 + 80, line_y)],
                fill=line_color, width=1
            )
        
        # Accent "少即是多" callback
        if accent_alpha > 0:
            accent_color = (*COLOR_ACCENT[:3], accent_alpha)
            draw_centered_text(draw, "少即是多 · 感谢观看", HEIGHT // 2 + 80, accent_font, accent_color, tracking=10)
        
        # Decorative corner marks
        corner_alpha = int(150 * ease_out_cubic(max(0, min(1.0, (t - 1.2) / 0.8))))
        if corner_alpha > 0:
            corner_color = (*COLOR_LINE[:3], corner_alpha)
            # Top-left corner
            draw.line([(80, 80), (80, 130), (130, 130)], fill=corner_color, width=2)
            # Bottom-right corner
            bx, by = WIDTH - 80, HEIGHT - 80
            draw.line([(bx, by), (bx, by - 50), (bx - 50, by - 50)], fill=corner_color, width=2)
        
        frames.append(img)
    
    return frames


def main():
    slots = [
        ("slot_1", make_slot_1, 2.8),
        ("slot_2", make_slot_2, 3.5),
        ("slot_3", make_slot_3, 4.5),
        ("slot_4", make_slot_4, 3.0),
    ]
    
    base_dir = Path(r"E:\VideoAnim\edit\animations")
    
    for slot_name, gen_func, duration in slots:
        print(f"Generating {slot_name}...")
        frames = gen_func()
        output_path = base_dir / slot_name / "render.mov"
        render_animation(frames, output_path, duration)
        print(f"  ✓ {slot_name} done")
    
    print("\nAll animations generated!")


if __name__ == "__main__":
    main()
