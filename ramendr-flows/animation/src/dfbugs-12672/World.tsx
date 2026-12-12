import React from 'react';
import {C, sans} from '../theme';
import {Card, Region} from '../components/primitives';
import {prog} from '../lib/anim';

export type Box = [number, number, number, number];
type Node = {kind: string; name: string; role: string; lines: (s: string) => string[]; box: Box; color: string; nameSize?: number};

const PV_R = 'csivol-d734be860c';
const PV_D = 'csivol-628ecf5101';
const PVC_R = 'hammerdb-rhel9-rootdisk-mgd-grp';
const PVC_D = 'hammerdb-rhel9-datadisk-mgd-grp';

export const NODES: Record<string, Node> = {
  drpc: {kind: 'DRPlacementControl', name: 'dell-vm-placement-drpc', role: 'the hub record that drives every move', lines: (s) => ['hub · openshift-gitops', s], box: [110, 120, 760, 185], color: C.orange},
  policy: {kind: 'DRPolicy', name: 'dell-drpolicy-430-15m', role: 'pairs the sites and sets the interval', lines: (s) => ['hub · cluster scope', s], box: [920, 120, 500, 185], color: C.orange, nameSize: 20},
  appset: {kind: 'ApplicationSet', name: 'dell-vm-workload', role: 'the Git definition Argo recreates', lines: (s) => ['hub · openshift-gitops', s], box: [1470, 120, 560, 185], color: C.pink, nameSize: 21},

  vrg0: {kind: 'VolumeReplicationGroup', name: 'dell-vm-placement-drpc', role: 'tells this site what its job is', lines: (s) => ['spoke-0 · gitops-vms', s], box: [110, 440, 1090, 110], color: C.orange},
  pvRoot0: {kind: 'PersistentVolume', name: PV_R, role: 'the root disk record, and its state', lines: (s) => ['spoke-0 · cluster scope', s], box: [110, 590, 520, 180], color: C.dim},
  pvData0: {kind: 'PersistentVolume', name: PV_D, role: 'the data disk record, and its state', lines: (s) => ['spoke-0 · cluster scope', s], box: [660, 590, 540, 180], color: C.dim},
  pvcRoot0: {kind: 'PersistentVolumeClaim', name: PVC_R, role: 'the restored root disk request', lines: (s) => ['spoke-0 · gitops-vms', s], box: [110, 810, 520, 140], color: C.blue, nameSize: 12},
  pvcData0: {kind: 'PersistentVolumeClaim', name: PVC_D, role: 'the restored data disk request', lines: (s) => ['spoke-0 · gitops-vms', s], box: [660, 810, 540, 140], color: C.blue, nameSize: 12},
  vm0: {kind: 'VirtualMachine', name: 'hammerdb-rhel9', role: 'the guest that returns with the disks', lines: (s) => ['spoke-0 · gitops-vms', s], box: [110, 990, 1090, 130], color: C.green, nameSize: 24},

  vrg1: {kind: 'VolumeReplicationGroup', name: 'dell-vm-placement-drpc', role: 'tells this site what its job is', lines: (s) => ['spoke-1 · gitops-vms', s], box: [1275, 440, 1095, 110], color: C.orange},
  pvRoot1: {kind: 'PersistentVolume', name: PV_R, role: 'the root disk record, and its state', lines: (s) => ['spoke-1 · cluster scope', s], box: [1275, 590, 520, 180], color: C.dim},
  pvData1: {kind: 'PersistentVolume', name: PV_D, role: 'the data disk record, and its state', lines: (s) => ['spoke-1 · cluster scope', s], box: [1825, 590, 545, 180], color: C.dim},
  pvcRoot1: {kind: 'PersistentVolumeClaim', name: PVC_R, role: 'the root disk request', lines: (s) => ['spoke-1 · gitops-vms', s], box: [1275, 810, 520, 140], color: C.blue, nameSize: 12},
  pvcData1: {kind: 'PersistentVolumeClaim', name: PVC_D, role: 'the data disk request', lines: (s) => ['spoke-1 · gitops-vms', s], box: [1825, 810, 545, 140], color: C.blue, nameSize: 12},
  vm1: {kind: 'VirtualMachine', name: 'hammerdb-rhel9', role: 'the guest while it runs here', lines: (s) => ['spoke-1 · gitops-vms', s], box: [1275, 990, 1095, 130], color: C.green, nameSize: 24},
};
export const RECT = Object.fromEntries(Object.entries(NODES).map(([k, n]) => [k, n.box])) as Record<string, Box>;

