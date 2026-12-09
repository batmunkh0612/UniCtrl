// The reel's sound effects: real CC0 recordings from public/audio/sfx-real (sources in its manifest.json), each on
// a picture event. A cue names the frame the event happens; LEAD says how early its recording must start so that
// its attack (hits, clicks, pops, keys) or its peak (whooshes, risers) lands there. Pan follows what moves on
// screen (-1 left .. 1 right). Whooshes, hits and risers are different recordings wherever possible; pops and
// chimes are the interface's own voice and may repeat.
import {SHOTS, VO_AT, lineEnd, wordAt} from './timeline';

export type Sfx = {at: number; moment: number; file: string; volume: number; pan?: number | ((f: number) => number); tone?: number};

// frames from the start of each recording to its attack or peak (measured on the trimmed files)
const LEAD: Record<string, number> = {
  'whoosh-broomstick-soft': 4, 'whoosh-low-air': 3, 'whoosh-rope': 4, 'whoosh-spatula': 3, 'whoosh-stick-soft': 3,
  'whoosh-stick-swing': 2, 'whoosh-tshirt-whip': 6, 'riser-cymbal-swell': 33, 'riser-reversed-cymbal': 40,
  'hit-wood-log': 3, 'hit-bed-thump': 2, 'click-mouse-rangel': 1, 'click-mouse-lexzach': 2, 'click-mouse-double': 1, 'pop-bubble': 1, 'pop-cork': 1, 'key-4': 2, 'key-5': 2,
  'pen-underline': 7,
};

const KEY = ['key-1', 'key-2', 'key-3', 'key-4', 'key-5', 'key-6', 'key-7', 'key-8'];

// a pan that travels from a to b over the first n frames of the sound
const travel = (a: number, b: number, n: number) => (f: number) => a + (b - a) * Math.min(1, Math.max(0, f / n));

type Cue = Omit<Sfx, 'at' | 'moment'> & {at: number};

