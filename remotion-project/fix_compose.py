"""
Fix video composition: use colorkey instead of blend=screen
Black background → transparent, then overlay on video
"""
import subprocess
import os

os.chdir(r"E:\VideoAnim\remotion-project\public")

# Step 1: Scale original video to 1920x1080
print("Step 1: Scaling original video...")
subprocess.run([
    "ffmpeg", "-y",
    "-i", "baby2_video_original.mp4",
    "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080",
    "-c:v", "libx264", "-crf", "18", "-preset", "medium",
    "-c:a", "aac", "-b:a", "128k",
    "scaled_base.mp4"
], check=True)

# Step 2: Compose with colorkey (black → transparent)
print("Step 2: Compositing with colorkey...")
subprocess.run([
    "ffmpeg", "-y",
    "-i", "scaled_base.mp4",
    "-i", "hf_visual_layer.mp4",
    "-filter_complex",
    "[1:v]colorkey=0x000000:0.08:0.05[fg];[0:v][fg]overlay=0:0",
    "-map", "0:a",
    "-c:v", "libx264", "-crf", "18", "-preset", "medium",
    "-c:a", "aac", "-b:a", "128k",
    "blended_v2.mp4"
], check=True)

# Step 3: Verify duration
result = subprocess.run([
    "ffprobe", "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    "blended_v2.mp4"
], capture_output=True, text=True)
print(f"Output duration: {result.stdout.strip()}s")

# Cleanup
for f in ["scaled_base.mp4"]:
    if os.path.exists(f):
        os.remove(f)
        print(f"Cleaned up: {f}")

print("Done! Output: blended_v2.mp4")
