import React from 'react';
import {C, sans} from '../theme';
import {Card, Region} from '../components/primitives';
import {prog} from '../lib/anim';

export type Box = [number, number, number, number];
type Node = {kind: string; name: string; role: string; lines: (s: string) => string[]; box: Box; color: string; nameSize?: number};

const PV = 'csivol-d734be860c';
const PVC = 'hammerdb-rhel9-rootdisk-mgd-grp';
const CLASS = 'powerstore-vrc-group-15m';
const KEY0 = 'csi-powerstore.dellemc.com/10.46.48.20-nvmetcp';
const KEY1 = 'csi-powerstore.dellemc.com/10.46.48.30-nvmetcp';

export const NODES: Record<string, Node> = {
  drpc: {kind: 'DRPlacementControl', name: 'dell-vm-placement-drpc', role: 'drives the move and records its state', lines: (s) => ['hub · openshift-gitops', s], box: [110, 120, 700, 185], color: C.orange},
  policy: {kind: 'DRPolicy', name: 'dr-policy-15m', role: 'pairs the sites and sets the recovery point', lines: (s) => ['hub · cluster scope', s], box: [850, 120, 420, 185], color: C.orange, nameSize: 20},
  s3: {kind: 'S3 bucket', name: 'ramen-metadata', role: 'holds the protected record of each volume', lines: (s) => ['hub · minio', s], box: [1310, 120, 520, 185], color: C.s3, nameSize: 20},

  vrg0: {kind: 'VolumeReplicationGroup', name: 'dell-vm-placement-drpc', role: 'tells this site what its job is', lines: (s) => ['spoke-0 · gitops-vms', s], box: [110, 470, 1090, 120], color: C.orange},
  vm0: {kind: 'VirtualMachine', name: 'hammerdb-rhel9', role: 'the guest that uses the disk', lines: (s) => ['spoke-0 · gitops-vms', s], box: [110, 640, 520, 160], color: C.green},
  pvc0: {kind: 'PersistentVolumeClaim', name: PVC, role: 'the request for the root disk', lines: (s) => ['spoke-0 · gitops-vms', s], box: [670, 640, 530, 160], color: C.blue, nameSize: 13},
  pv0: {kind: 'PersistentVolume', name: PV, role: 'the disk record, and where it is allowed to run', lines: (s) => ['spoke-0 · cluster scope', s], box: [110, 830, 1090, 180], color: C.dim},
  class0: {kind: 'VolumeReplicationClass', name: CLASS, role: "names this site's array and its node key", lines: (s) => ['spoke-0 · cluster scope', s], box: [110, 1020, 1090, 130], color: C.purple},
  nodes0: {kind: 'Node label · 3 workers', name: KEY0, role: 'the nodes that can reach this array', lines: (s) => ['spoke-0 · every worker', s], box: [110, 1180, 1090, 100], color: C.cyan, nameSize: 15},

  vrg1: {kind: 'VolumeReplicationGroup', name: 'dell-vm-placement-drpc', role: 'tells this site what its job is', lines: (s) => ['spoke-1 · gitops-vms', s], box: [1275, 470, 1095, 120], color: C.orange},
  vm1: {kind: 'VirtualMachine', name: 'hammerdb-rhel9', role: 'the guest record on the target', lines: (s) => ['spoke-1 · gitops-vms', s], box: [1275, 640, 340, 160], color: C.green, nameSize: 18},
  vmi1: {kind: 'VirtualMachineInstance', name: 'hammerdb-rhel9', role: 'the guest that must be placed on a node', lines: (s) => ['spoke-1 · gitops-vms', s], box: [1635, 640, 350, 160], color: C.pink, nameSize: 17},
  pvc1: {kind: 'PersistentVolumeClaim', name: PVC, role: 'the request, rebuilt on the target', lines: (s) => ['spoke-1 · gitops-vms', s], box: [2005, 640, 365, 160], color: C.blue, nameSize: 13},
  pv1: {kind: 'PersistentVolume', name: PV, role: 'the restored record, with its address', lines: (s) => ['spoke-1 · cluster scope', s], box: [1275, 830, 1095, 180], color: C.dim},
  class1: {kind: 'VolumeReplicationClass', name: CLASS, role: "names this site's array and its node key", lines: (s) => ['spoke-1 · cluster scope', s], box: [1275, 1020, 1095, 130], color: C.purple},
  nodes1: {kind: 'Node label · 3 workers', name: KEY1, role: 'the nodes that can reach this array', lines: (s) => ['spoke-1 · every worker', s], box: [1275, 1180, 1095, 100], color: C.cyan, nameSize: 15},

  arrayA: {kind: 'PowerStore array', name: 'VSA-A', role: 'holds the disks for spoke-0', lines: (s) => ['10.46.48.20 · NVMe/TCP', s], box: [130, 1450, 1050, 130], color: C.array, nameSize: 30},
  arrayB: {kind: 'PowerStore array', name: 'VSA-B', role: 'holds the promoted copy for spoke-1', lines: (s) => ['10.46.48.30 · NVMe/TCP', s], box: [1295, 1450, 1055, 130], color: C.array, nameSize: 30},
};
export const RECT = Object.fromEntries(Object.entries(NODES).map(([k, n]) => [k, n.box])) as Record<string, Box>;
export const FOCUS: Record<string, string[]> = {
  '2.1': ['drpc', 'vrg1'],
  '2.2': ['s3', 'vrg1', 'pv1'],
  '2.3': ['s3', 'pv1'],
  '2.4': ['pv1', 'vrg1'],
  '2.5': ['vrg1', 'pvc1', 'pv1'],
  '2.6': ['vmi1', 'pv1', 'nodes1'],
  '2.7': ['pv1', 'vmi1'],
  '3.5': ['pv1', 'vmi1', 'class1'],
  '4.1': ['class1', 'vrg1'],
  '4.2': ['class1', 'pv1'],
  '4.5': ['vrg1', 'pv1', 'class1'],
  '4.6': ['pv1', 'class1', 'nodes1'],
  '4.8': ['vmi1', 'pv1', 'nodes1'],
  '5.1': ['class1', 'pv1'],
  '5.2': ['vrg1', 'class1'],
  '5.3': ['vrg1', 'pv1'],
  '5.4': ['class1', 'vrg1'],
  '5.5': ['pv1', 'class1'],
  '5.6': ['class1', 'vrg1'],
  '6.1': ['drpc', 'vrg0', 'vrg1', 'pv0', 'pv1'],
  '6.3': ['class1', 'nodes1'],
};

