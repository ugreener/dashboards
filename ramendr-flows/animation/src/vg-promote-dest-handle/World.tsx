import React from 'react';
import {C, mono, sans} from '../theme';
import {Card, Region} from '../components/primitives';
import {prog} from '../lib/anim';

export type Box = [number, number, number, number];
type Node = {kind: string; name: string; role: string; scope: string; box: Box; color: string; nameSize?: number};
export const NODES: Record<string, Node> = {
  drpc: {kind: 'DRPlacementControl', name: 'hammerdb-drpc', role: 'the hub control sheet for one application', scope: 'hub · openshift-dr-ops', box: [120, 100, 520, 185], color: C.orange},
  policy: {kind: 'DRPolicy', name: 'dell-drpolicy-430-15m', role: 'two sites and a 15-minute data-loss budget', scope: 'hub · cluster scope', box: [720, 100, 520, 185], color: C.orange},
  s3: {kind: 'S3 bucket', name: 'ramen-metadata', role: 'the archive the target restores from', scope: 'MinIO on hub · bucket', box: [1320, 100, 520, 185], color: C.s3},
  hubCtl: {kind: 'Controller', name: 'Ramen hub controller', role: 'uploads and restores the records', scope: 'hub · openshift-dr-system', box: [1920, 100, 480, 185], color: C.purple},

  vrgSrc: {kind: 'VolumeReplicationGroup', name: 'hammerdb-drpc', role: 'source site manager', scope: 'spoke-0 · hammerdb', box: [120, 490, 540, 185], color: C.spoke0},
  vgrSrc: {kind: 'VolumeGroupReplication', name: 'vgr-4251c970ec7af885d6ec79c1d2c40661-hammerdb-drpc', role: 'the group request on the source', scope: 'spoke-0 · hammerdb', box: [720, 490, 540, 230], color: C.amber, nameSize: 13},
  vgrcSrc: {kind: 'VolumeGroupReplicationContent', name: 'vgrcontent-c1b8667a-7bee-4582-b074-400426bd4556', role: 'the record with both numbers', scope: 'spoke-0 · hammerdb', box: [120, 750, 540, 185], color: C.purple, nameSize: 14},

  vrgTgt: {kind: 'VolumeReplicationGroup', name: 'hammerdb-drpc', role: 'target site manager', scope: 'spoke-1 · hammerdb', box: [1380, 470, 520, 185], color: C.spoke1},
  vgrTgt: {kind: 'VolumeGroupReplication', name: 'vgr-4251c970ec7af885d6ec79c1d2c40661-hammerdb-drpc', role: 'asks csi-addons to promote', scope: 'spoke-1 · hammerdb', box: [1940, 470, 520, 220], color: C.amber, nameSize: 13},
  vgrcTgt: {kind: 'VolumeGroupReplicationContent', name: 'vgrcontent-c1b8667a-7bee-4582-b074-400426bd4556', role: 'the restored record', scope: 'spoke-1 · hammerdb', box: [1380, 750, 520, 185], color: C.purple, nameSize: 14},
  csi: {kind: 'Controller', name: 'csi-addons', role: 'passes the handle to the driver', scope: 'spoke-1 · openshift-storage', box: [1940, 750, 520, 185], color: C.purple},
  driver: {kind: 'Controller', name: 'csi-powerstore', role: 'the only component that talks to VSA-B', scope: 'spoke-1 · openshift-storage', box: [1940, 1010, 520, 185], color: C.purple},

  vsaA: {kind: 'PowerStore array', name: 'VSA-A', role: 'source array · PS3b37452a6e0f', scope: 'spoke-0 · powered off 18:24:47', box: [120, 1370, 1110, 185], color: C.array},
  vsaB: {kind: 'PowerStore array', name: 'VSA-B', role: 'surviving array · PSff392f423bd6', scope: 'spoke-1 · untouched', box: [1380, 1370, 1075, 185], color: C.array},
};
export const RECT = Object.fromEntries(Object.entries(NODES).map(([k, n]) => [k, n.box])) as Record<string, Box>;

