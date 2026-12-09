# /// script
# requires-python = ">=3.10"
# dependencies = ["requests"]
# ///
"""Cut the Mongolian voice-over (one ElevenLabs take of the whole script) into lines with word timings.

  secret exec -- uv run tools/vo_mn.py public/audio/vo-story-mn/full-take.mp3

Reads script-mn.txt ("N: caption | spoken text with [tags]"), force-aligns the spoken text to the take with the
ElevenLabs forced-alignment API, cuts each line between the pauses into public/audio/vo-story-mn/line-XX.wav and
writes src/data/lines-story-mn.json in the shape of lines-story.json, with the timings on the caption words.
"""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from align import align  # noqa: E402

LEAD, TAIL = 0.08, 0.25  # seconds kept before the first word and after the last one


def script() -> list[tuple[str, str]]:
    rows = []
    for raw in (ROOT / "script-mn.txt").read_text().splitlines():
        m = re.match(r"\s*(\d+):\s*(.*)", raw)
        if not m or raw.lstrip().startswith("#"):
            continue
        caption, _, spoken = m.group(2).partition(" | ")
        spoken = re.sub(r"\[[^\]]*\]", " ", spoken or caption)
        rows.append((caption.strip(), " ".join(spoken.replace('"', "").split())))
    return rows


def main(take: Path) -> None:
    rows = script()
    with take.open("rb") as f:
        r = requests.post("https://api.elevenlabs.io/v1/forced-alignment", headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"]},
                          files={"file": (take.name, f, "audio/mpeg")}, data={"text": "\n".join(s for _, s in rows)}, timeout=300)
    r.raise_for_status()
    heard = [w for w in r.json()["words"] if w["text"].strip()]
    counts = [len(s.split()) for _, s in rows]
    assert len(heard) == sum(counts), f"aligned {len(heard)} words, script has {sum(counts)}"
    spans, i = [], 0
    for n in counts:
        spans.append(heard[i:i + n])
        i += n
    out_dir = ROOT / "public" / "audio" / "vo-story-mn"
    lines = []
    for k, ((caption, _), words) in enumerate(zip(rows, spans)):
        prev_end = spans[k - 1][-1]["end"] if k else 0.0
        next_start = spans[k + 1][0]["start"] if k + 1 < len(spans) else words[-1]["end"] + TAIL
        a = max(words[0]["start"] - LEAD, (prev_end + words[0]["start"]) / 2)
        b = min(words[-1]["end"] + TAIL, (words[-1]["end"] + next_start) / 2)
        wav = out_dir / f"line-{k:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", str(take),
                        "-af", "afade=t=in:d=0.01,areverse,afade=t=in:d=0.04,areverse", "-ar", "44100", str(wav)], check=True)
        rel = [{"word": w["text"], "start": round(w["start"] - a, 3), "end": round(w["end"] - a, 3)} for w in words]
        lines.append({"line": k, "file": f"audio/vo-story-mn/{wav.name}", "caption": caption, "duration": round(b - a, 3),
                      "words": align(caption, rel)})
    (ROOT / "src" / "data" / "lines-story-mn.json").write_text(json.dumps(lines, ensure_ascii=False, indent=2) + "\n")
    for line in lines:
        print(f"{line['line']:2d} {line['duration']:5.2f}s  " + " ".join(f"{w['text']}@{w['start']:.2f}" for w in line["words"]))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