// [beat, fraction, key, value] — drives card status, presence and the flip sound.
export const CH: [string, number, string, string][] = [
  ['2.1', 0.4, 'vrg1', 'Primary'],
  ['2.3', 0.3, 'pv1', 'downloaded with the source key'],
  ['2.5', 0.3, 'pvc1', 'Bound'],
  ['2.5', 0.5, 'pv1', 'created with the source key'],
  ['2.6', 0.3, 'vmi1', 'Pending · unschedulable'],
  ['4.6', 0.4, 'pv1', 'created with the target key'],
  ['4.8', 0.3, 'vmi1', 'Running'],
  ['5.1', 0.3, 'pv1', 'keeps the source key'],
  ['5.2', 0.3, 'pv1', 'keeps the source key'],
  ['5.3', 0.3, 'vrg1', 'ClusterDataError'],
];

const BAND: Record<string, string> = {
  drpc: 'hub', policy: 'hub', s3: 'hub',
  vrg0: 'spoke0', vm0: 'spoke0', pvc0: 'spoke0', pv0: 'spoke0', class0: 'spoke0', nodes0: 'spoke0', key0: 'spoke0',
  vrg1: 'spoke1', vm1: 'spoke1', vmi1: 'spoke1', pvc1: 'spoke1', pv1: 'spoke1', class1: 'spoke1', nodes1: 'spoke1', key1: 'spoke1',
  arrayA: 'arrayA', arrayB: 'arrayB',
};

