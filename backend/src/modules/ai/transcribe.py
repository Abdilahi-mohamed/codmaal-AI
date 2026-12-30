import io
import sys
import av
import numpy as np
import torch
from transformers import pipeline

path, duration = sys.argv[1:3]
def decode(data):
    resampler = av.AudioResampler(format="s16", layout="mono", rate=16000)
    chunks = []
    size = 0
    limit = (float(duration) + 1) * 16000
    with av.open(io.BytesIO(data)) as recording:
        for frame in recording.decode(audio=0):
            for pcm in resampler.resample(frame):
                size += pcm.samples
                if size > limit:
                    raise ValueError()
                chunks.append(pcm.to_ndarray().ravel())
        for pcm in resampler.resample(None):
            size += pcm.samples
            if size > limit:
                raise ValueError()
            chunks.append(pcm.to_ndarray().ravel())
    if not chunks:
        raise ValueError()
    audio = np.concatenate(chunks).astype(np.float32) / 32768
    if not np.any(np.abs(audio) > 0.001):
        raise ValueError()
    return audio

recognize = pipeline("automatic-speech-recognition", model=path, chunk_length_s=25)
# Reduce CPU work on each recording. Leave the text decoder at full precision.
if recognize.device.type == "cpu" and torch.backends.quantized.engine in ("x86", "fbgemm", "onednn"):
    try:
        from torch.ao.quantization import quantize_dynamic
        model = recognize.model.model
        model.encoder = quantize_dynamic(model.encoder, {torch.nn.Linear}, dtype=torch.qint8)
    except (ImportError, AttributeError, RuntimeError, TypeError):
        # Keep the original encoder on runtimes without dynamic int8 support.
        pass
def transcribe(data):
    result = recognize({"raw": decode(data), "sampling_rate": 16000})
    return result["text"].strip().encode("utf-8")

if __name__ == "__main__":
    sys.stdout.buffer.write(transcribe(sys.stdin.buffer.read()))
