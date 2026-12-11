import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {lerp, prog, progIO, sec} from '../lib/anim';
import {ChapterCard, Hud} from '../components/overlays';
import {PhaseTracker} from '../components/newcomer';
import {buildTimeline, PAD_BEFORE, Segment} from './timeline';
import {World, FOCUS, RECT, CH} from './World';
import {BeatPanel, ColdOpen, FULL, GlossaryScene, PANEL_BEATS, PHASES_A} from './Panels';
import BEATS from './beats.json';

type Meta = {
  card?: {kind: string; name: string; role: string};
  def?: {what: string; creator: string; reader: string; where: string; analogy: string};
};
const META = BEATS as Record<string, Meta>;
type Cam = {x: number; y: number; z: number; sx: number; sy: number};
const CAMS: Record<string, Partial<Cam>> = {};

const BAND_OF: Record<string, string> = {
  drpc: 'hub', policy: 'hub', s3: 'hub',
  vrg0: 'spoke0', vm0: 'spoke0', pvc0: 'spoke0', pv0: 'spoke0', class0: 'spoke0', nodes0: 'spoke0', key0: 'spoke0',
  vrg1: 'spoke1', vm1: 'spoke1', vmi1: 'spoke1', pvc1: 'spoke1', pv1: 'spoke1', class1: 'spoke1', nodes1: 'spoke1', key1: 'spoke1',
  arrayA: 'arrayA', arrayB: 'arrayB',
};

const sidePanel = (id: string) => PANEL_BEATS.has(id);

const fit = (id: string): Cam => {
  const side = sidePanel(id);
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
    x0 = 0; y0 = 0; x1 = 2480; y1 = 1650;
  }
  const bands = new Set(keys.map((k) => BAND_OF[k]).filter(Boolean));
  if (bands.size === 1) {
    const b = [...bands][0];
    if (b === 'spoke0') { x0 = 70; x1 = 1240; y0 = 362; }
    if (b === 'spoke1') { x0 = 1235; x1 = 2410; y0 = 362; }
    if (b === 'arrayA') { x0 = 70; x1 = 1240; y0 = 1340; }
    if (b === 'arrayB') { x0 = 1235; x1 = 2410; y0 = 1340; }
    if (b === 'hub') { x0 = Math.min(x0, 70); y0 = 20; }
  } else if (y0 >= 1340) {
    y0 = 1340;
  } else if (y0 >= 400) {
    y0 = 362;
  } else {
    y0 = 0;
  }
  x0 -= 40;
  x1 += 40;
  y1 += 45;
  const left = 35, right = side ? 895 : 1880, top = 210, bottom = 895;
  const z = Math.min(1.2, (right - left) / (x1 - x0), (bottom - top) / (y1 - y0));
  return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, sx: (left + right) / 2, sy: (top + bottom) / 2, ...CAMS[id]};
};

const SFX: Record<string, [number, string, number][]> = {
  '0.1': [[0.05, 'type', 0.2], [0.5, 'alert', 0.16]],
  '0.2': [[0.2, 'alert', 0.18]],
  '1.1': [[0.2, 'pop', 0.16]],
  '1.2': [[0.15, 'pop', 0.16]],
  '1.3': [[0.2, 'flip', 0.16]],
  '1.4': [[0.2, 'pop', 0.16]],
  '1.5': [[0.2, 'pop', 0.16]],
  '1.6': [[0.2, 'pop', 0.16]],
  '2.2': [[0.3, 'whoosh', 0.2]],
  '2.3': [[0.3, 'pop', 0.16]],
  '2.5': [[0.4, 'flip', 0.18]],
  '2.6': [[0.4, 'alert', 0.2]],
  '3.2': [[0.3, 'alert', 0.18]],
  '3.4': [[0.3, 'alert', 0.18]],
  '4.1': [[0.3, 'pop', 0.16]],
  '4.2': [[0.3, 'tick', 0.18]],
  '4.5': [[0.4, 'flip', 0.2]],
  '4.6': [[0.4, 'chime', 0.2]],
  '4.8': [[0.3, 'chime', 0.2]],
  '5.1': [[0.3, 'alert', 0.2]],
  '5.3': [[0.3, 'alert', 0.2]],
  '6.1': [[0.2, 'chime', 0.18]],
};

