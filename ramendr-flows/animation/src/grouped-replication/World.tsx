import React from 'react';
import {C, mono, sans} from '../theme';
import {Card, Region} from '../components/primitives';
import {prog} from '../lib/anim';

export type Box = [number, number, number, number];
type Node = {kind: string; name: string; role: string; scope: string; lines?: string[]; box: Box; color: string; nameSize?: number};

export const NODES: Record<string, Node> = {
  vm: {kind: 'VirtualMachine', name: 'hammerdb-rhel9', role: 'the database that owns the disks', scope: 'namespace hammerdb · mounts both claims', box: [100, 170, 700, 120], color: C.green},
  pvc1: {kind: 'PersistentVolumeClaim', name: 'hammerdb-rhel9-rootdisk-grp', role: 'the root disk', scope: '35Gi · powerstore-sc-group', box: [100, 330, 700, 105], color: C.dim},
  pvc2: {kind: 'PersistentVolumeClaim', name: 'hammerdb-rhel9-datadisk-grp', role: 'the data disk', scope: '20Gi · powerstore-sc-group', box: [100, 460, 700, 105], color: C.dim},
  sc: {kind: 'StorageClass', name: 'powerstore-sc-group', role: 'creates the group disks', scope: 'labels: storageid / replicationid / groupreplicationid', box: [920, 170, 780, 115], color: C.amber},
  vgrc: {kind: 'VolumeGroupReplicationClass', name: 'powerstore-vgrc-15m', role: 'how the group is copied', scope: 'groupreplicationid 4251c970ec7af885d6ec79c1d2c40661', lines: ['groupreplicationid 4251c970ec7af885d6ec79c1d2c40661', 'resync-on-primary: true'], box: [920, 320, 780, 125], color: C.amber},
  vrc: {kind: 'VolumeReplicationClass', name: 'powerstore-vrc-group-15m', role: 'class for the internal group copy', scope: 'replicationid a906f2ca7dcc4f6f804b9628ae5c71fd', lines: ['replicationid a906f2ca7dcc4f6f804b9628ae5c71fd', 'companion, not per volume'], box: [920, 480, 780, 125], color: C.amber},
  policy: {kind: 'DRPolicy', name: 'dr-policy-15m', role: 'which clusters and how often', scope: 'spoke-0 + spoke-1 · 15m interval', lines: ['spoke-0 + spoke-1 · 15m interval', 'peer class powerstore-sc-group · grouping: true'], box: [920, 770, 780, 115], color: C.orange},
  drpc: {kind: 'DRPlacementControl', name: 'hammerdb-drpc', role: 'protect this application', scope: 'namespace hammerdb · selector appname=hammerdb-rhel9-grp', box: [920, 935, 780, 110], color: C.orange},
  vrg: {kind: 'VolumeReplicationGroup', name: 'hammerdb-drpc', role: 'reports protection', scope: 'namespace openshift-dr-ops · Primary on the source', box: [920, 1075, 780, 105], color: C.orange},
  vgr: {kind: 'VolumeGroupReplication', name: 'vgr-4251c970ec7af885d6ec79c1d2c40661-hammerdb-drpc', role: 'the group object Ramen creates', scope: '', lines: ['classes: powerstore-vgrc-15m + powerstore-vrc-group-15m', 'state Primary'], box: [920, 1215, 780, 150], color: C.orange, nameSize: 18},
  gvr: {kind: 'VolumeReplication', name: 'vr-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d', role: 'the internal group copy', scope: '', lines: ['dataSource.kind VolumeGroupReplication', 'class powerstore-vrc-group-15m · Ramen selected it'], box: [100, 800, 700, 125], color: C.purple, nameSize: 18},
  vg: {kind: 'Volume Group', name: 'vg-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d-VSA-A-Fifteen_Minutes', role: 'the group on the source array', scope: 'members: both claims · protection policy attached', box: [100, 960, 700, 130], color: C.blue, nameSize: 14},
  session: {kind: 'Replication Session', name: 'VSA-A → VSA-B', role: 'the actual copy', scope: 'async · 15m RPO · state OK', box: [100, 1110, 700, 110], color: C.green},
  vsaA: {kind: 'PowerStore array', name: 'VSA-A', role: 'source array', scope: 'spoke-0 · serving node', box: [1820, 170, 580, 140], color: C.blue},
  vsaB: {kind: 'PowerStore array', name: 'VSA-B', role: 'target array', scope: 'spoke-1 · destination group', box: [1820, 1120, 580, 140], color: C.blue},
};

export const RECT = {...Object.fromEntries(Object.entries(NODES).map(([k, n]) => [k, n.box])), group: [80, 315, 740, 310] as Box} as Record<string, Box>;