export const FOCUS: Record<string, string[]> = {
  '2.2': ['vrgSrc', 'vgrSrc', 'vgrcSrc', 'vsaA'],
  '2.3': ['vrgTgt', 'vgrTgt', 'vgrcTgt', 'csi', 'driver'],
  '2.4': ['vsaA', 'vsaB'],
  '2.5': ['vsaA', 'vsaB', 'vgrcSrc', 'vgrcTgt'],
  '3.1': ['vgrcSrc', 's3'],
  '3.2': ['vgrcSrc', 'vsaA'],
  '3.3': ['vgrcTgt', 's3'],
  '3.4': ['vgrcTgt'],
  '3.5': ['vgrcTgt'],
  '3.6': ['vgrcSrc', 'vgrcTgt'],
  '4.1': ['vrgTgt', 'vgrTgt'],
  '4.2': ['vgrcTgt', 'vgrTgt', 'csi'],
  '4.3': ['csi', 'driver', 'vsaB'],
  '4.4': ['driver', 'vsaB'],
  '4.5': ['driver', 'vsaB'],
  '4.6': ['driver', 'vsaB'],
  '4.7': ['vgrTgt', 'driver', 'vsaB'],
  '5.1': ['vgrTgt'],
  '5.2': ['vgrTgt'],
  '5.4': ['vrgTgt', 'vgrTgt'],
  '5.5': ['drpc', 'vgrTgt'],
  '6.1': ['vgrcSrc', 'vgrcTgt'],
  '6.2': ['vsaA', 'vsaB', 'vgrcTgt'],
  '6.3': ['vgrcTgt'],
  '6.4': ['vgrcTgt', 'driver', 'vsaB'],
  '6.5': ['vgrcTgt'],
  '6.6': ['vrgTgt', 'vgrTgt'],
  '6.7': ['vgrcTgt', 'vsaB'],
  '6.8': ['vgrcSrc', 'vgrcTgt'],
};

export type Ctx = {id: string; f: number; dur: number; zoom: number};
const phase = (id: string) => Number(id.split('.')[0]);
const reached = (id: string, other: string) => {
  const [a, b] = id.split('.').map(Number);
  const [c, d] = other.split('.').map(Number);
  return a > c || (a === c && b >= d);
};

export const CH: [string, number, string, string][] = [
  ['2.2', 0.2, 'vsaA', 'powering off'],
  ['2.2', 0.55, 'vsaA', 'powered off · 18:24:47'],
  ['2.3', 0.25, 'vrgTgt', 'takes over'],
  ['2.4', 0.3, 'vsaB', 'local group c3d34b97'],
  ['3.1', 0.3, 's3', 'record received'],
  ['3.2', 0.35, 'vgrcSrc', 'spec b36b8acf · status c3d34b97'],
  ['3.3', 0.35, 'vgrcTgt', 'spec b36b8acf · status empty'],
  ['3.4', 0.3, 'vgrcTgt', 'destination handle missing'],
  ['4.1', 0.25, 'vrgTgt', 'primary · takes over'],
  ['4.2', 0.3, 'vgrTgt', 'handle b36b8acf'],
  ['4.3', 0.25, 'driver', 'searching VSA-B'],
  ['4.4', 0.3, 'vsaB', 'no group b36b8acf'],
  ['4.5', 0.3, 'driver', 'VSA-A not configured'],
  ['5.1', 0.25, 'vgrTgt', 'Completed=False(FailedToPromote)'],
  ['5.2', 0.25, 'vgrTgt', 'four groups, four source IDs'],
  ['5.4', 0.3, 'vrgTgt', 'Available=False'],
  ['6.1', 0.3, 'vgrcTgt', 'the local number was lost'],
  ['6.4', 0.3, 'vgrcTgt', 'with the fix: c3d34b97'],
];

const REGION_KEYS: Record<string, string[]> = {
  hub: ['drpc', 'policy', 's3', 'hubCtl'],
  source: ['vrgSrc', 'vgrSrc', 'vgrcSrc'],
  target: ['vrgTgt', 'vgrTgt', 'vgrcTgt', 'csi', 'driver'],
  arrayA: ['vsaA'],
  arrayB: ['vsaB'],
};
const SITE_OF: Record<string, string> = {
  drpc: 'hub', policy: 'hub', s3: 'hub', hubCtl: 'hub',
  vrgSrc: 'source', vgrSrc: 'source', vgrcSrc: 'source', vsaA: 'source',
  vrgTgt: 'target', vgrTgt: 'target', vgrcTgt: 'target', csi: 'target', driver: 'target', vsaB: 'target',
};
const REGION_OF: Record<string, string> = {
  drpc: 'hub', policy: 'hub', s3: 'hub', hubCtl: 'hub',
  vrgSrc: 'source', vgrSrc: 'source', vgrcSrc: 'source',
  vrgTgt: 'target', vgrTgt: 'target', vgrcTgt: 'target', csi: 'target', driver: 'target',
  vsaA: 'arrayA', vsaB: 'arrayB',
};

