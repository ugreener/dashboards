import React from 'react';
import {C, mono, sans} from '../theme';
import {Card, Region} from '../components/primitives';
import {prog} from '../lib/anim';

export type Box = [number, number, number, number];
type Node = {kind: string; name: string; role: string; lines: (s: string) => string[]; box: Box; color: string; nameSize?: number};

export const NODES: Record<string, Node> = {
  row: {kind: 'Protected applications row', name: 'hammerdb-win-drpc', role: 'the status column an operator scans first', lines: (s) => ['DR Status', s], box: [110, 150, 690, 150], color: C.blue, nameSize: 21},
  pop: {kind: 'DR status popover', name: 'title and step train', role: 'opened from the row', lines: (s) => ['popover header', s], box: [850, 150, 690, 150], color: C.purple, nameSize: 21},
  banner: {kind: 'Success banner', name: 'the toast after the phase change', role: 'says the application is deployed', lines: (s) => ['top of the page', s], box: [1590, 150, 700, 150], color: C.green, nameSize: 20},

  drpc: {kind: 'DRPlacementControl', name: 'hammerdb-win-drpc', role: 'the record both the console and Ramen write', lines: (s) => ['hub · openshift-dr-ops', s], box: [110, 640, 1060, 140], color: C.orange},
  phase: {kind: 'Field on the record', name: 'status.phase', role: 'the stage of the action', lines: (s) => ['hub · openshift-dr-ops', s], box: [110, 810, 500, 130], color: C.cyan, nameSize: 24},
  prog: {kind: 'Field on the record', name: 'status.progression', role: 'the step inside that stage', lines: (s) => ['hub · openshift-dr-ops', s], box: [640, 810, 530, 130], color: C.amber, nameSize: 24},
  avail: {kind: 'Condition on the record', name: 'Available', role: 'what Ramen says about the action', lines: (s) => ['hub · openshift-dr-ops', s], box: [110, 970, 1060, 100], color: C.orange, nameSize: 22},

  vmT: {kind: 'VirtualMachine', name: 'hammerdb-win', role: 'the guest record on the target', lines: (s) => ['spoke-0 · hammerdb-win', s], box: [1275, 640, 500, 140], color: C.green, nameSize: 21},
  vmiT: {kind: 'VirtualMachineInstance', name: 'hammerdb-win', role: 'the guest that should be running', lines: (s) => ['spoke-0 · hammerdb-win', s], box: [1815, 640, 555, 140], color: C.pink, nameSize: 19},
  vrT: {kind: 'VolumeReplication', name: 'hammerdb-win-rootdisk', role: "the disk's replication state on the target", lines: (s) => ['spoke-0 · hammerdb-win', s], box: [1275, 810, 1095, 120], color: C.purple, nameSize: 19},
  pvcT: {kind: 'PersistentVolumeClaim', name: 'hammerdb-win-rootdisk', role: 'the disk request, promoted', lines: (s) => ['spoke-0 · hammerdb-win', s], box: [1275, 960, 1095, 110], color: C.blue, nameSize: 19},

  vmS: {kind: 'VirtualMachine', name: 'hammerdb-win', role: 'the guest record on the old site', lines: (s) => ['spoke-1 · hammerdb-win', s], box: [110, 1210, 600, 150], color: C.green, nameSize: 21},
  pvcS: {kind: 'PersistentVolumeClaim', name: 'hammerdb-win-rootdisk', role: 'the old disk request', lines: (s) => ['spoke-1 · hammerdb-win', s], box: [740, 1210, 560, 150], color: C.blue, nameSize: 19},
  cleanup: {kind: 'Source cleanup', name: 'the old Application and its disks', role: 'removed after the placement moves', lines: (s) => ['spoke-1 · gitops-vms', s], box: [1330, 1210, 1010, 150], color: C.amber, nameSize: 20},
};
export const RECT = Object.fromEntries(Object.entries(NODES).map(([k, n]) => [k, n.box])) as Record<string, Box>;
RECT.train = [110, 345, 2180, 135];
RECT.state = [1275, 1095, 1095, 60];

