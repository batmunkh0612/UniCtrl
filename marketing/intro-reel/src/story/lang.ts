import {getInputProps} from 'remotion';

// the language the story reel renders in: English, or Mongolian with --props '{"music":true,"lang":"mn"}'
export const LANG: 'en' | 'mn' = (getInputProps() as {lang?: string}).lang === 'mn' ? 'mn' : 'en';