export const World: React.FC<{c: Ctx; panel?: boolean}> = ({c, panel}) => {
  const keys = FOCUS[c.id] ?? [];
  const status = (key: string) => {
    let v = '';
    for (const [beat, frac, k, value] of CH) if (k === key && reached(c.id, beat) && (c.id !== beat || c.f > c.dur * frac)) v = value;
    return v;
  };
  const focus = (key: string) => keys.length === 0 || keys.includes(key) ? 1 : 0.08;
  const chapter = phase(c.id);
  const dark = reached(c.id, '2.2');
  const appear = chapter === 2 ? prog(c.f, -15, 35) : 1;
  const regOn = (id: string) => {
    const on = (REGION_KEYS[id] ?? []).some(k => keys.includes(k));
    if (on) return 1;
    if (panel) return 0;
    const sites = new Set(keys.map(k => SITE_OF[k]).filter(Boolean));
    const oneSite = sites.size === 1 ? [...sites][0] : null;
    if (oneSite === 'source' && (id === 'target' || id === 'arrayB')) return 0;
    if (oneSite === 'target' && (id === 'source' || id === 'arrayA')) return 0;
    if (oneSite === 'hub' && id !== 'hub') return 0;
    if (sites.has('hub') && sites.has('source') && !sites.has('target') && (id === 'target' || id === 'arrayB')) return 0;
    if (sites.has('hub') && sites.has('target') && !sites.has('source') && (id === 'source' || id === 'arrayA')) return 0;
    return 0.18;
  };
  const cardOn = (key: string) => {
    if (panel && !keys.includes(key)) return 0;
    if (regOn(REGION_OF[key]) === 0) return 0;
    return 1;
  };
  const detailFor = (key: string) => {
    const changed = CH.some(([beat, , k]) => beat === c.id && k === key);
    const d = Math.max(0, Math.min(1, (c.zoom - .65) / .2));
    return changed ? 1 : d;
  };
  const tip = 'tip-vgh';

  const arrow = (x1: number, y1: number, x2: number, y2: number, path: string, midX: number, midY: number, label: string, color: string, opacity: number, dashed = false) => (
    <g opacity={opacity}>
      <path d={path} fill="none" stroke={color} strokeWidth={4} strokeDasharray={dashed ? '14 10' : undefined} markerEnd={`url(#${tip})`} />
      {label ? <>
        <rect x={midX - label.length * 6.2 - 14} y={midY - 19} width={label.length * 12.4 + 28} height={38} rx={19} fill={C.bg} stroke={color} strokeWidth={1.6} />
        <text x={midX} y={midY + 7} textAnchor="middle" fill={color} fontSize={19} fontFamily={sans}>{label}</text>
      </> : null}
    </g>
  );

  return <div style={{position: 'absolute', width: 2500, height: 1660}}>
    {regOn('hub') > 0 ? <Region b={{x: 70, y: 40, w: 2380, h: 300}} title="HUB · edge36" sub="the recovery coordinator and the archive" color={C.blue} opacity={regOn('hub')} hideTitle={panel}/> : null}
    {regOn('source') > 0 ? <Region b={{x: 70, y: 420, w: 1210, h: 840}} title="SPOKE-0 · edge95 · SOURCE" sub={dark ? 'compute and storage both gone' : 'the site that serves the workload'} color={dark ? C.red : C.spoke0} opacity={regOn('source')} hideTitle={panel}/> : null}
    {regOn('target') > 0 ? <Region b={{x: 1330, y: 420, w: 1175, h: 840}} title="SPOKE-1 · edge97 · TARGET" sub="the site that must take over" color={C.spoke1} opacity={regOn('target')} hideTitle={panel}/> : null}
    {regOn('arrayA') > 0 ? <Region b={{x: 70, y: 1310, w: 1210, h: 310}} title="VSA-A · SOURCE ARRAY" sub="PS3b37452a6e0f" color={dark ? C.red : C.array} opacity={regOn('arrayA')} hideTitle={panel}/> : null}
    {regOn('arrayB') > 0 ? <Region b={{x: 1330, y: 1310, w: 1175, h: 310}} title="VSA-B · TARGET ARRAY" sub="PSff392f423bd6" color={C.array} opacity={regOn('arrayB')} hideTitle={panel}/> : null}

    {Object.entries(NODES).map(([key, n]) => {
      const s = status(key);
      const isDead = dark && (key === 'vrgSrc' || key === 'vgrSrc' || key === 'vgrcSrc' || key === 'vsaA');
      if (cardOn(key) === 0) return null;
      return <Card key={key} x={n.box[0]} y={n.box[1]} w={n.box[2]} kind={n.kind} name={n.name} role={n.role}
        lines={[n.scope, s || (isDead ? 'unreachable · no answer' : 'recorded configuration')]}
        appear={appear} focus={isDead ? 0.35 : focus(key)} hl={keys.includes(key) && !isDead ? 0.25 : 0}
        color={isDead ? C.faint : n.color} detail={detailFor(key)} nameSize={n.nameSize}/>;
    })}

    <svg width={2500} height={1660} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs>
        <marker id={tip} markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0,0 L0,7 L10,3.5 z" fill="context-stroke"/>
        </marker>
      </defs>

      {/* failover instruction from the hub to the target site */}
      {keys.includes('drpc') && keys.includes('vrgTgt') ? arrow(380, 290, 1640, 465, 'M380,290 L380,385 L1640,385 L1640,465', 1010, 372, 'fail over to spoke-1', C.orange, prog(c.f, c.dur * .1, c.dur * .1 + 24), true) : null}

      {/* upload and restore of the group record */}
      {keys.includes('vgrcSrc') && keys.includes('s3') ? arrow(660, 750, 1520, 290, 'M660,750 L690,750 L690,375 L1520,375 L1520,290', 1105, 375, 'upload record', C.cyan, prog(c.f, c.dur * .1, c.dur * .1 + 24)) : null}
      {keys.includes('s3') && keys.includes('vgrcTgt') ? arrow(1600, 290, 1640, 745, 'M1600,290 L1600,425 L1640,425 L1640,745', 1600, 410, 'restore record', C.cyan, prog(c.f, c.dur * .12, c.dur * .12 + 24)) : null}

      {/* the promotion chain on the target */}
      {keys.includes('vgrTgt') && keys.includes('csi') ? arrow(2200, 695, 2200, 745, 'M2200,695 L2200,745', 2200, 0, '', C.green, prog(c.f, c.dur * .15, c.dur * .15 + 18)) : null}
      {keys.includes('csi') && keys.includes('driver') ? arrow(2200, 940, 2200, 1005, 'M2200,940 L2200,1005', 2200, 0, '', C.purple, prog(c.f, c.dur * .25, c.dur * .25 + 18)) : null}
      {keys.includes('driver') && keys.includes('vsaB') ? arrow(2200, 1200, 1900, 1365, 'M2200,1200 L2200,1300 L1900,1300 L1900,1365', 2060, 1288, 'find this group', C.purple, prog(c.f, c.dur * .2, c.dur * .2 + 22)) : null}

      {/* the blocked peer lookup */}
      {keys.includes('driver') && keys.includes('vsaA') ? <g opacity={prog(c.f, c.dur * .2, c.dur * .2 + 24)}>
        <path d="M1935,1105 L1255,1105 L1255,1365" fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="14 10"/>
        <g transform="translate(1595,1105)">
          <circle r={24} fill={C.bg} stroke={C.red} strokeWidth={4}/>
          <path d="M-10,-10 L10,10 M10,-10 L-10,10" stroke={C.red} strokeWidth={5} strokeLinecap="round"/>
        </g>
        <rect x={1330} y={1050} width={530} height={36} rx={10} fill={C.bg}/>
        <text x={1595} y={1076} textAnchor="middle" fill={C.red} fontSize={20} fontFamily={sans}>VSA-A is not in the driver's secret</text>
      </g> : null}

      {/* the copy relationship between the two arrays */}
      {keys.includes('vsaA') && keys.includes('vsaB') ? <g opacity={prog(c.f, c.dur * .25, c.dur * .25 + 22)}>
        <path d="M1235,1460 L1375,1460" fill="none" stroke={C.orange} strokeWidth={4} strokeDasharray="12 9"/>
        <rect x={1236} y={1478} width={140} height={28} rx={8} fill={C.bg}/>
        <text x={1305} y={1498} textAnchor="middle" fill={C.orange} fontSize={16} fontFamily={sans}>async copy</text>
      </g> : null}

      {/* source site dark overlay */}
      {dark && regOn('source') > 0 && (keys.includes('vsaA') || keys.includes('vrgSrc') || keys.includes('vgrSrc') || keys.includes('vgrcSrc')) ? <g>
        <rect x={80} y={430} width={1190} height={820} rx={16} fill="#000" opacity={0.5}/>
        <text x={1240} y={468} textAnchor="end" fill={C.red} fontFamily={mono} fontSize={24}>SITE OFFLINE · 18:24:06 UTC</text>
        <text x={130} y={1225} fill={C.red} fontFamily={mono} fontSize={24}>VSA-A POWERED OFF · 18:24:47 UTC</text>
      </g> : null}
    </svg>

  </div>;
};