export const FOCUS: Record<string, string[]> = {
  '2.1': ['drpc', 'row', 'pop', 'banner'],
  '2.2': ['drpc', 'phase', 'row'],
  '2.3': ['row', 'pop', 'banner'],
  '2.4': ['pop', 'prog', 'drpc'],
  '2.5': ['banner', 'phase', 'prog'],
  '2.6': ['row', 'pop', 'banner'],
  '3.1': ['vmT', 'pvcT', 'cleanup'],
  '3.2': ['vmT', 'vmiT', 'vrT', 'pvcT'],
  '3.4': ['vrT', 'vmiT', 'pvcT'],
  '3.6': ['row', 'state'],
  '5.1': ['drpc', 'phase', 'prog'],
  '5.3': ['row', 'pop'],
  '5.4': ['pop', 'phase', 'prog'],
  '5.5': ['banner', 'prog', 'drpc'],
  '5.7': ['drpc'],
  '6.1': ['row', 'pop', 'banner'],
  '6.2': ['row', 'pop', 'banner', 'drpc'],
  '6.4': ['drpc'],
};

// [beat, fraction, key, value] — drives card status, presence and the flip sound.
export const CH: [string, number, string, string][] = [
  ['3.1', 0.2, 'prog', 'Cleaning Up'],
  ['3.1', 0.2, 'pop', '"Failover complete"'],
  ['3.1', 0.2, 'state', 'the guest runs on the target'],
  ['3.1', 0.4, 'cleanup', 'in progress'],
  ['3.2', 0.2, 'prog', 'WaitForReadiness'],
  ['3.2', 0.3, 'vmiT', 'absent'],
  ['3.2', 0.4, 'vrT', 'Completed=False (FailedToResync)'],
  ['3.2', 0.5, 'state', 'no guest anywhere on the target'],
  ['3.4', 0.2, 'pvcT', 'Bound to the promoted volume'],
  ['5.1', 0.3, 'row', 'FailingOver · in progress'],
  ['5.1', 0.3, 'pop', '"Failing over application to spoke-0"'],
  ['5.1', 0.3, 'banner', 'not raised yet'],
  ['5.1', 0.5, 'prog', 'WaitForReadiness'],
  ['5.3', 0.3, 'row', 'FailingOver · in progress'],
  ['5.4', 0.3, 'pop', '"Failing over application to spoke-0"'],
  ['5.5', 0.4, 'prog', 'Completed'],
  ['5.5', 0.6, 'banner', '"... failed over ... now deployed"'],
  ['6.1', 0.2, 'row', 'FailingOver · in progress'],
  ['6.1', 0.2, 'pop', '"Failing over application to spoke-0"'],
  ['6.1', 0.4, 'row', 'FailedOver · cleanup running'],
  ['6.1', 0.6, 'row', 'FailedOver · complete'],
  ['6.1', 0.6, 'pop', '"Failover complete" · 4 of 4'],
  ['6.2', 0.2, 'row', 'FailedOver · complete'],
  ['6.2', 0.2, 'pop', '"Failover complete" · 4 of 4'],
];

// Step train: four steps of a failover, one state each.
export const TRAIN = ['Preparing', 'Failover', 'Restoring', 'Clean up'];
export const TRAIN_STATE: Record<string, string> = {
  '3.2|0': 'done', '3.2|1': 'done', '3.2|2': 'running', '3.2|3': 'pending',
  '3.4|0': 'done', '3.4|1': 'done', '3.4|2': 'running', '3.4|3': 'pending',
  '5.1|0': 'done', '5.1|1': 'done', '5.1|2': 'running', '5.1|3': 'pending',
  '5.2|0': 'done', '5.2|1': 'done', '5.2|2': 'running', '5.2|3': 'pending',
  '5.5|0': 'done', '5.5|1': 'done', '5.5|2': 'done', '5.5|3': 'done',
  '6.1|0': 'done', '6.1|1': 'done', '6.1|2': 'done', '6.1|3': 'done',
  '6.2|0': 'done', '6.2|1': 'done', '6.2|2': 'done', '6.2|3': 'done',
};

