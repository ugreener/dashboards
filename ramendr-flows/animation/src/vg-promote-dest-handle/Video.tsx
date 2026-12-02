import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {lerp, prog, progIO, sec} from '../lib/anim';
import {ChapterCard, Hud, TimelineBar, TEvent} from '../components/overlays';
import {DefinitionPanel, Def, PhaseTracker, Screenshot} from '../components/newcomer';
import {buildTimeline, PAD_BEFORE, Segment} from './timeline';
import {World, FOCUS, RECT, CH} from './World';
import {BeatPanel, GlossaryScene, PANEL_BEATS, PHASES, ColdOpen, ClosingCard} from './Panels';
import BEATS from './beats.json';
type Meta = {t?: string; screenshot?: string; focus?: {x: number; y: number; w: number; h: number}; caption?: string; define?: {term: string; text: string}; card?: {kind: string; name: string; role: string}; def?: Def; iw?: number; ih?: number; pad?: number; halo?: number};
const META = BEATS as Record<string, Meta>;
type Cam = {x: number; y: number; z: number; sx: number; sy: number};
const CAMS: Record<string, Partial<Cam>> = {
  '2.3': {x: 1917, y: 840, z: 0.6, sx: 1490, sy: 555},
};
const SHOT_ONLY = new Set(['2.1', '5.3']);
const SHOT_POS: Record<string, {x: number; y: number; w: number}> = {
  '2.1': {x: 235, y: 245, w: 1450},
  '2.3': {x: 150, y: 190, w: 900},
  '5.3': {x: 235, y: 275, w: 1450},
};
const fit = (id: string): Cam => {
  const side = (!!META[id]?.screenshot || PANEL_BEATS.has(id)) && !SHOT_ONLY.has(id);
  const keys = FOCUS[id] ?? [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const key of keys) { const r = RECT[key]; if (!r) continue; x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[0] + r[2]); y1 = Math.max(y1, r[1] + r[3]); }
  if (!Number.isFinite(x0)) { x0 = 70; y0 = 40; x1 = 2450; y1 = 1620; }
  const all = (test: (r: [number, number, number, number]) => boolean) => keys.length > 0 && keys.every(k => RECT[k] && test(RECT[k]));
  if (all(r => r[1] >= 1310)) y0 = 1240;
  else if (all(r => r[1] >= 420 && r[1] < 1310)) y0 = 420;
  else if (all(r => r[1] < 420)) y0 = 40;
  else y0 = y0 < 420 ? 40 : 420;
  const hasSource = keys.some(k => ['vrgSrc', 'vgrSrc', 'vgrcSrc', 'vsaA'].includes(k));
  const hasTarget = keys.some(k => ['vrgTgt', 'vgrTgt', 'vgrcTgt', 'csi', 'driver', 'vsaB'].includes(k));
  const hasHub = keys.some(k => ['drpc', 'policy', 's3', 'hubCtl'].includes(k));
  if (hasSource && hasTarget) { x0 = 70; x1 = 2505; }
  if (hasHub && !hasTarget) { x0 = 70; x1 = 2450; }
  if (all(r => r[0] < 1280)) { x0 = 70; x1 = 1280; }
  else if (all(r => r[0] >= 1330)) { x0 = 1330; x1 = 2505; }
  else if (all(r => r[1] < 420)) { x0 = 70; x1 = 2450; }
  x0 -= 30; x1 += 30; y1 += 60;
  const left = 35, right = side ? 825 : 1880, top = 210, bottom = META[id]?.define ? 735 : 900;
  const z = Math.min(1.2, (right - left) / (x1 - x0), (bottom - top) / (y1 - y0));
  return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, sx: (left + right) / 2, sy: (top + bottom) / 2, ...CAMS[id]};
};
const CLOCK: Record<string, string> = {
  '2.1': '18:23:50', '2.2': '18:24:06', '2.3': '18:25:51', '2.4': '18:24:47', '2.5': '18:25:51',
  '3.1': '18:25:52', '3.2': '18:25:52', '3.3': '18:25:52', '3.4': '18:25:52', '3.5': '18:25:52', '3.6': '18:25:52',
  '4.1': '18:25:53', '4.2': '18:25:53', '4.3': '18:25:53', '4.4': '18:25:54', '4.5': '18:25:54', '4.6': '18:25:54', '4.7': '18:25:54',
  '5.1': '18:25:54', '5.2': '18:28:34', '5.3': '18:28:34', '5.4': '18:28:34', '5.5': '18:28:34',
};
const CLOCK_LABELS: Record<string, string> = {
  '2.1': 'just before the loss', '2.4': 'VSA-B still up', '3.1': 'restore starts', '3.2': 'restore starts', '3.3': 'restore starts',
  '4.1': 'promotion starts', '4.2': 'promotion starts', '4.3': 'promotion starts',
};
const EVENTS: TEvent[] = [
  ['18:24:06', 'nodes suspended', C.amber],
  ['18:24:23', 'VSA-A powered off', C.red],
  ['18:25:51', 'first failover', C.blue],
  ['18:27:08', 'second failover', C.blue],
  ['18:28:31', 'last failover', C.blue],
];
const SFX: Record<string, [number, string, number][]> = {
  '0.1': [[.05, 'type', .2], [.5, 'whoosh', .2]],
  '0.3': [[.4, 'land', .2]],
  '2.2': [[.3, 'alert', .28]],
  '3.3': [[.4, 'alert', .22]],
  '4.4': [[.3, 'alert', .26]],
  '5.3': [[.2, 'tick', .16]],
  '6.8': [[.3, 'chime', .2]],
};

