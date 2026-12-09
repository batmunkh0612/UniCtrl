// What the story reel shows on screen, per language: the captions as groups of voice-over words (indices into
// that language's lines JSON, with an optional accent or replacement text) and every label that is not spoken.
import type {Wd} from './kit/Type';
import {LANG} from './lang';
import {LINES, spokenAt} from './timeline';

export type Pick = {i: number; accent?: Wd['accent']; text?: string};
const ids = (...is: number[]): Pick[] => is.map((i) => ({i}));

const EN = {
  hook: 'What if…', hookSize: 150,
  opener: {top: ids(2, 3, 4, 5), topSize: 68, big: [6, 7], bigSize: 200, tail: ids(8, 9, 10), tailSize: 92},
  nots: ['Not a USB hub.', 'Not a KVM switch.', 'Not a second keyboard.', 'Not more cables.'], notsSize: [62, 90],
  // wheel position as the list arrives, and the words that move it on by one
  notsFrom: [0.4, 1], notsSteps: [4],
  justFirst: [{i: 8}, {i: 9, text: 'this.'}] as Pick[],
  justSecond: [{i: 10, text: 'One'}, {i: 11}, {i: 12, accent: 'blue'}] as Pick[],
  pills: {installed: 'I installed it', both: 'on both Macs', code: 'typed one code', watch: 'Watch.'},
  priceFirst: [...ids(0, 1, 2, 3), {i: 4, accent: 'blue'}] as Pick[],
  priceSecond: [...ids(5, 6, 7, 8, 9, 10), {i: 11, accent: 'serif'}] as Pick[],
  mouse: {title: 'Screen layout', sub: 'Move across any edge', lead: 'Now, just ', highlight: 'move your mouse', end: '.'},
  chips: ['Cursor on Mac-mini', 'Typing on Mac-mini', 'Clipboard synced'],
  switching: 'Switching to Mac-mini…',
  typed: 'Hello from the MacBook keyboard ',
  pasted: '📋 Copied on the MacBook, pasted here.',
  picks: ['Copy', 'Paste', 'Three-finger swipes'],
  carousel: [
    {words: ids(0, 1), size: 140, weight: 800, accent: undefined as Wd['accent']},
    {words: ids(2, 3), size: 140, weight: 400, accent: 'serifBlue' as Wd['accent']},
  ],
  logoSub: [...ids(1, 2, 3), {i: 4, accent: 'emerald'}, {i: 5, accent: 'emerald'}] as Pick[],
  comment: {before: 'Comment', after: 'for the link'},
  screenPills: ['Every screen', 'was driven by'], screenPillX: [290, 790],
  oneKeyboard: 'ONE KEYBOARD',
  space: {top: ids(0, 1, 2, 3), highlight: 'thinking…', big: ['no', 'way.'], bigSize: 230, serif: 'it’s free.', serifFirst: false},
  cta: {
    want: 'Want it?', wantSize: 150,
    head1: [...ids(2, 3, 4, 5), {i: 6, text: '"UNICTRL"', accent: 'blue'}] as Pick[],
    head2: ids(7, 8, 9, 10, 11),
    follow: 'Follow', following: 'Following ✓', addComment: 'Add a comment…', you: 'you',
    bio: 'Tools for your desk · free & open source', active: '● Active now', here: 'Here’s UniCtrl — enjoy! ✨', fileSub: 'macOS · free & open source',
  },
  twist: {
    and: 'And', no: 'no,',
    notTrial: [...ids(2, 3, 4), {i: 5, accent: 'serifBlue'}] as Pick[],
    cardTop: '14-DAY', cardWord: 'TRIAL', cardSize: 110,
    its: 'It’s', free: 'free.', forever: 'Forever.',
    openSource: [...ids(9, 10), {i: 11, accent: 'serifBlue'}] as Pick[],
    lensFront: 'FREE', lensFrontSize: 210,
  },
  end: {button: 'Comment “UNICTRL”', sub: 'Free & open source · macOS'},
};