const BAND: Record<string, string> = {
  row: 'console', pop: 'console', banner: 'console', train: 'console',
  drpc: 'hub', phase: 'hub', prog: 'hub', avail: 'hub',
  vmT: 'target', vmiT: 'target', vrT: 'target', pvcT: 'target', state: 'target',
  vmS: 'source', pvcS: 'source', cleanup: 'source',
};

const BASE: Record<string, string> = {
  row: 'FailedOver · green check',
  pop: '"Failover complete"',
  banner: '"... failed over" · "now deployed"',
  drpc: 'Protected=True · PeerReady=False',
  phase: 'FailedOver',
  prog: 'WaitForReadiness',
  avail: 'False · reason FailingOver',
  vmT: 'created by Argo CD',
  vmiT: 'absent',
  vrT: 'Completed=False (FailedToResync)',
  pvcT: 'Bound to the promoted volume',
  vmS: 'Running',
  pvcS: 'Bound',
  cleanup: 'not started',
};

export type Ctx = {id: string; f: number; dur: number; zoom: number};
const phase = (id: string) => Number(id.split('.')[0]);
const reached = (id: string, other: string) => {
  const [a, b] = id.split('.').map(Number);
  const [c, d] = other.split('.').map(Number);
  return a > c || (a === c && b >= d);
};

