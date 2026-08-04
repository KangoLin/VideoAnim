import whisper

model = whisper.load_model('base')
result = model.transcribe('public/baby2_audio.wav', language='zh')
for seg in result['segments']:
    start_f = int(seg['start'] * 30)
    end_f = int(seg['end'] * 30)
    text = seg['text'].strip()
    print(f'[{start_f}-{end_f}] {text}')