const MN: typeof EN = {
  hook: 'Төсөөлөөд үз…', hookSize: 108,
  opener: {top: ids(0, 1), topSize: 68, big: [2, 3], bigSize: 150, tail: ids(4, 5, 6, 7, 8, 9), tailSize: 76},
  nots: ['Нэмэлт төхөөрөмж биш.', 'Олон keyboard биш.', 'Олон mouse биш.', 'Илүү кабель биш.'], notsSize: [52, 72],
  notsFrom: [-0.6, 0], notsSteps: [2, 4],
  justFirst: [{i: 6, text: 'Зөвхөн'}, {i: 7}, {i: 8}],
  justSecond: [{i: 9, accent: 'blue'}, {i: 10}],
  pills: {installed: 'Суулгаад', both: 'Хоёр Mac дээрээ', code: 'Нэг code оруулаад', watch: 'Хараарай.'},
  priceFirst: [...ids(0, 1), {i: 2, accent: 'serif'}],
  priceSecond: [...ids(3, 4, 5), {i: 6, accent: 'blue'}, {i: 7, accent: 'blue'}, {i: 8}],
  mouse: {title: 'Дэлгэцийн байрлал', sub: 'Аль ч ирмэгээр шилжинэ', lead: 'Одоо зүгээр л ', highlight: 'mouse-аа хөдөлгө', end: '.'},
  chips: ['Cursor Mac-mini-д', 'Keyboard Mac-mini-д', 'Текст хуулагдлаа'],
  switching: 'Mac-mini руу шилжиж байна…',
  typed: 'MacBook-ийн keyboard-оос сайн уу ',
  pasted: '📋 MacBook дээр хуулаад, энд буулгалаа.',
  picks: ['Copy', 'Paste', 'Mac gestures'],
  carousel: [
    {words: ids(0, 1), size: 116, weight: 400, accent: 'serifBlue'},
    {words: ids(2), size: 150, weight: 800, accent: undefined},
  ],
  logoSub: [...ids(2, 3, 4, 5), {i: 6, accent: 'emerald'}, {i: 7, accent: 'emerald'}],
  comment: {before: 'Линк авах бол', after: 'гэж бичээрэй'},
  screenPills: ['Сая харсан бүх дэлгэц', 'ганц keyboard-оор'], screenPillX: [360, 770],
  oneKeyboard: 'ГАНЦ KEYBOARD',
  space: {top: ids(0, 1, 2), highlight: 'бодож байгаа байх…', big: ['юу л', 'бол.'], bigSize: 190, serif: 'ийм юм үнэгүй байх нь', serifFirst: true},
  cta: {
    want: 'Авмаар байна уу?', wantSize: 120,
    head1: [...ids(3, 4), {i: 5, text: '"UNICTRL"', accent: 'blue'}, ...ids(6, 7, 8)],
    head2: ids(9, 10, 11),
    follow: 'Дагах', following: 'Дагаж байна ✓', addComment: 'Коммент бичих…', you: 'та',
    bio: 'Ширээний tools · үнэгүй, open-source', active: '● Идэвхтэй', here: 'UniCtrl-ээ аваарай! ✨', fileSub: 'macOS · үнэгүй, open-source',
  },
  twist: {
    and: 'Үгүй', no: 'ээ,',
    notTrial: [{i: 2}, {i: 3, accent: 'serifBlue'}, {i: 4}],
    cardTop: '14 ХОНОГИЙН', cardWord: 'ТУРШИЛТ', cardSize: 84,
    its: '', free: 'Үнэгүй.', forever: 'Үүрд.',
    openSource: [{i: 7}, {i: 8, accent: 'serifBlue'}],
    lensFront: 'ҮНЭГҮЙ', lensFrontSize: 150,
  },
  end: {button: '“UNICTRL” гэж бичээрэй', sub: 'Үнэгүй · open-source · macOS'},
};

export const COPY = LANG === 'mn' ? MN : EN;

// a caption word: its text (or the replacement) on the frame it is spoken
export const pick = (line: number, p: Pick, extra: Partial<Wd> = {}): Wd => ({text: p.text ?? LINES[line].words[p.i].text, at: spokenAt(line, p.i), accent: p.accent, ...extra});