const Badge: React.FC = () => (
  <div style={{position: 'absolute', left: 36, bottom: 28, padding: '8px 16px', borderRadius: 10, background: C.panel, border: `1.5px solid ${C.amber}`, color: C.amber, fontFamily: 'monospace', fontSize: 16, letterSpacing: 1.2, zIndex: 60}}>
    BUG EXPLAINER · NOT A RECORDED RUN
  </div>
);

const isGlossary = (ch: number) => ch === 1;

export const Dfbugs12673: React.FC<{chapters: number[]}> = ({chapters}) => {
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

  const cues: {at: number; name: string; v: number}[] = [];
  const seen = new Set<string>();
  for (const beat of beats) {
    const base = beat.from + PAD_BEFORE;
    const list: [number, string, number][] = [...(SFX[beat.id] ?? [])];
    for (const [id, frac, key] of CH) if (id === beat.id && (FOCUS[beat.id] ?? []).includes(key)) list.push([frac, 'flip', 0.18]);
    if (META[beat.id]?.card) list.push([0.04, 'pop', 0.17]);
    for (const [frac, name, v] of list) {
      const at = base + Math.round(frac * beat.audio);
      const key = `${at}:${name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      cues.push({at, name, v});
    }
  }

  const full = FULL.has(b.id);
  const showWorld = ch >= 2 && !full;
  const cast = isGlossary(ch);
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%,#0b1320,${C.bg} 70%)`, overflow: 'hidden'}}>
    {showWorld ? <div style={{position: 'absolute', inset: 0, clipPath: 'inset(210px 0 185px 0)'}}><div style={{position: 'absolute', transformOrigin: '0 0', transform: `translate(${cam.sx - cam.x * cam.z}px,${cam.sy - cam.y * cam.z}px) scale(${cam.z})`}}><World c={{id: b.id, f, dur: b.audio, zoom: cam.z}} panel={sidePanel(b.id)} hideTitles={b.id === '2.2' || b.id === '2.3' ? ['hub'] : undefined} /></div></div> : null}
    {showWorld ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 185, height: 105, background: `linear-gradient(to bottom, transparent, ${C.bg})`, pointerEvents: 'none'}} /> : null}
    {seg.type === 'beat' && b.id === '0.1' ? <ColdOpen f={f} dur={b.audio} /> : null}
    {seg.type === 'beat' && cast ? <GlossaryScene id={b.id} f={f} dur={b.audio} card={m.card} def={m.def} /> : null}
    {seg.type === 'beat' ? <Hud chapter={b.chapter.title} ticket="DFBUGS-12673" /> : null}
    {seg.type === 'beat' && ch >= 1 ? <PhaseTracker current={Math.max(0, Math.min(PHASES_A.length - 1, ch - 1))} phases={PHASES_A} /> : null}
    {seg.type === 'beat' && PANEL_BEATS.has(b.id) ? <BeatPanel id={b.id} f={f} dur={b.audio} /> : null}
    {seg.type === 'beat' && FULL.has(b.id) && b.id !== '0.1' ? <BeatPanel id={b.id} f={f} dur={b.audio} /> : null}
    {seg.type === 'chapter' ? <ChapterCard n={seg.chapter.n} title={seg.chapter.title} sub={seg.chapter.sub} p={prog(frame - seg.from, 0, 30)} out={prog(frame - seg.from, seg.dur - 30, seg.dur)} /> : null}
    <Badge />
    {beats.map((beat) => <Sequence key={beat.id} from={beat.from + PAD_BEFORE} durationInFrames={beat.audio + 10}><Audio src={staticFile(`audio/dfbugs-12673/${beat.id}.wav`)} volume={0.72} /></Sequence>)}
    {cues.map((cue, k) => <Sequence key={k} from={cue.at} durationInFrames={sec(1.6)}><Audio src={staticFile(`sfx/${cue.name}.wav`)} volume={cue.v} /></Sequence>)}
  </AbsoluteFill>;
};
