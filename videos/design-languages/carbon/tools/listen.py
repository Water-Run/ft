"""在 PyAV 版本不兼容时，将现有仅旁白轨解码为单声道数组交给本机 Whisper small。"""
import json
import os
import subprocess
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

project = Path(__file__).resolve().parents[1]
assets = project.parents[2] / 'assets'
ff = os.getenv('FFMPEG') or assets/'ffmpeg/bin'/('ffmpeg.exe' if os.name == 'nt' else 'ffmpeg')
out = project/'out/zh'
audio = subprocess.check_output([ff, '-loglevel','error','-i', out/'audio_voice.wav',
                                 '-f','f32le','-ar','16000','-ac','1','pipe:1'])
model = WhisperModel(str(assets/'whisper/fw-small'), device='cpu', compute_type='int8', cpu_threads=6)
prompt = json.loads((project/'project.json').read_text(encoding='utf-8'))['asr_prompts']['zh']
segments,_ = model.transcribe(np.frombuffer(audio, dtype='<f4').copy(),language='zh',
                              vad_filter=True, condition_on_previous_text=False, initial_prompt=prompt)
with (out/'asr-pcm.txt').open('w',encoding='utf-8') as f:
    for item in segments:
        print(f'{item.start:.2f} {item.end:.2f} {item.text.strip()}',file=f,flush=True)
