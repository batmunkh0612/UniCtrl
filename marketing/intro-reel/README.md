# UniCtrl intro reel

24-second Instagram Reel (1080×1920, 30 fps) built in code with [Remotion](https://www.remotion.dev).

| Time | Shot | Source of the motion |
|---|---|---|
| 0–3.3 s | Hook over a tunnel of desk-clutter words | video-shotcraft `flying-words` |
| 3.3–7.9 s | UniCtrl icon jumps in the Dock, name and pitch open | video-shotcraft `icon-performance-moves` (attention-bounce) |
| 7.9–15.1 s | Four features, each on the word that names it | video-shotcraft `list-reveal` |
| 15.1–18.9 s | "FREE" lights solid on the spoken "free" | video-shotcraft `outline-word-fill` |
| 18.9–24.2 s | One line draws two screens and the icon, then fills | mg-styles-15 Line Art |

## Make it

```sh
npm install
uv run tools/tts.py          # voice lines -> public/audio/vo, timings -> src/data/lines.json
whisper public/audio/vo/line-*.wav --model base.en --word_timestamps True --output_format json --output_dir /tmp/vo --fp16 False
python3 tools/align.py /tmp/vo   # per-word caption timings
uv run tools/sfx.py          # synthesised sound effects -> public/audio/sfx
npm run render               # out/unictrl-intro-reel.mp4
npm run master               # out/unictrl-intro-reel-master.mp4, -14 LUFS for Reels
```

`npm run studio` opens the timeline for tweaking. Copy, colours and frame numbers live in `src/theme.ts` and `src/timeline.ts`;
the voice script is `LINES` in `tools/tts.py` (re-run the three voice steps after changing it).

Rendering without music: `npx remotion render src/index.ts IntroReel out/no-music.mp4 --props='{"music":false}'`.

## Story reel (`StoryReel`)

A 48 s reel that follows the structure of a reference ad beat for beat: hook over a mountain sky, "Not a KVM switch…
Just this", laptops on the clouds with a dive into the Join button, the price of a KVM box, the features, the logo
pulling back onto a laptop, "no way it's free" in space, a comment-for-the-link CTA for @corex.software, and an honest
"free forever, open source" twist with Kee, a pixel keycap mascot. Source in `src/story/`.

```sh
PYTORCH_ENABLE_MPS_FALLBACK=1 ~/.local/share/chatterbox/bin/python tools/tts_chatterbox.py   # public/audio/vo-story
whisper public/audio/vo-story/line-*.wav --model base.en --word_timestamps True --output_format json --output_dir /tmp/vo-story --fp16 False
python3 tools/align.py /tmp/vo-story src/data/lines-story.json
npm run render:story && npm run master:story   # out/unictrl-story-reel-master.mp4
```

Gaps between lines and shot boundaries are derived from the voice timings in `src/story/timeline.ts`.

See [CREDITS.md](CREDITS.md) for the voice, music, photo and motion sources.
