import timing from './timing.json';
import {FPS, sec} from '../lib/anim';

export type Chapter = {n: number; title: string; sub?: string};

export const CHAPTERS: Chapter[] = [
  {n: 0, title: 'Cold open'},
  {n: 1, title: 'First, the basics', sub: 'Four ideas the rest of the video builds on'},
  {n: 2, title: 'The group', sub: 'Two claims that must move together'},
  {n: 3, title: 'The two classes', sub: 'VGRC, the companion VRC, and the labels that match them'},
  {n: 4, title: 'The policy and the booking', sub: 'DRPolicy pairs the sites, DRPC books the app'},
  {n: 5, title: 'The chain', sub: 'From a label on a claim to a session on the array'},
  {n: 6, title: 'What you configure', sub: 'The four things you create'},
  {n: 7, title: 'How to verify', sub: 'Three checks that prove the group is wired'},
  {n: 8, title: 'Recap', sub: 'The chain in one breath'},
];

export type Segment =
  | {type: 'chapter'; chapter: Chapter; from: number; dur: number}
  | {type: 'beat'; id: string; chapter: Chapter; from: number; dur: number; audio: number; afterChapter: boolean};

export const PAD_BEFORE = sec(0.35);

export const buildTimeline = (chapters: number[]) => {
  const t = timing as Record<string, {seconds: number; pause?: number}>;
  const ids = Object.keys(t)
    .filter((id) => chapters.includes(Number(id.split('.')[0])))
    .sort((a, b) => {
      const x = a.split('.').map(Number);
      const y = b.split('.').map(Number);
      return x[0] - y[0] || x[1] - y[1];
    });
  const segs: Segment[] = [];
  let f = 0;
  let last = -1;
  for (const id of ids) {
    const ch = CHAPTERS[Number(id.split('.')[0])];
    const afterChapter = ch.n !== last && ch.n > 0;
    if (afterChapter) {
      segs.push({type: 'chapter', chapter: ch, from: f, dur: sec(2.6)});
      f += sec(2.6);
    }
    last = ch.n;
    const audio = Math.ceil(t[id].seconds * FPS);
    const dur = PAD_BEFORE + audio + sec(t[id].pause ?? 0.8);
    segs.push({type: 'beat', id, chapter: ch, from: f, dur, audio, afterChapter});
    f += dur;
  }
  return {segs, total: f, beatOrder: ids};
};