export const REGIONS: {key: string; b: {x: number; y: number; w: number; h: number}; title: string; sub?: string; color: string}[] = [
  {key: 'app', b: {x: 60, y: 80, w: 780, h: 620}, title: 'THE APPLICATION', sub: 'one database, two claims', color: C.green},
  {key: 'classes', b: {x: 880, y: 80, w: 860, h: 620}, title: 'WHAT YOU CREATE', sub: 'classes, labels and the policy', color: C.amber},
  {key: 'ramen', b: {x: 880, y: 740, w: 860, h: 640}, title: 'RAMEN ON THE HUB', sub: 'the booking and the group object', color: C.orange},
  {key: 'storage', b: {x: 60, y: 740, w: 780, h: 640}, title: 'CSI-ADDONS + DELL DRIVER', sub: 'the internal copy and the array', color: C.purple},
  {key: 'arrays', b: {x: 1780, y: 80, w: 660, h: 1300}, title: 'THE ARRAYS', sub: 'VSA-A to VSA-B', color: C.blue},
];

export const REGION_OF: Record<string, string> = {
  vm: 'app', pvc1: 'app', pvc2: 'app', group: 'app',
  sc: 'classes', vgrc: 'classes', vrc: 'classes',
  policy: 'ramen', drpc: 'ramen', vrg: 'ramen', vgr: 'ramen',
  gvr: 'storage', vg: 'storage', session: 'storage',
  vsaA: 'arrays', vsaB: 'arrays',
};

export const TOPMOST: Record<string, string> = {app: 'vm', classes: 'sc', ramen: 'policy', storage: 'gvr', arrays: 'vsaA'};

export const FOCUS: Record<string, string[]> = {
  '2.1': ['vm', 'pvc1', 'pvc2', 'group'],
  '2.2': ['pvc1', 'pvc2', 'group'],
  '2.3': ['group'],
  '3.1': ['sc', 'vgrc'],
  '3.2': ['sc', 'vgrc', 'vrc'],
  '3.4': ['sc', 'vgrc', 'vrc'],
  '3.5': ['policy', 'sc', 'vgrc', 'vrc'],
  '4.1': ['policy'],
  '4.2': ['drpc'],
  '4.3': ['drpc', 'group', 'pvc1', 'pvc2'],
  '5.1': ['vrg'],
  '5.2': ['vgr'],
  '5.3': ['gvr'],
  '5.4': ['vg', 'session', 'vsaB'],
  '5.5': ['vrg', 'drpc'],
};

type Edge = {d: string; label?: string; lx?: number; ly?: number; color: string; intro: string; src: string; dst: string; dashed?: boolean; end: [number, number]; ang: number};
const EDGES: Record<string, Edge> = {
  uses: {d: 'M820,460 C860,360 880,260 918,235', color: C.blue, intro: '2.1', src: 'group', dst: 'sc', end: [918, 235], ang: 0},
  select1: {d: 'M1700,822 C1770,822 1770,400 1702,382', color: C.orange, intro: '3.5', src: 'policy', dst: 'vgrc', end: [1702, 382], ang: 180},
  select2: {d: 'M1700,822 C1778,822 1778,542 1702,542', color: C.orange, intro: '3.5', src: 'policy', dst: 'vrc', end: [1702, 542], ang: 180},
  vgrGvr: {d: 'M920,1265 C860,1265 860,860 802,860', label: 'creates', lx: 860, ly: 1080, color: C.purple, intro: '5.3', src: 'vgr', dst: 'gvr', end: [800, 860], ang: 180},
  gvrVrc: {d: 'M800,860 C850,860 898,860 898,820 L898,550 L918,550', label: 'names', lx: 950, ly: 720, color: C.purple, intro: '5.3', src: 'gvr', dst: 'vrc', end: [918, 550], ang: 0, dashed: true},
  gvrVg: {d: 'M450,925 L450,958', color: C.blue, intro: '5.4', src: 'gvr', dst: 'vg', end: [450, 958], ang: 90},
  vgSession: {d: 'M450,1070 L450,1108', color: C.green, intro: '5.4', src: 'vg', dst: 'session', end: [450, 1108], ang: 90},
  sessionVsaB: {d: 'M800,1165 C835,1165 850,1210 850,1260 L850,1360 Q850,1390 880,1390 L1810,1390 Q1840,1390 1840,1360 L1840,1262', label: 'copies to', lx: 1760, ly: 1300, color: C.green, intro: '5.4', src: 'session', dst: 'vsaB', end: [1820, 1262], ang: 270},
  selector: {d: 'M920,990 C920,990 920,800 912,760 C900,700 850,560 820,447', color: C.orange, intro: '4.3', src: 'drpc', dst: 'group', end: [820, 447], ang: 180, dashed: true},
  vrgDrpc: {d: 'M1700,1128 C1730,1128 1730,990 1702,990', color: C.cyan, intro: '5.5', src: 'vrg', dst: 'drpc', end: [1702, 990], ang: 180, dashed: true},
};