export const World: React.FC<{c: Ctx; panel?: boolean}> = ({c, panel}) => {
  const keys = FOCUS[c.id] ?? [];
  const status = (key: string) => {
    let v = BASE[key] ?? '';
    for (const [beat, frac, k, value] of CH) {
      if (k === key && reached(c.id, beat) && (c.id !== beat || c.f > c.dur * frac)) v = value;
    }
    return v;
  };
  const focus = (key: string) => (keys.length === 0 || keys.includes(key) ? 1 : panel ? 0.12 : 0.08);
  const on = (...k: string[]) => k.every((x) => keys.includes(x));
  const active = new Set(keys.map((k) => BAND[k]).filter(Boolean));
  const bandOn = (b: string) => keys.length === 0 || active.has(b);
  const bandOpacity = (b: string) => (panel && !bandOn(b) ? 0 : bandOn(b) ? 1 : 0.16);
  const bandHide = (b: string) => panel || !bandOn(b);
  const appearAll = c.id === '0.1' ? 0 : prog(c.f, -16, 34) * (phase(c.id) === 1 ? 0 : 1);
  const node = (key: string) => {
    const n = NODES[key];
    return <Card key={key} x={n.box[0]} y={n.box[1]} w={n.box[2]} kind={n.kind} name={n.name} role={n.role}
      lines={n.lines(status(key))} appear={appearAll} focus={focus(key)} hl={keys.includes(key) ? 0.26 : 0} exit={panel && !bandOn(BAND[key]) ? 1 : 0}
      color={n.color} detail={1} nameSize={n.nameSize ?? 22} />;
  };
  const trainOp = focus('train') * appearAll;

  return <div style={{position: 'absolute', width: 2480, height: 1520}}>
    <Region b={{x: 70, y: 45, w: 2340, h: 470}} title="HUB CONSOLE" sub="Fleet management › Disaster recovery › Protected applications" color={C.blue} opacity={bandOpacity('console')} hideTitle={bandHide('console')} />
    <Region b={{x: 70, y: 560, w: 1140, h: 520}} title="HUB · ocp-edge36" sub="the record behind every surface" color={C.blue} opacity={bandOpacity('hub')} hideTitle={bandHide('hub')} />
    <Region b={{x: 1235, y: 560, w: 1175, h: 520}} title="SPOKE-0 · ocp-edge95" sub="TARGET SITE of the recorded failover" color={C.spoke0} opacity={bandOpacity('target')} hideTitle={bandHide('target')} />
    <Region b={{x: 70, y: 1120, w: 2340, h: 330}} title="SPOKE-1 · ocp-edge97" sub="SOURCE SITE · the site that was left" color={C.spoke1} opacity={bandOpacity('source')} hideTitle={bandHide('source')} />

    {Object.keys(NODES).map((key) => node(key))}

    <div style={{position: 'absolute', left: 110, top: 345, width: 2180, opacity: trainOp, fontFamily: sans}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 0}}>
        {TRAIN.map((t, i) => {
          const st = TRAIN_STATE[`${c.id}|${i}`] ?? (i < 3 ? 'done' : 'running');
          const col = st === 'done' ? C.green : st === 'running' ? C.amber : C.faint;
          return <React.Fragment key={t}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <div style={{width: 34, height: 34, borderRadius: 17, border: `2.5px solid ${col}`, background: st === 'done' ? `${col}33` : C.bg, color: col, fontFamily: mono, fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{st === 'done' ? '✓' : i + 1}</div>
              <div style={{fontSize: 22, color: st === 'running' ? C.text : C.dim, fontWeight: st === 'running' ? 700 : 500, whiteSpace: 'nowrap'}}>{t}</div>
            </div>
            {i < TRAIN.length - 1 ? <div style={{flex: 1, height: 3, margin: '0 18px', background: i < 2 ? C.green : C.border, opacity: 0.7}} /> : null}
          </React.Fragment>;
        })}
      </div>
      <div style={{marginTop: 12, fontFamily: mono, fontSize: 17, color: C.faint}}>the step train inside the popover · "3 of 4 steps completed"</div>
    </div>

    <div style={{position: 'absolute', left: 1275, top: 1095, width: 1095, opacity: focus('state') * appearAll, fontFamily: sans, fontSize: 22, color: C.red, fontWeight: 600}}>{status('state')}</div>

    <svg width={2480} height={1520} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs>
        <marker id="tip12492" markerWidth={12} markerHeight={12} refX={9} refY={4} orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,8 L11,4 z" fill="context-stroke" /></marker>
      </defs>

      {on('drpc', 'phase') ? arrow('M360,782 L360,808', C.cyan, false, null, 0, 0) : null}
      {on('drpc', 'prog') ? arrow('M900,782 L900,808', C.cyan, false, null, 0, 0) : null}
      {on('drpc', 'avail') ? arrow('M640,782 C640,900 620,930 640,968', C.cyan, false, null, 0, 0) : null}
      {on('phase', 'row') ? arrow('M360,808 C360,600 500,420 500,302', C.orange, true, 'phase drives the row', 640, 470, prog(c.f, c.dur * 0.05, c.dur * 0.05 + 24)) : null}
      {on('prog', 'pop') ? arrow('M905,808 C905,600 1000,420 1000,302', C.amber, true, 'progression drives the steps', 1340, 430, prog(c.f, c.dur * 0.1, c.dur * 0.1 + 24)) : null}
      {on('phase', 'banner') ? arrow('M360,808 C360,500 1500,420 1800,302', C.red, true, 'the phase change fires the toast', 1660, 520, prog(c.f, c.dur * 0.15, c.dur * 0.15 + 24)) : null}
      {on('vmiT', 'state') ? arrow('M2090,782 L2090,1092', C.red, false, null, 0, 0) : null}
      {on('vrT', 'vmiT') ? arrow('M1815,782 C1815,740 1850,720 1880,782', C.red, false, null, 0, 0) : null}
    </svg>
  </div>;
};

function arrow(d: string, color: string, dashed: boolean, label: string | null, lx: number, ly: number, opacity = 1) {
  if (opacity <= 0) return null;
  return <g opacity={opacity}>
    <path d={d} fill="none" stroke={color} strokeWidth={5} strokeDasharray={dashed ? '14 11' : undefined} markerEnd="url(#tip12492)" />
    {label ? <>
      <rect x={lx - 250} y={ly - 19} width={500} height={38} rx={10} fill={C.bg} opacity={0.95} />
      <text x={lx} y={ly + 7} textAnchor="middle" fill={color} fontSize={18} fontFamily={sans}>{label}</text>
    </> : null}
  </g>;
}
