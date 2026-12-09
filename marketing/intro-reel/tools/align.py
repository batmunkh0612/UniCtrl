"""Add per-word timings to src/data/lines.json from Whisper word timestamps.

  whisper public/audio/vo/line-*.wav --model base.en --word_timestamps True \
    --output_format json --output_dir <dir> --fp16 False
  python3 tools/align.py <dir> [src/data/lines-story.json]

Caption words are diffed against the Whisper words. Matching words take their heard times; a run that differs
("six-digit" heard as "6-digit", "UNICTRL" heard as "Uni Control") takes the span of the heard run, by index
when the counts agree and shared out by character length when they don't.
"""

import difflib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def norm(word: str) -> str:
    # letters of any script, so Mongolian Cyrillic words still compare
    return re.sub(r"[\W_]+", "", word.lower())


def spread(words: list[str], start: float, end: float) -> list[dict]:
    total = sum(len(w) for w in words)
    out, t = [], start
    for w in words:
        d = (end - start) * len(w) / total
        out.append({"text": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d
    return out


def align(caption: str, heard: list[dict]) -> list[dict]:
    words = caption.split()
    diff = difflib.SequenceMatcher(a=[norm(w) for w in words], b=[norm(h["word"]) for h in heard], autojunk=False)
    out = []
    for _, i1, i2, j1, j2 in diff.get_opcodes():
        if i1 == i2:
            continue
        if i2 - i1 == j2 - j1:
            out += [{"text": w, "start": h["start"], "end": h["end"]} for w, h in zip(words[i1:i2], heard[j1:j2])]
        elif j1 < j2:
            out += spread(words[i1:i2], heard[j1]["start"], heard[j2 - 1]["end"])
        else:
            # not heard at all: squeeze into the gap where it should have been
            out += spread(words[i1:i2], heard[j1 - 1]["end"] if j1 else heard[0]["start"], heard[j1]["start"] if j1 < len(heard) else heard[-1]["end"])
    return out


def main(whisper_dir: Path, path: Path) -> None:
    lines = json.loads(path.read_text())
    for line in lines:
        result = json.loads((whisper_dir / f"line-{line['line']:02d}.json").read_text())
        heard = [w for seg in result["segments"] for w in seg["words"]]
        line["words"] = align(line["caption"], heard)
    path.write_text(json.dumps(lines, indent=2) + "\n")


if __name__ == "__main__":
    heard = lambda *ws: [{"word": w, "start": i, "end": i + 1} for i, w in enumerate(ws)]
    assert [w["start"] for w in align("a bb", heard("a", "bb"))] == [0, 1]
    assert [w["start"] for w in align("six-digit code", heard("6-digit", "code"))] == [0, 1]
    assert [w["start"] for w in align("say UNICTRL. now", heard("say", "Uni", "Control.", "now"))] == [0, 1, 3]
    assert align("aa bb", [{"word": "aabb", "start": 0, "end": 3}])[1]["start"] == 1.5
    main(Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "src" / "data" / "lines.json")
