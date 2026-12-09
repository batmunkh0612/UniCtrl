# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "soundfile"]
# ///
"""Split every effect in public/audio/sfx-real/ into a left-only and a right-only copy (lr/<name>.L.wav / .R.wav).

Remotion has no pan control; StoryReel plays both copies with constant-power gains, so a sound can sit or move
anywhere in the stereo field.

Run: uv run tools/sfx_lr.py
"""

from pathlib import Path

import numpy as np
import soundfile as sf

SRC = Path(__file__).resolve().parent.parent / "public" / "audio" / "sfx-real"


def main() -> None:
    out = SRC / "lr"
    out.mkdir(exist_ok=True)
    for path in sorted(SRC.glob("*.wav")):
        x, rate = sf.read(path, always_2d=True)
        mono = x.mean(axis=1)
        silent = np.zeros_like(mono)
        sf.write(out / f"{path.stem}.L.wav", np.stack([mono, silent], axis=1), rate)
        sf.write(out / f"{path.stem}.R.wav", np.stack([silent, mono], axis=1), rate)
    print(f"split {len(list(SRC.glob('*.wav')))} effects into {out}")


if __name__ == "__main__":
    main()
