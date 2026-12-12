import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {lerp, prog, progIO, sec} from '../lib/anim';
import {ChapterCard, Hud, TimelineBar, TEvent} from '../components/overlays';
import {PhaseTracker, Screenshot} from '../components/newcomer';
import {buildTimeline, PAD_BEFORE, Segment} from './timeline';
import {World, FOCUS, RECT, CH} from './World';
import {BeatPanel, ColdOpen, FULL, GlossaryScene, PANEL_BEATS, PHASES_RUN} from './Panels';
import BEATS from './beats.json';

type Meta = {
  card?: {kind: string; name: string; role: string};
  def?: {what: string; creator: string; reader: string; where: string; analogy: string};
  screenshot?: string;
  focus?: {x: number; y: number; w: number; h: number};
  caption?: string;
  shot?: {w: number; x: number; y: number};
  iw?: number;
  ih?: number;
  pad?: number;
  halo?: number;
};
const META = BEATS as Record<string, Meta>;
type Cam = {x: number; y: number; z: number; sx: number; sy: number};
const CAMS: Record<string, Partial<Cam>> = {};

const BAND_OF: Record<string, string> = {
  drpc: 'hub', policy: 'hub', appset: 'hub',
  vrg0: 'spoke0', pvRoot0: 'spoke0', pvData0: 'spoke0', pvcRoot0: 'spoke0', pvcData0: 'spoke0', vm0: 'spoke0',
  vrg1: 'spoke1', pvRoot1: 'spoke1', pvData1: 'spoke1', pvcRoot1: 'spoke1', pvcData1: 'spoke1', vm1: 'spoke1',
};

const fit = (id: string): Cam => {
  const panel = PANEL_BEATS.has(id);
  const keys = FOCUS[id] ?? [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const key of keys) {
    const r = RECT[key];
    if (!r) continue;
    x0 = Math.min(x0, r[0]);
    y0 = Math.min(y0, r[1]);
    x1 = Math.max(x1, r[0] + r[2]);
    y1 = Math.max(y1, r[1] + r[3]);
  }
  if (!Number.isFinite(x0)) {
    x0 = 0; y0 = 0; x1 = 2480; y1 = 1520;
  }
  const bands = new Set(keys.map((k) => BAND_OF[k]).filter(Boolean));
  if (bands.size === 1) {
    const b = [...bands][0];
    if (b === 'spoke0') { x0 = 70; x1 = 1240; y0 = 300; }
    if (b === 'spoke1') { x0 = 1235; x1 = 2410; y0 = 300; }
    if (b === 'hub') { x0 = 70; x1 = 2030; y0 = 20; }
  } else if (y0 >= 360) {
    y0 = 362;
  } else {
    y0 = 0;
  }
  x0 -= 40;
  x1 += 40;
  y1 += 45;
  const left = 35, right = panel ? 895 : 1880, top = 210, bottom = 895;
  const z = Math.min(1.2, (right - left) / (x1 - x0), (bottom - top) / (y1 - y0));
  return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, sx: (left + right) / 2, sy: (top + bottom) / 2, ...CAMS[id]};
};

const CLOCK: Record<string, string> = {
  '4.2': '16:49:00', '4.3': '16:49:00', '4.4': '16:49:00',
  '4.5': '16:50:30', '4.6': '16:51:20', '4.7': '16:54:35',
  '4.8': '17:03:50', '4.9': '17:09:34', '4.10': '17:14:34',
  '4.11': '17:17:57', '4.12': '17:20:22',
};
const CLOCK_LABELS: Record<string, string> = {
  '4.2': '~16:49', '4.3': '~16:49', '4.4': '~16:49',
  '4.5': '16:50', '4.6': '~16:51', '4.7': '16:54',
  '4.8': '17:03', '4.9': '17:09', '4.10': '17:14',
  '4.11': '17:17', '4.12': '~17:20',
};

const EVENTS: TEvent[] = [
  ['16:50:30', 'leg A', C.blue],
  ['17:03:50', 'leg B', C.purple],
  ['17:14:34', 'leg C', C.orange],
  ['17:17:57', 'adoption', C.green],
  ['17:18:36', 'completed', C.green],
];

const LEG: Record<string, number> = {
  '4.2': 0, '4.3': 0, '4.4': 0,
  '4.5': 1, '4.6': 1, '4.7': 1,
  '4.8': 2, '4.9': 2,
  '4.10': 3, '4.11': 3, '4.12': 4,
};

const SFX: Record<string, [number, string, number][]> = {
  '0.1': [[0.05, 'type', 0.2], [0.5, 'alert', 0.16]],
  '0.2': [[0.2, 'alert', 0.18]],
  '1.1': [[0.2, 'pop', 0.15]],
  '1.2': [[0.15, 'pop', 0.16]],
  '1.4': [[0.2, 'flip', 0.16]],
  '1.5': [[0.2, 'tick', 0.16]],
  '1.6': [[0.2, 'pop', 0.16]],
  '2.1': [[0.3, 'alert', 0.16]],
  '2.4': [[0.2, 'alert', 0.2]],
  '3.1': [[0.3, 'tick', 0.16]],
  '3.3': [[0.4, 'flip', 0.18]],
  '3.5': [[0.3, 'chime', 0.2]],
  '4.5': [[0.2, 'whoosh', 0.18]],
  '4.7': [[0.4, 'chime', 0.18]],
  '4.9': [[0.4, 'chime', 0.18]],
  '4.11': [[0.3, 'chime', 0.2]],
  '4.12': [[0.4, 'chime', 0.22]],
  '5.1': [[0.3, 'chime', 0.18]],
};

