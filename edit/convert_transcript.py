"""Convert transcript JSON from Traditional to Simplified Chinese."""
import json
from pathlib import Path
from opencc import OpenCC

cc = OpenCC('t2s')

files = [
    r"E:\VideoAnim\edit\transcripts\C0001.json",
    r"E:\VideoAnim\edit\transcripts\kling_20260730_作品_固定镜头位置_表情自_2686_0.json",
]

for f in files:
    path = Path(f)
    if not path.exists():
        continue
    
    data = json.loads(path.read_text(encoding='utf-8'))
    
    # Convert segments
    for seg in data.get("segments", []):
        if "text" in seg:
            seg["text"] = cc.convert(seg["text"])
    
    # Convert words
    for word in data.get("words", []):
        if "text" in word:
            word["text"] = cc.convert(word["text"])
    
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding='utf-8')
    print(f"Converted: {path.name}")
