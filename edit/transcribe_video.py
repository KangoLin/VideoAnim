"""Transcribe video using faster-whisper and output in video-use compatible format."""
import json
import sys
from pathlib import Path
from faster_whisper import WhisperModel

def transcribe(video_path: str, output_path: str, language: str = "zh"):
    model = WhisperModel("small", device="auto", compute_type="int8")
    
    segments, info = model.transcribe(
        video_path,
        language=language,
        beam_size=5,
        word_timestamps=True,
        vad_filter=True,
    )
    
    words = []
    segment_list = []
    
    for seg in segments:
        segment_data = {
            "text": seg.text.strip(),
            "start": seg.start,
            "end": seg.end,
        }
        segment_list.append(segment_data)
        
        if seg.words:
            for word in seg.words:
                word_data = {
                    "text": word.word.strip(),
                    "start": word.start,
                    "end": word.end,
                    "type": "word",
                }
                words.append(word_data)
    
    result = {
        "language": language,
        "duration": info.duration,
        "segments": segment_list,
        "words": words,
    }
    
    output = Path(output_path)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(result, indent=2, ensure_ascii=False))
    
    print(f"Transcription complete: {len(words)} words, {len(segment_list)} segments")
    print(f"Saved to: {output_path}")
    
    for seg in segment_list[:5]:
        print(f"  [{seg['start']:.2f}-{seg['end']:.2f}] {seg['text']}")

if __name__ == "__main__":
    video = sys.argv[1] if len(sys.argv) > 1 else "E:/VideoAnim/kling_20260730_作品_固定镜头位置_表情自_2686_0.mp4"
    output = sys.argv[2] if len(sys.argv) > 2 else "E:/VideoAnim/edit/transcripts/kling_20260730_作品_固定镜头位置_表情自_2686_0.json"
    transcribe(video, output)
