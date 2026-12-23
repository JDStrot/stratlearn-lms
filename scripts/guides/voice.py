"""Reads voice.mjs lines from stdin and writes <out>/<key>.wav with the Kokoro voice (open source, runs on this machine).

node scripts/guides/voice.mjs | python scripts/guides/voice.py <kokoro.onnx> <voices.bin> <out>  [shard/of]
"""
import json, os, sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

model, voices, out = sys.argv[1:4]
shard, of = (int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else "0/1").split("/"))
VOICE = {"en": ("af_heart", "en-us", 1.0), "es": ("ef_dora", "es", 0.95)}
os.makedirs(out, exist_ok=True)
tts = Kokoro(model, voices)
for i, line in enumerate(sys.stdin):
    clip = json.loads(line)
    path = f"{out}/{clip['key']}.wav"
    if i % of != shard or os.path.exists(path):
        continue
    voice, lang, speed = VOICE[clip["lang"]]
    audio, rate = tts.create(clip["text"], voice=voice, speed=speed, lang=lang)
    # Trim silence at both ends so steps start on time.
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    if len(loud):
        audio = audio[max(0, loud[0] - rate // 50) : loud[-1] + rate // 10]
    sf.write(path + ".tmp", audio, rate, format="WAV")
    os.replace(path + ".tmp", path)
