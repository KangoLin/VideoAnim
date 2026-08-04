import re
from pathlib import Path

base = Path(r"E:\VideoAnim\edit\baby_brain_v2")
srt = base / "master.srt"
ass = base / "master.ass"

lines = srt.read_text(encoding="utf-8").splitlines()
cues = []
i = 0
while i < len(lines):
    if lines[i].strip().isdigit():
        if i + 1 < len(lines) and "-->" in lines[i + 1]:
            tline = lines[i + 1]
            m = re.match(r"\s*(\d\d:\d\d:\d\d,\d\d\d)\s*-->\s*(\d\d:\d\d:\d\d,\d\d\d)", tline)
            text_lines = []
            j = i + 2
            while j < len(lines) and lines[j].strip() != "":
                text_lines.append(lines[j].strip())
                j += 1
            if m:
                cues.append((m.group(1), m.group(2), "".join(text_lines)))
            i = j
        else:
            i += 1
    else:
        i += 1


def to_ass_time(t):
    h, m, rest = t.split(":")
    s, ms = rest.split(",")
    cs = int(round(int(ms) / 10))  # ms -> centiseconds (ASS uses SS.cc)
    return f"{h}:{m}:{s}.{cs:02d}"


header = (
    "[Script Info]\n"
    "ScriptType: v4.00+\n"
    "PlayResX: 1920\n"
    "PlayResY: 1080\n"
    "ScaledBorderAndShadow: yes\n"
    "\n"
    "[V4+ Styles]\n"
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
    "Style: Default,Microsoft YaHei,54,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,4,0,2,40,40,80,1\n"
    "\n"
    "[Events]\n"
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
)
events = []
for idx, (st, et, text) in enumerate(cues, start=1):
    events.append(f"Dialogue: 0,{to_ass_time(st)},{to_ass_time(et)},Default,,0,0,0,,{text}")

ass.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
print(f"wrote {ass.name}: {len(cues)} cues")