export const FOCUS: Record<string, string[]> = {
  '2.1': ['pvRoot0', 'pvData0', 'vrg0'],
  '2.2': ['pvRoot0', 'pvData0', 'vrg0'],
  '2.5': ['vm0', 'pvRoot0', 'pvData0'],
  '3.5': ['pvRoot0', 'pvData0', 'vm0'],
  '4.1': ['drpc', 'appset'],
  '4.2': ['vm1', 'pvRoot1', 'pvData1'],
  '4.3': ['pvRoot0', 'pvData0', 'vm0'],
  '4.4': ['pvRoot1', 'pvData1', 'vm1'],
  '4.5': ['pvRoot0', 'pvData0'],
  '4.6': ['pvRoot0', 'pvData0', 'vm0'],
  '4.8': ['vm0', 'pvRoot0', 'pvData0'],
  '6.1': ['pvRoot0', 'pvData0', 'vm0'],
};

export const CH: [string, number, string, string][] = [
  ['2.1', 0.2, 'pvRoot0', 'Released · Retain'],
  ['2.1', 0.2, 'pvData0', 'Released · Retain'],
  ['2.1', 0.3, 'pvcRoot0', 'deleted'],
  ['2.1', 0.3, 'pvcData0', 'deleted'],
  ['2.1', 0.4, 'vm0', 'not running'],
  ['2.2', 0.3, 'vrg0', 'Primary · restoring'],
  ['3.5', 0.3, 'pvRoot0', 'Bound · same UID'],
  ['3.5', 0.3, 'pvData0', 'Bound · same UID'],
  ['3.5', 0.4, 'vm0', 'Running'],
  ['4.2', 0.2, 'pvRoot0', 'Released · Retain'],
  ['4.2', 0.2, 'pvData0', 'Released · Retain'],
  ['4.2', 0.2, 'vm0', 'not running'],
  ['4.2', 0.2, 'vrg0', 'Secondary'],
  ['4.2', 0.2, 'pvRoot1', 'Bound · restore=True'],
  ['4.2', 0.2, 'pvData1', 'Bound · restore=True'],
  ['4.2', 0.2, 'vm1', 'Running'],
  ['4.2', 0.2, 'vrg1', 'Primary'],
  ['4.3', 0.4, 'pvRoot0', 'Bound · adopted'],
  ['4.3', 0.4, 'pvData0', 'Bound · adopted'],
  ['4.3', 0.4, 'vm0', 'Running'],
  ['4.3', 0.4, 'vrg0', 'Primary'],
  ['4.3', 0.4, 'pvRoot1', 'Released · Retain'],
  ['4.3', 0.4, 'pvData1', 'Released · Retain'],
  ['4.3', 0.4, 'vm1', 'deleted'],
  ['4.3', 0.4, 'vrg1', 'Secondary'],
  ['4.4', 0.4, 'pvRoot0', 'Released · Retain'],
  ['4.4', 0.4, 'pvData0', 'Released · Retain'],
  ['4.4', 0.4, 'vm0', 'deleted'],
  ['4.4', 0.4, 'vrg0', 'Secondary'],
  ['4.4', 0.4, 'pvRoot1', 'Bound · adopted'],
  ['4.4', 0.4, 'pvData1', 'Bound · adopted'],
  ['4.4', 0.4, 'vm1', 'Running'],
  ['4.4', 0.4, 'vrg1', 'Primary'],
  ['4.5', 0.3, 'pvRoot0', 'Released · no annotation'],
  ['4.5', 0.3, 'pvData0', 'Released · no annotation'],
  ['4.6', 0.4, 'pvRoot0', 'Bound · restore=True'],
  ['4.6', 0.4, 'pvData0', 'Bound · restore=True'],
  ['4.6', 0.4, 'vm0', 'Running'],
  ['4.6', 0.4, 'vrg0', 'Primary'],
  ['4.8', 0.2, 'vm0', 'Running'],
  ['4.8', 0.2, 'vrg0', 'Primary'],
  ['4.8', 0.2, 'pvRoot1', 'Released · Retain'],
  ['4.8', 0.2, 'pvData1', 'Released · Retain'],
  ['6.1', 0.2, 'pvRoot0', 'Bound · same UID'],
  ['6.1', 0.2, 'pvData0', 'Bound · same UID'],
  ['6.1', 0.2, 'vm0', 'Running'],
];

const BAND: Record<string, string> = {
  drpc: 'hub', policy: 'hub', appset: 'hub',
  vrg0: 'spoke0', pvRoot0: 'spoke0', pvData0: 'spoke0', pvcRoot0: 'spoke0', pvcData0: 'spoke0', vm0: 'spoke0',
  vrg1: 'spoke1', pvRoot1: 'spoke1', pvData1: 'spoke1', pvcRoot1: 'spoke1', pvcData1: 'spoke1', vm1: 'spoke1',
};

const BASE: Record<string, string> = {
  drpc: 'Protected · PeerReady',
  policy: 'Validated · 15m async',
  appset: 'Synced · Healthy',
  vrg0: 'Primary',
  pvRoot0: 'Bound · Retain · restore=True',
  pvData0: 'Bound · Retain · restore=True',
  pvcRoot0: 'Bound',
  pvcData0: 'Bound',
  vm0: 'Running',
  vrg1: 'Secondary',
  pvRoot1: 'Released · Retain',
  pvData1: 'Released · Retain',
  pvcRoot1: 'deleted',
  pvcData1: 'deleted',
  vm1: 'deleted',
};