const isGlossary = (ch: number) => ch === 1;

export const Dfbugs12672: React.FC<{chapters: number[]}> = ({chapters}) => {
  const frame = useCurrentFrame();
  const {segs} = buildTimeline(chapters);
  const beats = segs.filter((s): s is Extract<Segment, {type: 'beat'}> => s.type === 'beat');
  const seg = segs.find((s) => frame >= s.from && frame < s.from + s.dur) ?? segs[segs.length - 1];
  if (!seg) return <AbsoluteFill style={{background: C.bg}} />;
  const b = seg.type === 'beat' ? seg : beats.find((v) => v.from >= seg.from) ?? beats[beats.length - 1];
  const i = beats.indexOf(b);
  const prev = i > 0 && !b.afterChapter ? beats[i - 1].id : b.id;
  const f = seg.type === 'beat' ? frame - b.from - PAD_BEFORE : -PAD_BEFORE;
  const target = fit(b.id);
  const old = fit(prev);
  const p = progIO(f, -PAD_BEFORE, sec(1.6));
  const cam = {x: lerp(old.x, target.x, p), y: lerp(old.y, target.y, p), z: lerp(old.z, target.z, p), sx: lerp(old.sx, target.sx, p), sy: lerp(old.sy, target.sy, p)};
  const ch = b.chapter.n;
  const m = META[b.id] ?? {};
  const shot = m.shot ?? {w: 1200, x: 360, y: 180};

  const cues: {at: number; name: string; v: number}[] = [];
  const seen = new Set<string>();
  for (const beat of beats) {
    const base = beat.from + PAD_BEFORE;
    const list: [number, string, number][] = [...(SFX[beat.id] ?? [])];
    for (const [id, frac, key] of CH) if (id === beat.id && (FOCUS[beat.id] ?? []).includes(key)) list.push([frac, 'flip', 0.18]);
    if (META[beat.id]?.card) list.push([0.04, 'pop', 0.17]);
    if (META[beat.id]?.screenshot) list.push([0.14, 'whoosh', 0.18]);
    for (const [frac, name, v] of list) {
      const at = base + Math.round(frac * beat.audio);
      const key = `${at}:${name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      cues.push({at, name, v});
    }
  }

  const showWorld = ch >= 2 && !!FOCUS[b.id] && !m.screenshot && !FULL.has(b.id);
  const cast = isGlossary(ch);
  const leg = LEG[b.id];
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%,#0b1320,${C.bg} 70%)`, overflow: 'hidden'}}>
    {showWorld ? <div style={{position: 'absolute', inset: 0, clipPath: 'inset(210px 0 185px 0)'}}><div style={{position: 'absolute', transformOrigin: '0 0', transform: `translate(${cam.sx - cam.x * cam.z}px,${cam.sy - cam.y * cam.z}px) scale(${cam.z})`}}><World c={{id: b.id, f, dur: b.audio, zoom: cam.z}} panel={PANEL_BEATS.has(b.id)} /></div></div> : null}
    {showWorld ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 185, height: 105, background: `linear-gradient(to bottom, transparent, ${C.bg})`, pointerEvents: 'none'}} /> : null}
    {seg.type === 'beat' && b.id === '0.1' ? <ColdOpen f={f} dur={b.audio} /> : null}
    {seg.type === 'beat' && cast ? <GlossaryScene id={b.id} f={f} dur={b.audio} card={m.card} def={m.def} /> : null}
    {seg.type === 'beat' && (FULL.has(b.id) || PANEL_BEATS.has(b.id)) ? <BeatPanel id={b.id} f={f} dur={b.audio} /> : null}
    {seg.type === 'beat' && m.screenshot ? <Screenshot src={`evidence/dfbugs-12672/${m.screenshot}`} date="2026-12-10" caption={m.caption ?? ''} focus={m.focus} a={Math.min(prog(f, 0, 22), 1 - prog(f, b.audio * 0.97, b.audio * 0.97 + 18))} z={progIO(f, b.audio * 0.2, b.audio * 0.65)} y={shot.y} x={shot.x} w={shot.w} iw={m.iw ?? 1920} ih={m.ih ?? 1080} pad={m.pad} halo={m.halo} sourceLabel="hub console · recorded 10 Dec 2026" /> : null}
    {seg.type === 'beat' ? <Hud chapter={b.chapter.title} clock={ch >= 4 ? CLOCK_LABELS[b.id] ?? CLOCK[b.id] ?? null : null} ticket="DFBUGS-12672" /> : null}
    {seg.type === 'beat' && ch === 4 ? <PhaseTracker current={leg ?? 0} phases={PHASES_RUN} /> : null}
    {seg.type === 'beat' && ch === 4 ? <TimelineBar now={CLOCK[b.id] ?? null} events={EVENTS} /> : null}
    {seg.type === 'chapter' ? <ChapterCard n={seg.chapter.n} title={seg.chapter.title} sub={seg.chapter.sub} p={prog(frame - seg.from, 0, 30)} out={prog(frame - seg.from, seg.dur - 30, seg.dur)} /> : null}
    {beats.map((beat) => <Sequence key={beat.id} from={beat.from + PAD_BEFORE} durationInFrames={beat.audio + 10}><Audio src={staticFile(`audio/dfbugs-12672/${beat.id}.wav`)} volume={0.72} /></Sequence>)}
    {cues.map((cue, k) => <Sequence key={k} from={cue.at} durationInFrames={sec(1.6)}><Audio src={staticFile(`sfx/${cue.name}.wav`)} volume={cue.v} /></Sequence>)}
  </AbsoluteFill>;
};