export const DestHandlePromote: React.FC<{chapters: number[]}> = ({chapters}) => {
  const frame = useCurrentFrame();
  const {segs} = buildTimeline(chapters);
  const beats = segs.filter((s): s is Extract<Segment, {type: 'beat'}> => s.type === 'beat');
  const seg = segs.find(s => frame >= s.from && frame < s.from + s.dur) ?? segs[segs.length - 1];
  if (!seg) return <AbsoluteFill style={{background: C.bg}}/>;
  const b = seg.type === 'beat' ? seg : beats.find(v => v.from >= seg.from) ?? beats[beats.length - 1];
  const i = beats.indexOf(b), prev = i > 0 && !b.afterChapter ? beats[i - 1].id : b.id;
  const f = seg.type === 'beat' ? frame - b.from - PAD_BEFORE : -PAD_BEFORE;
  const target = fit(b.id), old = fit(prev); const p = progIO(f, -PAD_BEFORE, sec(1.6));
  const cam = {x: lerp(old.x, target.x, p), y: lerp(old.y, target.y, p), z: lerp(old.z, target.z, p), sx: lerp(old.sx, target.sx, p), sy: lerp(old.sy, target.sy, p)};
  const ch = b.chapter.n, m = META[b.id] ?? {};
  const win = (a: number, z: number) => Math.min(prog(f, b.audio * a, b.audio * a + 22), 1 - prog(f, b.audio * z - 22, b.audio * z));
  const seen = new Map<string, {at: number; name: string; v: number}>();
  for (const beat of beats) {
    const base = beat.from + PAD_BEFORE; const list: [number, string, number][] = [...(SFX[beat.id] ?? [])];
    for (const [id, frac] of CH) if (id === beat.id) list.push([frac, 'flip', .18]);
    if (META[beat.id]?.screenshot) list.push([.14, 'whoosh', .16]);
    if (META[beat.id]?.card) list.push([.04, 'pop', .17]);
    for (const [frac, name, v] of list) { const at = base + Math.round(frac * beat.audio); const k = `${at}-${name}`; const cur = seen.get(k); if (!cur || cur.v < v) seen.set(k, {at, name, v}); }
  }
  const cues = [...seen.values()];
  const shot = SHOT_POS[b.id] ?? {x: 420, y: 245, w: 1450};
  const wideShot = !!m.screenshot && (!m.iw || m.iw <= 1450);
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%,#0b1320,${C.bg} 70%)`, overflow: 'hidden'}}>
    {ch >= 2 && !SHOT_ONLY.has(b.id) ? <div style={{position: 'absolute', transformOrigin: '0 0', transform: `translate(${cam.sx - cam.x * cam.z}px,${cam.sy - cam.y * cam.z}px) scale(${cam.z})`}}><World c={{id: b.id, f, dur: b.audio, zoom: cam.z}} panel={!!m.screenshot || PANEL_BEATS.has(b.id)}/></div> : null}
    {ch >= 2 ? <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 250, background: `linear-gradient(to bottom, ${C.bg} 0%, ${C.bg}e6 42%, ${C.bg}00 100%)`}}/> : null}
    {seg.type === 'beat' && ch === 0 ? <ColdOpen id={b.id} f={f} dur={b.audio}/> : null}
    {seg.type === 'beat' && ch === 1 ? <GlossaryScene id={b.id} f={f} dur={b.audio} card={m.card} def={m.def}/> : null}
    {seg.type === 'beat' && ch === 6 && b.id === '6.8' ? <ClosingCard f={f}/> : null}
    {seg.type === 'beat' ? <Hud chapter={b.chapter.title} clock={CLOCK_LABELS[b.id] ?? CLOCK[b.id] ?? null} ticket="unfiled bug"/> : null}
    {seg.type === 'beat' && ch >= 2 ? <PhaseTracker current={ch - 2} phases={PHASES}/> : null}
    {seg.type === 'beat' && ch >= 2 ? <TimelineBar now={CLOCK[b.id] ?? null} events={EVENTS} footnote={false}/> : null}
    {seg.type === 'beat' ? <BeatPanel id={b.id} f={f} dur={b.audio}/> : null}
    {seg.type === 'beat' && m.screenshot ? <Screenshot src={`evidence/vg-promote-dest-handle/${m.screenshot}`} date="2026-12-01" caption={m.caption ?? ''} focus={m.focus} a={win(.14, .98)} z={progIO(f, b.audio * .2, b.audio * .65)} y={shot.y} x={shot.x} w={shot.w} iw={m.iw ?? 1920} ih={m.ih ?? 1080} pad={m.pad} halo={m.halo} sourceLabel={wideShot ? 'hub console · recorded 1 Dec 2026' : 'hub console · recorded 1 Dec 2026'}/> : null}
    {seg.type === 'beat' && m.define ? <DefinitionPanel term={m.define.term} text={m.define.text} a={win(.05, .97)} bottom={150} opaque/> : null}
    {seg.type === 'chapter' ? <ChapterCard n={seg.chapter.n} title={seg.chapter.title} sub={seg.chapter.sub} p={prog(frame - seg.from, 0, 30)} out={prog(frame - seg.from, seg.dur - 30, seg.dur)}/> : null}
    {beats.map(beat => <Sequence key={beat.id} from={beat.from + PAD_BEFORE} durationInFrames={beat.audio + 10}><Audio src={staticFile(`audio/vg-promote-dest-handle/${beat.id}.wav`)} volume={.72}/></Sequence>)}
    {cues.map((cue, k) => <Sequence key={k} from={cue.at} durationInFrames={sec(1.6)}><Audio src={staticFile(`sfx/${cue.name}.wav`)} volume={cue.v}/></Sequence>)}
  </AbsoluteFill>;
};
