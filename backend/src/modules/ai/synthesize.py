import sys
import re
import wave
from io import BytesIO

import torch
from transformers import AutoTokenizer

if hasattr(torch.jit, "script"):
    from transformers import VitsModel
else:
    # Transformers decorates the VITS activation with TorchScript.
    # The same tensor operations run eagerly on PyTorch without TorchScript.
    def eager(function):
        return function

    torch.jit.script = eager
    try:
        from transformers import VitsModel
    finally:
        del torch.jit.script

ONES = ("eber", "kow", "laba", "saddex", "afar", "shan", "lix", "toddoba", "siddeed", "sagaal")
TENS = ("", "toban", "labaatan", "soddon", "afartan", "konton", "lixdan", "toddobaatan", "siddeetan", "sagaashan")


def integer_words(number):
    if number < 10:
        return ONES[number]
    if number < 100:
        tens, units = divmod(number, 10)
        return f"{ONES[units]} iyo {TENS[tens]}" if units else TENS[tens]
    for scale, name in ((10**12, "tirilyan"), (10**9, "bilyan"), (10**6, "milyan"),
                        (1000, "kun"), (100, "boqol")):
        if number >= scale:
            lead, rest = divmod(number, scale)
            prefix = f"{integer_words(lead)} {name}" if lead > 1 else name
            return f"{prefix} iyo {integer_words(rest)}" if rest else prefix


def amount_words(match):
    value = match.group()
    whole, dot, fraction = value.lstrip("-").partition(".")
    words = integer_words(int(whole)) if len(whole) <= 15 else " ".join(ONES[int(d)] for d in whole)
    if dot:
        words += " dhibic " + " ".join(ONES[int(d)] for d in fraction)
    return "taban " + words if value.startswith("-") else words


path = sys.argv[1]
tokenizer = AutoTokenizer.from_pretrained(path, local_files_only=True)
model = VitsModel.from_pretrained(path, local_files_only=True).eval()


def pronounce(phrase, speed=1.0):
    model.speaking_rate = speed
    with torch.inference_mode():
        samples = model(**tokenizer(phrase, return_tensors="pt")).waveform[0]
    return (samples.clamp(-1, 1) * 32767).numpy().astype("<i2").tobytes()


def join_wav(parts, pause_ms):
    silence = bytes(2 * (model.config.sampling_rate * pause_ms // 1000))
    output = BytesIO()
    with wave.open(output, "wb") as wav:
        wav.setparams((1, 2, model.config.sampling_rate, 0, "NONE", "not compressed"))
        wav.writeframes(silence.join(parts))
    return output.getvalue()


def synthesize(text):
    text = re.sub(r"-?[0-9]+(?:\.[0-9]+)?", amount_words, text.strip().lower())
    # MMS drops punctuation. Give each sentence a natural pause instead.
    sentences = [s.strip() for s in re.split(r"[.!?]+\s*", text) if re.search("[a-z]", s)]
    if not sentences or len(sentences) > 40:
        raise ValueError("Invalid speech length")
    return join_wav((pronounce(s) for s in sentences), 270)

if __name__ == "__main__":
    sys.stdout.buffer.write(synthesize(sys.stdin.buffer.read().decode("utf-8")))
