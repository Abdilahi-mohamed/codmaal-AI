import base64
import sys, os
sys.path.insert(0,os.path.dirname(__file__))
import torch

torch.set_num_threads(4)
if sys.argv[-1] == "tts":
    from synthesize import synthesize
    def process(data):
        return synthesize(data.decode("utf8"))
else:
    from transcribe import transcribe as process

for line in sys.stdin.buffer:
    try:
        output = base64.b64encode(process(base64.b64decode(line)))
    except Exception:
        output = b""
    sys.stdout.buffer.write(output + b"\n")
    sys.stdout.buffer.flush()
    del line, output