const CUES: Cue[] = [
  // hook: the words land, the cursor flies from the left Mac to the right one
  {at: 0, file: 'pop-mouth', volume: 0.16},
  {at: 12, file: 'whoosh-stick-swing', volume: 0.22, pan: travel(-0.75, 0.75, 12)},
  // one keyboard lands on the desk, the three computers arrive left to right and light up
  {at: wordAt(0, 3) + 2, file: 'hit-wood-log', volume: 0.26},
  ...[-0.75, 0, 0.75].map((pan, i) => ({at: wordAt(0, 6) - 1 + i * 3, file: ['pop-bubble', 'pop-ui', 'pop-cork'][i], volume: 0.11, pan})),
  {at: wordAt(0, 7) - 2, file: 'chime-pling', volume: 0.15},
  // into the list, "Not a ..." ticks, the app card, a click on it, the zoom through its sky
  {at: SHOTS.notList.from + 3, file: 'whoosh-low-air', volume: 0.16},
  {at: wordAt(1, 0), file: 'click-mouse-pillwave', volume: 0.13, pan: -0.4},
  {at: wordAt(1, 4), file: 'click-mouse-lexzach', volume: 0.12, pan: -0.4},
  {at: wordAt(1, 8), file: 'whoosh-broomstick-soft', volume: 0.2},
  {at: wordAt(1, 12), file: 'click-mouse-double', volume: 0.18, pan: 0.2},
  {at: SHOTS.notList.to, file: 'riser-cymbal-swell', volume: 0.18},
  // setup: into the code, six digits on the left Mac, Join, the cursor arrives on the other Mac
  {at: wordAt(2, 6), file: 'whoosh-low-air', volume: 0.2},
  ...[0, 1, 2, 3, 4, 5].map((i) => ({at: wordAt(2, 6) + Math.round((22 / 6.99) * (i + 1)), file: KEY[i], volume: 0.13, pan: -0.45})),
  {at: wordAt(2, 11), file: 'click-mouse-rangel', volume: 0.18, pan: -0.3},
  {at: VO_AT[3] + 8, file: 'pop-ui', volume: 0.13, pan: 0.6},
  // price: in, three tags left to right
  {at: SHOTS.price.from + 2, file: 'whoosh-tshirt-whip', volume: 0.2},
  ...[-0.75, 0, 0.75].map((pan, i) => ({at: wordAt(4, 4) + i * 4 + 2, file: ['pop-cork', 'pop-mouth', 'pop-bubble'][i], volume: 0.12, pan})),
  // mouse: in, the cursor crosses into the Mac-mini tile
  {at: SHOTS.mouse.from + 2, file: 'whoosh-stick-soft', volume: 0.18},
  {at: wordAt(5, 2) + 9, file: 'pop-ui', volume: 0.12, pan: 0.4},
  // chips: one success chime, a step higher each time
  ...[2, 5, 9].map((w, i) => ({at: wordAt(6, w) + 8, file: 'chime-kalimba', volume: 0.14, tone: [1, 1.122, 1.26][i]})),
  // wall: hard cut, cmd-C, cmd-V
  {at: SHOTS.wall.from, file: 'hit-bed-thump', volume: 0.28},
  {at: wordAt(7, 1) - 2, file: KEY[6], volume: 0.18},
  {at: wordAt(7, 2) - 2, file: KEY[7], volume: 0.18},
  // carousel cut; the logo lands on a chime over a low kick; the comment pill; the pull back onto the laptop
  {at: SHOTS.carousel.from, file: 'hit-carpet-step', volume: 0.26},
  {at: VO_AT[9] + 1, file: 'chime-music-box', volume: 0.16},
  {at: VO_AT[9] + 1, file: 'hit-acoustic-kick', volume: 0.3},
  {at: VO_AT[9] + 24, file: 'pop-bubble', volume: 0.12},
  {at: lineEnd(9) + 21, file: 'whoosh-spatula', volume: 0.18},
  {at: wordAt(10, 0) + 1, file: 'pop-mouth', volume: 0.11, pan: -0.6},
  {at: wordAt(10, 5) + 1, file: 'pop-cork', volume: 0.11, pan: 0.55},
  // space: a reversed cymbal builds into "no way."
  {at: wordAt(11, 5), file: 'riser-reversed-cymbal', volume: 0.16},
  {at: wordAt(11, 5), file: 'hit-punch-land-soft', volume: 0.36},
  // cta: hard cut to "Want it?", the follow click, UNICTRL typed, posted, the DM slides in, the reply arrives
  {at: SHOTS.cta.from, file: 'hit-bed-thump', volume: 0.26},
  {at: wordAt(12, 2), file: 'click-mouse-pillwave', volume: 0.16, pan: 0.1},
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({at: wordAt(12, 5) + Math.round(1.5 * (i + 1)), file: KEY[i], volume: 0.1})),
  {at: wordAt(12, 6) + 9, file: 'pop-ui', volume: 0.12},
  {at: wordAt(12, 7) - 1, file: 'whoosh-rope', volume: 0.16, pan: travel(0.7, -0.3, 10)},
  {at: wordAt(12, 10), file: 'chime-mallet', volume: 0.16},
  // twist: "And no," the trial card, two pen strokes through it, "free.", "Forever.", the lens sweeps right
  {at: VO_AT[13], file: 'pop-mouth', volume: 0.11},
  {at: wordAt(13, 1), file: 'pop-ui', volume: 0.12},
  {at: wordAt(13, 2), file: 'pop-cork', volume: 0.12, pan: 0.45},
  {at: wordAt(13, 5) + 2, file: 'pen-pencil-stroke', volume: 0.22, pan: 0.45},
  {at: wordAt(13, 5) + 6, file: 'pen-underline', volume: 0.22, pan: 0.45},
  {at: wordAt(13, 7) + 1, file: 'pop-bubble', volume: 0.13},
  {at: wordAt(13, 8), file: 'chime-pling', volume: 0.16},
  {at: wordAt(13, 10) + 11, file: 'whoosh-broomstick-soft', volume: 0.16, pan: travel(-0.7, 0.7, 8)},
  // end card: the logo's sting again, so the film ends on its sonic logo instead of fading away
  {at: SHOTS.end.from + 17, file: 'chime-music-box', volume: 0.2},
  {at: SHOTS.end.from + 17, file: 'hit-acoustic-kick', volume: 0.3},
];

export const SFX: Sfx[] = CUES.map((c) => ({...c, moment: c.at, at: c.at - (LEAD[c.file] ?? 0)}));
