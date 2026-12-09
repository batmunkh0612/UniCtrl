"""Voice the story reel with Chatterbox (Resemble AI, MIT), one file per line in public/audio/vo-story/.

Each line has its own emotion settings (higher exaggeration + lower cfg = more expressive). Three takes are
made per line; takes much shorter or longer than the others (cut off or garbled) are dropped, and the take
with the most pitch movement is kept, so the read sounds less flat.

Chatterbox lives in its own env (torch + MPS):
  uv venv --python 3.11 ~/.local/share/chatterbox
  VIRTUAL_ENV=~/.local/share/chatterbox uv pip install chatterbox-tts "setuptools<81"
Run: PYTORCH_ENABLE_MPS_FALLBACK=1 ~/.local/share/chatterbox/bin/python tools/tts_chatterbox.py
Then add word timings with Whisper + tools/align.py (see README).
"""

import json
from pathlib import Path

import torch
import torchaudio
import torchaudio.functional as AF
from chatterbox.tts import ChatterboxTTS

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "vo-story"
DATA = ROOT / "src" / "data" / "lines-story.json"
TAKES = 3

# (spoken, caption, exaggeration, cfg_weight). Spoken text carries the emotion cues (pauses, "!"); the caption is
# what goes on screen. The name is spoken "Uni Control" so it is not spelled out.
LINES = [
    ("What if... one keyboard could control every computer on your desk?", "What if one keyboard could control every computer on your desk?", 0.75, 0.35),
    ("Not a KVM switch. Not a second keyboard. Just this: one free app!", "Not a KVM switch. Not a second keyboard. Just this: one free app.", 0.8, 0.3),
    ("I installed it on both Macs, typed one code, and pressed Join.", "I installed it on both Macs, typed one code, and pressed Join.", 0.65, 0.4),
    ("Watch.", "Watch.", 0.85, 0.3),
    ("Every day, people pay hundreds of dollars for a box like this!", "Every day, people pay hundreds of dollars for a box like this.", 0.8, 0.3),
    ("Now? Just move your mouse.", "Now, just move your mouse.", 0.6, 0.4),
    ("Your cursor crosses! Your keyboard follows! Your clipboard comes too!", "Your cursor crosses. Your keyboard follows. Your clipboard comes too.", 0.85, 0.3),
    ("Copy, paste, three-finger swipes!", "Copy, paste, three-finger swipes.", 0.85, 0.3),
    ("Set up in seconds.", "Set up in seconds.", 0.75, 0.35),
    ("Uni Control. One keyboard for every Mac.", "UniCtrl. One keyboard for every Mac.", 0.8, 0.3),
    ("Every screen you just saw was driven by one keyboard.", "Every screen you just saw was driven by one keyboard.", 0.75, 0.3),
    ("And right now you're thinking... no way it's free!", "And right now you're thinking... no way it's free.", 0.95, 0.3),
    ("Want it? Follow us and comment Uni Control! We'll send you the link.", "Want it? Follow us and comment UNICTRL. We'll send you the link.", 0.85, 0.3),
    ("And no, it's not a trial. It's free. Forever! And open source.", "And no, it's not a trial. It's free. Forever. And open source.", 0.85, 0.3),
]


def trim(wav: torch.Tensor, rate: int, threshold=0.01, pad_s=0.03) -> torch.Tensor:
    loud = (wav.abs() > threshold).nonzero()
    if len(loud) == 0:
        return wav
    pad = int(pad_s * rate)
    return wav[:, max(0, loud[0, 1] - pad) : loud[-1, 1] + pad]


def liveliness(wav: torch.Tensor, rate: int) -> float:
    """Spread of the voiced pitch in semitones: higher means a less monotone read."""
    pitch = AF.detect_pitch_frequency(wav, rate, freq_low=70, freq_high=400)[0]
    voiced = pitch[(pitch > 75) & (pitch < 380)]
    if voiced.numel() < 4:
        return 0.0
    semis = 12 * torch.log2(voiced / voiced.median())
    return float(semis.std())


def main() -> None:
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    model = ChatterboxTTS.from_pretrained(device=device)
    OUT.mkdir(parents=True, exist_ok=True)
    cues = []
    for i, (spoken, caption, exaggeration, cfg) in enumerate(LINES):
        takes = []
        for t in range(TAKES):
            torch.manual_seed(3000 + i * 10 + t)  # same takes every run
            wav = trim(model.generate(spoken, exaggeration=exaggeration, cfg_weight=cfg).cpu(), model.sr)
            takes.append((wav, wav.shape[-1] / model.sr, liveliness(wav, model.sr)))
        median = sorted(d for _, d, _ in takes)[len(takes) // 2]
        sane = [tk for tk in takes if 0.75 * median <= tk[1] <= 1.35 * median] or takes
        wav, dur, live = max(sane, key=lambda tk: tk[2])
        name = f"line-{i:02d}.wav"
        torchaudio.save(OUT / name, wav, model.sr)
        cues.append({"line": i, "file": f"audio/vo-story/{name}", "caption": caption, "duration": round(dur, 3)})
        print(name, f"{dur:.2f}s", "liveliness", " ".join(f"{tk[2]:.2f}" for tk in takes), "->", f"{live:.2f}", flush=True)
    DATA.parent.mkdir(parents=True, exist_ok=True)
    DATA.write_text(json.dumps(cues, indent=2) + "\n")


if __name__ == "__main__":
    main()