const BASE: Record<string, string> = {
  drpc: 'Deployed · Protected · PeerReady',
  policy: '15m · async',
  s3: 'one record per protected volume',
  vrg0: 'Primary',
  vm0: 'Running',
  pvc0: 'Bound',
  pv0: 'Bound · affinity names the spoke-0 key',
  class0: 'accessibleTopology: spoke-0 key',
  nodes0: '3 workers · key = true',
  vrg1: 'Secondary',
  vm1: 'Starting',
  vmi1: 'not created',
  pvc1: 'waiting for the restore',
  pv1: 'not created yet',
  class1: 'accessibleTopology: spoke-1 key',
  nodes1: '3 workers · key = true',
  arrayA: 'Source · OK',
  arrayB: 'Destination · OK',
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
  const intro = phase(c.id) === 1 ? 0 : 1;
  const appearAll = c.id === '0.1' ? 0 : prog(c.f, -16, 34) * intro;
  const node = (key: string) => {
    const n = NODES[key];
    return <Card key={key} x={n.box[0]} y={n.box[1]} w={n.box[2]} kind={n.kind} name={n.name} role={n.role}
      lines={n.lines(status(key))} appear={appearAll} focus={focus(key)} hl={keys.includes(key) ? 0.26 : 0} exit={panel && !bandOn(BAND[key]) ? 1 : 0}
      color={n.color} detail={1} nameSize={n.nameSize ?? 22} />;
  };
  return <div style={{position: 'absolute', width: 2480, height: 1650}}>
    <Region b={{x: 70, y: 45, w: 2340, h: 285}} title="HUB · ocp-edge36" sub="the control record and the metadata store" color={C.blue} opacity={bandOpacity('hub')} hideTitle={bandHide('hub')} />
    <Region b={{x: 70, y: 400, w: 1170, h: 910}} title="SPOKE-0 · ocp-edge95" sub="SOURCE SITE in this example · VSA-A" color={C.spoke0} opacity={bandOpacity('spoke0')} hideTitle={bandHide('spoke0')} />
    <Region b={{x: 1235, y: 400, w: 1175, h: 910}} title="SPOKE-1 · ocp-edge97" sub="TARGET SITE in this example · VSA-B" color={C.spoke1} opacity={bandOpacity('spoke1')} hideTitle={bandHide('spoke1')} />
    <Region b={{x: 70, y: 1370, w: 1170, h: 250}} title="VSA-A · SOURCE ARRAY" color={C.array} opacity={bandOpacity('arrayA')} hideTitle={bandHide('arrayA')} />
    <Region b={{x: 1235, y: 1370, w: 1175, h: 250}} title="VSA-B · TARGET ARRAY" color={C.array} opacity={bandOpacity('arrayB')} hideTitle={bandHide('arrayB')} />

    {Object.keys(NODES).map((key) => node(key))}
    <svg width={2480} height={1650} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs>
        <marker id="tip12673" markerWidth={12} markerHeight={12} refX={9} refY={4} orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,8 L11,4 z" fill="context-stroke" /></marker>
      </defs>

      {on('drpc', 'vrg0') ? arrow('M810,292 C1100,350 1150,350 1180,468', C.cyan, true, 'delivers the work order', 1000, 352, prog(c.f, c.dur * 0.05, c.dur * 0.05 + 24)) : null}
      {on('drpc', 'vrg1') ? arrow('M810,292 C1400,350 2320,350 2320,468', C.cyan, true, null, 0, 0, prog(c.f, c.dur * 0.05, c.dur * 0.05 + 24)) : null}
      {on('s3', 'vrg1') ? arrow('M1570,305 C1900,350 2280,352 2280,468', C.purple, true, 'restores the records', 1900, 352, prog(c.f, c.dur * 0.08, c.dur * 0.08 + 24)) : null}

      {on('vrg0', 'vm0') ? arrow('M370,608 L370,636', C.green, false, null, 0, 0) : null}
      {on('vrg0', 'pvc0') ? arrow('M935,608 L935,636', C.blue, false, null, 0, 0) : null}
      {on('vm0', 'pvc0') ? arrow('M630,720 L668,720', C.dim, true, null, 0, 0) : null}
      {on('pvc0', 'pv0') ? arrow('M935,800 L935,828', C.purple, false, null, 0, 0) : null}

      {on('vrg1', 'vm1') ? arrow('M1445,608 L1445,636', C.green, false, null, 0, 0) : null}
      {on('vrg1', 'pvc1') ? arrow('M2185,608 L2185,636', C.blue, false, null, 0, 0) : null}
      {on('vm1', 'vmi1') ? arrow('M1615,720 L1633,720', C.dim, true, null, 0, 0) : null}
      {on('pvc1', 'pv1') ? arrow('M2185,800 L2185,828', C.purple, false, null, 0, 0) : null}

      {on('class1', 'vrg1') ? arrow('M1300,1018 C1248,950 1248,700 1278,600', C.cyan, true, null, 0, 0, prog(c.f, c.dur * 0.05, c.dur * 0.05 + 24)) : null}
      {on('vrg1', 'pv1') ? arrow('M2350,600 C2395,700 2395,790 2350,828', C.green, false, null, 0, 0, prog(c.f, c.dur * 0.1, c.dur * 0.1 + 24)) : null}
    </svg>
  </div>;
};

function arrow(d: string, color: string, dashed: boolean, label: string | null, lx: number, ly: number, opacity = 1) {
  if (opacity <= 0) return null;
  return <g opacity={opacity}>
    <path d={d} fill="none" stroke={color} strokeWidth={5} strokeDasharray={dashed ? '14 11' : undefined} markerEnd="url(#tip12673)" />
    {label ? <>
      <rect x={lx - 210} y={ly - 19} width={420} height={38} rx={10} fill={C.bg} opacity={0.95} />
      <text x={lx} y={ly + 7} textAnchor="middle" fill={color} fontSize={18} fontFamily={sans}>{label}</text>
    </> : null}
  </g>;
}
