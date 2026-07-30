import json
from faster_whisper import WhisperModel

# Use small model for better Chinese support
model = WhisperModel("small", device="auto", compute_type="int8")

segments, info = model.transcribe("E:/VideoAnim/my-video/assets/audio_input.wav", language="zh", beam_size=5)

subtitles = []
for segment in segments:
    subtitles.append({
        "start": round(segment.start, 2),
        "end": round(segment.end, 2),
        "text": segment.text.strip()
    })

with open("E:/VideoAnim/my-video/assets/subtitles.json", "w", encoding="utf-8") as f:
    json.dump(subtitles, f, ensure_ascii=False, indent=2)

print(f"Transcription complete. {len(subtitles)} segments saved.")
