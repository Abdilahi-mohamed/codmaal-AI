import io
import sys
import av
import numpy as np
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
def transcribe(data):
    result = recognize({"raw": decode(data), "sampling_rate": 16000})
    return result["text"].strip().encode("utf-8")

if __name__ == "__main__":
    sys.stdout.buffer.write(transcribe(sys.stdin.buffer.read()))
