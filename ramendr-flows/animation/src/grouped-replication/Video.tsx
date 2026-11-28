import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, mono, sans} from '../theme';
import {lerp, prog, progIO, sec} from '../lib/anim';
import {ChapterCard, Hud} from '../components/overlays';
import {Def} from '../components/newcomer';
import {buildTimeline, PAD_BEFORE, Segment} from './timeline';
import {World, FOCUS, RECT, REGIONS, REGION_OF} from './World';
import {BeatPanel, CodePanel, GlossaryScene, TEXT_BEATS, YAML_BEATS} from './Panels';
import BEATS from './beats.json';

type Meta = {card?: {kind: string; name: string; role: string}; def?: Def};
const META = BEATS as Record<string, Meta>;

type Cam = {x: number; y: number; z: number; sx: number; sy: number};
const CAMS: Record<string, Partial<Cam>> = {'2.2': {sx: 990}, '2.3': {x: 450, y: 480, z: 2.4}, '4.3': {sy: 600}, '5.2': {x: 1310, y: 1065, z: 1.3}, '5.4': {y: 800}};

const fit = (id: string): Cam => {
  const keys = FOCUS[id] ?? Object.keys(RECT);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const key of keys) {
    const r = RECT[key];
    if (!r) continue;
    x0 = Math.min(x0, r[0]);
    y0 = Math.min(y0, r[1]);
    x1 = Math.max(x1, r[0] + r[2]);
    y1 = Math.max(y1, r[1] + r[3]);

  }
  if (!Number.isFinite(x0)) {
    x0 = 60;
    y0 = 80;
    x1 = 2440;
    y1 = 1420;
  }
  const regionKeys = new Set(keys.map((k) => REGION_OF[k]).filter(Boolean));
  if (regionKeys.size === 1) {
    const reg = REGIONS.find((g) => g.key === [...regionKeys][0]);
    if (reg) y0 = Math.min(y0, reg.b.y - 10);
  }
  x0 -= 70;
  x1 += 70;
  y0 -= 70;
  y1 += 90;
  const left = 35;
  const right = 1880;
  const top = 210;
  const bottom = 900;
  const z = Math.min(1.25, (right - left) / (x1 - x0), (bottom - top) / (y1 - y0));
  return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, sx: (left + right) / 2, sy: (top + bottom) / 2, ...CAMS[id]};
};

const SFX: Record<string, [number, string, number][]> = {
  '0.1': [[0.05, 'type', 0.2], [0.5, 'whoosh', 0.2]],
  '1.1': [[0.05, 'pop', 0.15]],
  '2.1': [[0.05, 'whoosh', 0.2], [0.3, 'pop', 0.15]],
  '3.1': [[0.05, 'whoosh', 0.18]],
  '3.2': [[0.05, 'pop', 0.15]],
  '3.3': [[0.05, 'flip', 0.2]],
  '5.1': [[0.05, 'pop', 0.15]],
  '5.2': [[0.05, 'pop', 0.15]],
  '5.3': [[0.05, 'whoosh', 0.2]],
  '5.4': [[0.05, 'whoosh', 0.2]],
  '5.5': [[0.2, 'chime', 0.18]],
  '6.1': [[0.05, 'pop', 0.15]],
  '7.1': [[0.05, 'pop', 0.15]],
  '8.2': [[0.4, 'chime', 0.22]],
};

const Badge: React.FC = () => (
  <div style={{position: 'absolute', left: 36, bottom: 28, padding: '8px 16px', borderRadius: 10, background: C.panel, border: `1.5px solid ${C.amber}`, color: C.amber, fontFamily: mono, fontSize: 16, letterSpacing: 1.2, zIndex: 60}}>
    ARCHITECTURAL EXAMPLE · NOT A RECORDED RUN
  </div>
);

const isWorld = (ch: number) => ch >= 2 && ch <= 5;
const PANEL_ONLY = new Set(['3.3']);
const isGlossary = (ch: number) => ch === 1;

export const GroupedReplication: React.FC<{chapters: number[]}> = ({chapters}) => {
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
  const cues = beats.flatMap((beat) => {
    const base = beat.from + PAD_BEFORE;
    const list: [number, string, number][] = [...(SFX[beat.id] ?? [])];
    if (META[beat.id]?.card) list.push([0.04, 'pop', 0.17]);
    return list.map(([frac, name, v]) => ({at: base + Math.round(frac * beat.audio), name, v}));
  });
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%,#0b1320,${C.bg} 70%)`, overflow: 'hidden'}}>
      {seg.type === 'beat' && b.id === '0.1' ? (
        <div style={{position: 'absolute', left: 0, top: 0, opacity: 0.18, transformOrigin: '0 0', transform: 'translate(335px,300px) scale(0.5)'}}>
          <World c={{id: '0.1', f, dur: b.audio, zoom: 0.5}} />
        </div>
      ) : null}
      {isWorld(ch) && !PANEL_ONLY.has(b.id) ? (
        <div style={{position: 'absolute', transformOrigin: '0 0', transform: `translate(${cam.sx - cam.x * cam.z}px,${cam.sy - cam.y * cam.z}px) scale(${cam.z})`}}>
          <World c={{id: b.id, f, dur: b.audio, zoom: cam.z}} />
        </div>
      ) : null}
      {seg.type === 'beat' && isGlossary(ch) ? <GlossaryScene id={b.id} f={f} dur={b.audio} card={m.card} def={m.def} /> : null}
      {seg.type === 'beat' ? <Hud chapter={b.chapter.title} clock={null} ticket="GROUPED REPLICATION" /> : null}
      {seg.type === 'beat' && TEXT_BEATS.has(b.id) ? <BeatPanel id={b.id} f={f} dur={b.audio} /> : null}
      {seg.type === 'beat' && YAML_BEATS.has(b.id) ? <CodePanel id={b.id} f={f} dur={b.audio} /> : null}
      {seg.type === 'chapter' ? <ChapterCard n={seg.chapter.n} title={seg.chapter.title} sub={seg.chapter.sub} p={prog(frame - seg.from, 0, 30)} out={prog(frame - seg.from, seg.dur - 30, seg.dur)} /> : null}
      <Badge />
      {beats.map((beat) => (
        <Sequence key={beat.id} from={beat.from + PAD_BEFORE} durationInFrames={beat.audio + 10}>
          <Audio src={staticFile(`audio/grouped-replication/${beat.id}.wav`)} volume={0.72} />
        </Sequence>
      ))}
      {cues.map((cue, k) => (
        <Sequence key={k} from={cue.at} durationInFrames={sec(1.6)}>
          <Audio src={staticFile(`sfx/${cue.name}.wav`)} volume={cue.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
