import en from '../data/lines-story.json';
import mn from '../data/lines-story-mn.json';
import {LANG} from './lang';

export const FPS = 30;

export type Word = {text: string; start: number; end: number};
export type Line = {line: number; file: string; caption: string; duration: number; words: Word[]};
export const LINES = (LANG === 'mn' ? mn : en) as Line[];

// frames of air before each line; the long one (line 10) is the music-only pull back from the logo. The Mongolian
// lines are cut from one take with their own breath around them, so they need less.
const GAP_BEFORE = LANG === 'mn' ? [4, 6, 8, 6, 8, 6, 8, 6, 6, 20, 20, 8, 8, 10] : [8, 14, 16, 10, 16, 14, 16, 10, 10, 22, 30, 16, 16, 18];

// The scenes and effects name their moments by English word position. Mongolian puts the same moment on another
// word (the order differs), so each of those anchors is looked up here: {line: {English word: Mongolian word}}.
const MN_WORD: Record<number, Record<number, number>> = {
  0: {3: 5, 5: 7, 6: 2, 7: 8},
  1: {0: 0, 4: 2, 8: 6, 10: 9, 12: 10},
  2: {1: 3, 4: 0, 6: 4, 9: 7, 11: 9},
  4: {4: 6, 5: 3, 8: 1, 9: 2, 11: 8},
  5: {2: 3},
  6: {1: 0, 2: 3, 4: 4, 5: 7, 7: 8, 9: 12},
  7: {1: 1, 2: 2},
  10: {0: 0, 5: 4, 8: 5},
  11: {4: 3, 5: 11, 6: 12, 7: 6},
  12: {2: 4, 5: 5, 6: 8, 7: 9, 8: 9, 10: 11, 11: 11},
  13: {1: 1, 2: 2, 5: 4, 6: 5, 7: 5, 8: 6, 9: 7, 10: 8, 11: 8},
};
const END_HOLD = 80;

export const VO_AT: number[] = [];
LINES.forEach((_, i) => {
  const prevEnd = i === 0 ? 0 : VO_AT[i - 1] + Math.round(LINES[i - 1].duration * FPS);
  VO_AT.push(prevEnd + GAP_BEFORE[i]);
});
export const lineEnd = (i: number) => VO_AT[i] + Math.round(LINES[i].duration * FPS);
// absolute frame word i of a line is spoken, in the reel's language (captions)
export const spokenAt = (line: number, i: number) => VO_AT[line] + Math.round(LINES[line].words[i].start * FPS);
// absolute frame of a moment named by its English word position (animations, effects)
export const wordAt = (line: number, word: number) => {
  const i = LANG === 'mn' ? MN_WORD[line]?.[word] : word;
  if (i === undefined) throw new Error(`no Mongolian anchor for line ${line} word ${word}`);
  return spokenAt(line, i);
};

export const SHOTS = {
  opener: {from: 0, to: VO_AT[1] - 10},
  notList: {from: VO_AT[1] - 10, to: VO_AT[2] - 12},
  setup: {from: VO_AT[2] - 12, to: VO_AT[4] - 12},
  price: {from: VO_AT[4] - 12, to: VO_AT[5] - 6},
  mouse: {from: VO_AT[5] - 6, to: VO_AT[6] - 10},
  chips: {from: VO_AT[6] - 10, to: VO_AT[7]},
  wall: {from: VO_AT[7], to: VO_AT[8]},
  carousel: {from: VO_AT[8], to: VO_AT[9] - 18},
  logo: {from: VO_AT[9] - 18, to: VO_AT[11] - 10},
  space: {from: VO_AT[11] - 10, to: VO_AT[12]},
  cta: {from: VO_AT[12], to: VO_AT[13] - 12},
  twist: {from: VO_AT[13] - 12, to: lineEnd(13) + 10},
  end: {from: lineEnd(13) + 10, to: lineEnd(13) + END_HOLD},
};
export const TOTAL = SHOTS.end.to;