export type Ctx = {id: string; f: number; dur: number; zoom: number};
const phase = (id: string) => Number(id.split('.')[0]);
const reached = (id: string, other: string) => {
  const [a, b] = id.split('.').map(Number);
  const [c, d] = other.split('.').map(Number);
  return a > c || (a === c && b >= d);
};

export const World: React.FC<{c: Ctx; panel?: boolean; hideTitles?: string[]}> = ({c, panel, hideTitles = []}) => {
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
  const oneBand = active.size === 1;
  const bandOpacity = (b: string) => (bandOn(b) ? 1 : oneBand ? 0 : 0.16);
  const bandHide = (b: string) => hideTitles.includes(b) || (oneBand ? !bandOn(b) : panel || !bandOn(b));
  const appearAll = c.id === '0.1' ? 0 : prog(c.f, -16, 34) * (phase(c.id) === 1 ? 0 : 1);
  const node = (key: string) => {
    const n = NODES[key];
    return <Card key={key} x={n.box[0]} y={n.box[1]} w={n.box[2]} kind={n.kind} name={n.name} role={n.role}
      lines={n.lines(status(key))} appear={appearAll} focus={focus(key)} hl={keys.includes(key) ? 0.26 : 0} exit={panel && !bandOn(BAND[key]) ? 1 : 0}
      color={n.color} detail={1} nameSize={n.nameSize ?? 22} />;
  };

  return <div style={{position: 'absolute', width: 2480, height: 1520}}>
    <Region b={{x: 70, y: 45, w: 2340, h: 285}} title="HUB · ocp-edge36" sub="the record, the policy and the Git definition" color={C.blue} opacity={bandOpacity('hub')} hideTitle={bandHide('hub')} />
    <Region b={{x: 70, y: 360, w: 1170, h: 820}} title="SPOKE-0 · ocp-edge95" sub="the return target in the recorded run" color={C.spoke0} opacity={bandOpacity('spoke0')} hideTitle={bandHide('spoke0')} />
    <Region b={{x: 1235, y: 360, w: 1175, h: 820}} title="SPOKE-1 · ocp-edge97" sub="the site the application leaves" color={C.spoke1} opacity={bandOpacity('spoke1')} hideTitle={bandHide('spoke1')} />

    {Object.keys(NODES).map((key) => node(key))}

    <svg width={2480} height={1520} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs>
        <marker id="tip12672" markerWidth={12} markerHeight={12} refX={9} refY={4} orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,8 L11,4 z" fill="context-stroke" /></marker>
      </defs>
      {on('vrg0', 'pvRoot0') ? arrow('M400,552 L400,588', C.purple, false, null, 0, 0) : null}
      {on('vrg0', 'pvData0') ? arrow('M900,552 L900,588', C.purple, false, null, 0, 0) : null}
      {on('pvRoot0', 'pvcRoot0') ? arrow('M370,772 L370,808', C.cyan, true, null, 0, 0) : null}
      {on('pvData0', 'pvcData0') ? arrow('M930,772 L930,808', C.cyan, true, null, 0, 0) : null}
      {on('pvcRoot0', 'vm0') ? arrow('M400,952 L400,988', C.green, false, null, 0, 0) : null}
      {on('vrg1', 'pvRoot1') ? arrow('M1565,552 L1565,588', C.purple, false, null, 0, 0) : null}
      {on('vrg1', 'pvData1') ? arrow('M2065,552 L2065,588', C.purple, false, null, 0, 0) : null}
      {on('pvRoot1', 'pvcRoot1') ? arrow('M1535,772 L1535,808', C.cyan, true, null, 0, 0) : null}
      {on('pvData1', 'pvcData1') ? arrow('M2095,772 L2095,808', C.cyan, true, null, 0, 0) : null}
      {on('pvcRoot1', 'vm1') ? arrow('M1565,952 L1565,988', C.green, false, null, 0, 0) : null}
    </svg>
  </div>;
};

function arrow(d: string, color: string, dashed: boolean, label: string | null, lx: number, ly: number, opacity = 1) {
  if (opacity <= 0) return null;
  return <g opacity={opacity}>
    <path d={d} fill="none" stroke={color} strokeWidth={5} strokeDasharray={dashed ? '14 11' : undefined} markerEnd="url(#tip12672)" />
    {label ? <>
      <rect x={lx - 210} y={ly - 19} width={420} height={38} rx={10} fill={C.bg} opacity={0.95} />
      <text x={lx} y={ly + 7} textAnchor="middle" fill={color} fontSize={18} fontFamily={sans}>{label}</text>
    </> : null}
  </g>;
}
