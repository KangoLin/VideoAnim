"""Convert SRT file from Traditional to Simplified Chinese."""
import sys
from pathlib import Path
from opencc import OpenCC

def convert_srt(input_path: str, output_path: str):
    cc = OpenCC('t2s')  # Traditional to Simplified
    
    input_file = Path(input_path)
    output_file = Path(output_path)
    
    lines = input_file.read_text(encoding='utf-8').split('\n')
    converted_lines = []
    
    for line in lines:
        # Only convert lines that contain text (not timestamps or empty lines)
        if line.strip() and '-->' not in line and not line.strip().isdigit():
            converted = cc.convert(line)
            converted_lines.append(converted)
        else:
            converted_lines.append(line)
    
    output_file.write_text('\n'.join(converted_lines), encoding='utf-8')
    print(f"Converted: {input_path} -> {output_path}")

if __name__ == "__main__":
    input = sys.argv[1] if len(sys.argv) > 1 else "E:/VideoAnim/edit/master.srt"
    output = sys.argv[2] if len(sys.argv) > 2 else input
    convert_srt(input, output)