export type Ctx = {id: string; f: number; dur: number; zoom: number};
const phase = (id: string) => Number(id.split('.')[0]);
const reached = (id: string, other: string) => {
  const [a, b] = id.split('.').map(Number);
  const [c, d] = other.split('.').map(Number);
  return a > c || (a === c && b >= d);
};

export const World: React.FC<{c: Ctx}> = ({c}) => {
  const keys = FOCUS[c.id] ?? [];
  const focus = (key: string) => {
    if (keys.length === 0 || keys.includes(key)) return 1;
    if (keys.includes('group') && (key === 'pvc1' || key === 'pvc2' || key === 'vm')) return 0.35;
    return 0.08;
  };
  const chapter = phase(c.id);
  const firstWorldChapter = c.id === '2.1';
  const groupFocus = keys.length === 0 || keys.some((k) => ['group', 'pvc1', 'pvc2', 'vm'].includes(k)) ? 1 : 0.15;

  const edgeG = (key: string) => {
    const e = EDGES[key];
    if (!reached(c.id, e.intro)) return null;
    const introCh = phase(e.intro);
    const focusOp = keys.length === 0 ? 1 : keys.includes(e.src) && keys.includes(e.dst) ? 1 : keys.includes(e.src) || keys.includes(e.dst) ? 0.35 : 0.12;
    const op = introCh === chapter ? focusOp : 0.18;
    const draw = c.id === e.intro ? prog(c.f, c.dur * 0.16, c.dur * 0.16 + 30) : 1;
    if (draw <= 0.01) return null;
    return (
      <g key={key} opacity={op}>
        <path d={e.d} stroke={e.color} strokeOpacity={0.16} strokeWidth={9} fill="none" pathLength={1} strokeDasharray={`${draw} 1`} />
        <path d={e.d} stroke={e.color} strokeWidth={4} fill="none" pathLength={1} strokeDasharray={`${draw} 1`} strokeLinecap="round" style={e.dashed ? {strokeDasharray: '0.012 0.012', opacity: Math.min(1, draw * 1.6)} : undefined} opacity={e.dashed ? undefined : 1} />
        <polygon points="0,-8 15,0 0,8" fill={e.color} transform={`translate(${e.end[0]},${e.end[1]}) rotate(${e.ang})`} opacity={draw > 0.9 ? 1 : 0} />
        {e.label && draw > 0.55 ? (
          <g transform={`translate(${e.lx},${e.ly})`}>
            <rect x={-e.label.length * 6.3 - 14} y={-19} width={e.label.length * 12.6 + 28} height={38} rx={19} fill={C.bg} stroke={e.color} strokeWidth={1.8} />
            <text x={0} y={7} textAnchor="middle" fill={e.color} fontFamily={mono} fontSize={20} fontWeight={600}>{e.label}</text>
          </g>
        ) : null}
      </g>
    );
  };

  return (
    <div style={{position: 'absolute', width: 2500, height: 1500}}>
      {REGIONS.map((r) => {
        const active = keys.length === 0 || keys.some((k) => REGION_OF[k] === r.key);
        return (
          <div key={r.key} style={{position: 'absolute', inset: 0, opacity: active ? 1 : 0.12}}>
            <Region b={r.b} title={r.title} sub={r.sub} color={r.color} hideTitle={phase(c.id) >= 3 && !active} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 80, top: 315, width: 740, height: 310, border: `2px dashed ${C.green}`, borderRadius: 18, opacity: groupFocus, background: `${C.green}08`}}>
        <div style={{position: 'absolute', left: 20, top: -16, padding: '4px 14px', borderRadius: 12, background: C.bg, boxShadow: `0 0 0 8px ${C.bg}`, border: `1.5px solid ${C.green}`, fontFamily: mono, fontSize: 17, color: C.green}}>DRPC selector · appname=hammerdb-rhel9-grp</div>
        <div style={{position: 'absolute', left: 20, top: 272, padding: '4px 14px', borderRadius: 12, background: C.bg, border: `1.5px solid ${C.purple}`, fontFamily: mono, fontSize: 16, color: C.purple}}>consistency-group: 4251c970ec7af885d6ec79c1d2c40661</div>
      </div>
      {Object.entries(NODES).map(([key, n], i) => {
        const appear = firstWorldChapter ? prog(c.f, -12 + i * 5, 32 + i * 5) : 1;
        return (
          <Card
            key={key}
            x={n.box[0]}
            y={n.box[1]}
            w={n.box[2]}
            kind={n.kind}
            name={n.name}
            role={n.role}
            lines={n.lines ?? [n.scope]}
            appear={appear}
            focus={focus(key)}
            hl={keys.includes(key) ? 0.22 : 0}
            color={n.color}
            nameSize={n.nameSize ?? 22}
            detail={Math.max(0, Math.min(1, (c.zoom - 0.65) / 0.2))}
          />
        );
      })}
      <svg width={2500} height={1500} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
        {Object.keys(EDGES).map((k) => edgeG(k))}
      </svg>
    </div>
  );
};
