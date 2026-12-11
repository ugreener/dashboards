import timing from './timing.json';
import {FPS, sec} from '../lib/anim';

export type Chapter = {n: number; title: string; sub?: string};

export const CHAPTERS: Chapter[] = [
  {n: 0, title: 'The disk that arrived', sub: 'A planned move, a volume, and a pod that never started'},
  {n: 1, title: 'The pieces', sub: 'A claim, a record, and the address written on it'},
  {n: 2, title: 'The restore', sub: 'What Ramen writes when a volume comes back'},
  {n: 3, title: 'The address that stayed', sub: 'Why the pod cannot be placed, and why a patch cannot fix it'},
  {n: 4, title: 'The fix', sub: "Read the target's own key before the record is created"},
  {n: 5, title: 'The edges', sub: 'A missing parameter, an adopted record, and two replication layouts'},
  {n: 6, title: 'What to remember', sub: 'The rule, the workaround that is not one, and the open question'},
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
