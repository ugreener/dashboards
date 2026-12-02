import React from 'react';
import {C, mono, sans} from '../theme';
import {Card} from '../components/primitives';
import {Def, GlossaryPanel} from '../components/newcomer';
import {prog} from '../lib/anim';

export const PHASES = ['Lose site', 'Restore', 'Promote', 'Fail', 'Cause'];

export const PANEL_DATA: Record<string, {title: string; rows: string[]; color?: string; monoRows?: number[]; small?: boolean}> = {
  '2.4': {title: 'The surviving array had both names', rows: [
    'VSA-A source name  /  VSA-B local name',
    'hammerdb: b36b8acf-7eb9-4fbc-b2b3-31191528ba27',
    '          local c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7',
    'hammerdb-win: 3d71169c-8b95-4947-b985-6e548514a622',
    '          local c984999f-84f1-4fa6-9a69-91b5fe06b2fc',
    'dell-vm-workload: a9e7ce06-9b48-428a-83a7-1dd272b061b3',
    '          local 8a173450-55bf-466e-9a24-78bb4edd769c',
    'dell-win-workload: 09c6964d-2f93-47bc-944c-908971d0e989',
    '          local 04456de5-f8e6-4a55-8b08-b31f66ff81d8',
  ], color: C.green, monoRows: [0, 1, 2, 3, 4, 5, 6, 7, 8], small: true},
  '3.2': {title: 'What the source record carried', rows: [
    'spec.volumeGroupReplicationHandle',
    '  b36b8acf-7eb9-4fbc-b2b3-31191528ba27',
    'status.destinationVolumeGroupID',
    '  c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7',
    'status.persistentVolumeMappingList: 2 entries',
    'The source knew both numbers.',
  ], color: C.green, monoRows: [0, 1, 2, 3, 4]},
  '3.3': {title: 'What the target record carried', rows: [
    'spec.volumeGroupReplicationHandle',
    '  b36b8acf-7eb9-4fbc-b2b3-31191528ba27',
    'status.destinationVolumeGroupID: empty',
    'status.persistentVolumeMappingList: empty',
    'The target knew only the source number.',
  ], color: C.red, monoRows: [0, 1, 2, 3]},
  '3.4': {title: 'What upstream adds', rows: [
    'annotation',
    '  ramendr.openshift.io/destination-volume-group-handle',
    '  = c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7',
    'On restore, rewrite spec.handle to it.',
    'Then the driver is asked for the local group.',
  ], color: C.purple, monoRows: [0, 1, 2], small: true},
  '4.6': {title: "The driver's answer", rows: [
    'EnableVolumeReplication failed:',
    'Failed to find volume group',
    'b36b8acf-7eb9-4fbc-b2b3-31191528ba27',
    'on source or target array',
    'The driver searched VSA-B. The ID belongs to VSA-A.',
  ], color: C.red, monoRows: [0, 1, 2, 3]},
  '4.5': {title: 'The peer the driver cannot ask', rows: [
    'VSA-A is the peer that holds b36b8acf.',
    'It is powered off for this run.',
    'Even when it runs, the target driver is not configured with it.',
    'The driver only queries arrays in its secret.',
  ], color: C.red},
  '5.1': {title: "The group's answer", rows: [
    'Completed=False (FailedToPromote)',
    'Degraded=True (Error)',
    'Validated=True (PrerequisiteMet)',
    'volume group ... not found',
    'The request never reached the disks.',
  ], color: C.red, monoRows: [0, 1, 2, 3]},
  '5.2': {title: 'Four groups, four source IDs', rows: [
    'hammerdb · source b36b8acf-7eb9-4fbc-b2b3-31191528ba27',
    '           local  c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7',
    'hammerdb-win · source 3d71169c-8b95-4947-b985-6e548514a622',
    '               local  c984999f-84f1-4fa6-9a69-91b5fe06b2fc',
    'dell-vm-workload · source a9e7ce06-9b48-428a-83a7-1dd272b061b3',
    '                  local  8a173450-55bf-466e-9a24-78bb4edd769c',
    'dell-win-workload · source 09c6964d-2f93-47bc-944c-908971d0e989',
    '                   local  04456de5-f8e6-4a55-8b08-b31f66ff81d8',
  ], color: C.red, monoRows: [0, 1, 2, 3, 4, 5, 6, 7], small: true},
  '6.5': {title: 'The tested build', rows: [
    'ODR 4.22.999-rhodf',
    'Ramen upstream ref aa9dfb8',
    'No destination-volume-group-handle',
    'No cleanupVGRCForRestore rewrite',
    'The fix is not in this build.',
  ], color: C.amber, monoRows: [0, 1, 2, 3]},
  '6.6': {title: 'What this run proves', rows: [
    'The target array had every local copy.',
    'The target driver was given the source ID.',
    'The VGR failed before any disk was writable.',
    'The fix was not part of this run.',
    'The later object restore was not exercised.',
  ], color: C.green},
};

export const PANEL_BEATS = new Set([...Object.keys(PANEL_DATA), '3.5', '6.3']);

const CodeBlock: React.FC<{label: string; color: string; lines: string[]; hl: number[]; a: number}> = ({label, color, lines, hl, a}) => (
  <div style={{opacity: a, marginTop: 14}}>
    <div style={{fontFamily: sans, fontSize: 19, fontWeight: 700, color, marginBottom: 6}}>{label}</div>
    {lines.map((l, i) => (
      <div key={i} style={{fontFamily: mono, fontSize: 18, lineHeight: 1.4, whiteSpace: 'pre', color: hl.includes(i) ? C.text : C.faint, background: hl.includes(i) ? `${C.amber}18` : undefined, borderLeft: `4px solid ${hl.includes(i) ? C.amber : 'transparent'}`, padding: '1px 10px'}}>{l}</div>
    ))}
  </div>
);

const CodeCompare: React.FC<{id: string; f: number}> = ({id, f}) => {
  const a = prog(f, 0, 24);
  const fix = id === '6.3';
  return <div style={{position: 'absolute', left: 900, top: 205, width: 960, border: `2px solid ${C.purple}`, borderRadius: 16, background: C.bg, opacity: a, boxShadow: '0 20px 70px #000c', overflow: 'hidden'}}>
    <div style={{padding: '12px 22px', background: C.panel, borderBottom: `1px solid ${C.border}`, fontFamily: mono, fontSize: 15, color: C.dim}}>internal/controller/vrg_volgrouprep.go</div>
    <div style={{padding: '14px 22px 20px'}}>
      <div style={{fontFamily: sans, fontSize: 25, fontWeight: 700, color: fix ? C.green : C.purple, marginBottom: 4}}>{fix ? 'The fix: save it, then restore it' : 'The tested build never rewrites the handle'}</div>
      {fix ? <>
        <CodeBlock label="before upload · annotate the record" color={C.purple} a={prog(f, 18, 40)} lines={[
          'destinationVolumeGroupHandle :=',
          '  vgrc.Status.DestinationVolumeGroupID',
          'vgrc.Annotations[destinationVolumeGroupHandleAnnotation] =',
          '  destinationVolumeGroupHandle',
        ]} hl={[0, 1, 2, 3]}/>
        <CodeBlock label="on restore · use the local name" color={C.green} a={prog(f, 55, 80)} lines={[
          'if destHandle, ok := vgrc.Annotations[',
          '    destinationVolumeGroupHandleAnnotation]; ok {',
          '  vgrc.Spec.VolumeGroupReplicationHandle = destHandle',
          '}',
        ]} hl={[0, 1, 2, 3]}/>
      </> : <>
        <CodeBlock label="tested 4.22.999 · aa9dfb8" color={C.red} a={prog(f, 18, 40)} lines={[
          'func (v *VRGInstance) cleanupVGRCForRestore(',
          '    vgrc *volrep.VolumeGroupReplicationContent) error {',
          '  vgrc.ResourceVersion = ""',
          '  vgrc.Spec.VolumeGroupReplicationRef = nil',
          '  return v.processVGRCSecrets(vgrc)',
          '}',
        ]} hl={[1, 2, 3, 4, 5]}/>
        <CodeBlock label="upstream main · PR #2693, #2701" color={C.green} a={prog(f, 60, 85)} lines={[
          'if destHandle, ok := vgrc.Annotations[',
          '    destinationVolumeGroupHandleAnnotation]; ok {',
          '  vgrc.Spec.VolumeGroupReplicationHandle = destHandle',
          '  delete(vgrc.Annotations,',
          '    destinationVolumeGroupHandleAnnotation)',
          '}',
        ]} hl={[0, 1, 2, 3, 4, 5]}/>
      </>}
    </div>
  </div>;
};

export const BeatPanel: React.FC<{id: string; f: number; dur: number}> = ({id, f, dur}) => {
  if (id === '3.5' || id === '6.3') return <CodeCompare id={id} f={f}/>;
  const d = PANEL_DATA[id];
  if (!d) return null;
  const a = prog(f, 0, 24);
  return <div style={{position: 'absolute', left: 900, top: 220, width: 950, padding: 28, border: `2px solid ${d.color ?? C.blue}`, borderRadius: 20, background: C.bg, opacity: a, fontFamily: sans, boxShadow: '0 20px 70px #000c'}}>
    <div style={{fontSize: 28, fontWeight: 700, color: d.color ?? C.blue, marginBottom: 16}}>{d.title}</div>
    {d.rows.map((r, i) => <div key={i} style={{marginTop: d.small ? 8 : 14, fontSize: d.small ? 19 : 23, lineHeight: 1.3, color: C.text, opacity: prog(f, dur * (.03 + i * .04), dur * (.03 + i * .04) + 20), transform: `translateX(${(1 - prog(f, dur * (.03 + i * .04), dur * (.03 + i * .04) + 20)) * 18}px)`, fontFamily: (d.monoRows ?? []).includes(i) ? mono : sans, whiteSpace: 'pre-wrap', overflowWrap: 'break-word'}}>{r}</div>)}
  </div>;
};

export const ClosingCard: React.FC<{f: number}> = ({f}) => {
  const a = prog(f, 0, 26);
  return <div style={{position: 'absolute', inset: 0, opacity: a, background: `radial-gradient(ellipse at 50% 42%,#0b1320,${C.bg} 72%)`, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 150, top: 260, width: 1620}}>
      <div style={{fontFamily: mono, fontSize: 24, color: C.amber, letterSpacing: 4}}>THE MISSING HANDOVER</div>
      <div style={{fontSize: 82, fontWeight: 800, color: C.text, lineHeight: 1.08, marginTop: 22}}>The group was never missing.</div>
      <div style={{fontSize: 82, fontWeight: 800, color: C.red, lineHeight: 1.08, marginTop: 8}}>The number was.</div>
      <div style={{fontSize: 30, color: C.dim, marginTop: 34, lineHeight: 1.4}}>The target array had the copy. The record carried the source array's name.</div>
    </div>
  </div>;
};

export const ColdOpen: React.FC<{id: string; f: number; dur: number}> = ({id, f, dur}) => {
  const a = prog(f, 0, 22);
  if (id === '0.1') return <div style={{position: 'absolute', inset: 0, opacity: a, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 150, top: 175, width: 1640}}>
      <div style={{fontFamily: mono, fontSize: 24, color: C.amber, letterSpacing: 4}}>RECORDED 1 DECEMBER 2026 · DELL POWERSTORE LAB</div>
      <div style={{fontSize: 88, fontWeight: 800, color: C.text, lineHeight: 1.05, marginTop: 22}}>The group was never missing</div>
      <div style={{fontSize: 36, color: C.dim, marginTop: 26, lineHeight: 1.35}}>A DR failover asked the surviving array for the source array's group ID.</div>
      <div style={{display: 'flex', gap: 26, marginTop: 52}}>
        <div style={{padding: '18px 28px', border: `2px solid ${C.green}`, borderRadius: 14, background: `${C.green}14`, fontSize: 30, color: C.green, fontWeight: 700}}>data: on the target</div>
        <div style={{padding: '18px 28px', border: `2px solid ${C.red}`, borderRadius: 14, background: `${C.red}14`, fontSize: 30, color: C.red, fontWeight: 700}}>promotion: wrong number</div>
      </div>
    </div>
  </div>;
  if (id === '0.2') return <div style={{position: 'absolute', inset: 0, opacity: a, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 150, top: 175, width: 780, padding: 30, border: `2px solid ${C.red}`, borderRadius: 18, background: C.panel}}>
      <div style={{fontFamily: mono, fontSize: 21, color: C.red}}>VSA-A · SOURCE ARRAY</div>
      <div style={{fontSize: 28, color: C.text, marginTop: 10}}>the hammerdb group</div>
      <div style={{fontFamily: mono, fontSize: 26, color: C.red, marginTop: 18, overflowWrap: 'break-word'}}>b36b8acf-7eb9-4fbc-b2b3-31191528ba27</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 14}}>the name the failed site used</div>
    </div>
    <div style={{position: 'absolute', left: 990, top: 175, width: 780, padding: 30, border: `2px solid ${C.green}`, borderRadius: 18, background: C.panel}}>
      <div style={{fontFamily: mono, fontSize: 21, color: C.green}}>VSA-B · TARGET ARRAY</div>
      <div style={{fontSize: 28, color: C.text, marginTop: 10}}>the same group, same data</div>
      <div style={{fontFamily: mono, fontSize: 26, color: C.green, marginTop: 18, overflowWrap: 'break-word'}}>c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 14}}>the local name the target needed</div>
    </div>
    <div style={{position: 'absolute', left: 150, top: 620, width: 1620, fontSize: 30, color: C.text, lineHeight: 1.5}}>The restored record carried only the first number. The target asked its own array for a group that never existed there.</div>
  </div>;
  return <div style={{position: 'absolute', inset: 0, opacity: a, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 180, top: 230, width: 1560, padding: 42, border: `2px solid ${C.amber}`, borderRadius: 20, background: C.panel}}>
      <div style={{fontFamily: mono, fontSize: 22, color: C.amber, letterSpacing: 3}}>THE RECORD THIS VIDEO FOLLOWS</div>
      <div style={{fontSize: 44, fontWeight: 800, color: C.text, marginTop: 18}}>Unfiled bug · found 1 December 2026</div>
      <div style={{fontSize: 28, color: C.text, marginTop: 22, lineHeight: 1.45}}>A volume-group promotion asks the surviving array for the source array's group ID.</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 26, lineHeight: 1.5}}>Hub ocp-edge36 · spoke-0 ocp-edge95 (VSA-A) · spoke-1 ocp-edge97 (VSA-B)</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 8}}>ODR 4.22.999-rhodf · Ramen upstream ref aa9dfb8 · run record and source comparison</div>
    </div>
  </div>;
};

const LABEL: React.FC<{x: number; y: number; w: number; h: number; title: string; sub: string; color: string; a: number}> = ({x, y, w, h, title, sub, color, a}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, minHeight: h, padding: 22, border: `2px solid ${color}`, borderRadius: 16, background: C.panel, opacity: a}}>
    <div style={{fontFamily: mono, fontSize: 21, color, fontWeight: 700}}>{title}</div>
    <div style={{fontSize: 22, color: C.text, marginTop: 10, lineHeight: 1.35}}>{sub}</div>
  </div>
);

export const GlossaryScene: React.FC<{id: string; f: number; dur: number; card?: {kind: string; name: string; role: string}; def?: Def}> = ({id, f, dur, card, def}) => {
  const A = (i: number, step = 0.09) => prog(f, dur * (.03 + i * step), dur * (.03 + i * step) + 22);
  if (id === '1.1') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 150, fontSize: 40, fontWeight: 700, color: C.text}}>Two sites, two arrays, one hub</div>
    <LABEL x={480} y={230} w={960} h={110} title="HUB · ocp-edge36" sub="runs the recovery coordinator and keeps the archive" color={C.blue} a={A(0)}/>
    <LABEL x={130} y={420} w={640} h={120} title="SPOKE-0 · SOURCE" sub="runs the application before the loss" color={C.spoke0} a={A(1)}/>
    <LABEL x={1150} y={420} w={640} h={120} title="SPOKE-1 · TARGET" sub="must take over after the loss" color={C.spoke1} a={A(2)}/>
    <LABEL x={130} y={650} w={640} h={120} title="VSA-A · PS3b37452a6e0f" sub="the source array" color={C.array} a={A(3)}/>
    <LABEL x={1150} y={650} w={640} h={120} title="VSA-B · PSff392f423bd6" sub="the surviving array" color={C.array} a={A(4)}/>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <g opacity={A(5)} stroke={C.blue} strokeWidth={4} fill="none">
        <path d="M960,340 L960,380 L450,380 L450,420" markerEnd="url(#g1)"/>
        <path d="M960,340 L960,380 L1470,380 L1470,420" markerEnd="url(#g1)"/>
      </g>
      <g opacity={A(6)} stroke={C.orange} strokeWidth={4} fill="none">
        <path d="M450,540 L450,650" markerEnd="url(#g2)"/>
        <path d="M1470,540 L1470,650" markerEnd="url(#g2)"/>
        <path d="M770,710 L1150,710" strokeDasharray="14 10" markerEnd="url(#g2)"/>
      </g>
      <defs>
        <marker id="g1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,7 L10,3.5 z" fill={C.blue}/></marker>
        <marker id="g2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,7 L10,3.5 z" fill={C.orange}/></marker>
      </defs>
    </svg>
    <div style={{position: 'absolute', left: 855, top: 680, width: 210, padding: '8px 0', borderRadius: 12, background: C.bg, border: `1.5px solid ${C.orange}`, fontFamily: mono, fontSize: 20, color: C.orange, textAlign: 'center', opacity: A(6)}}>async copy · 15m</div>
    <div style={{position: 'absolute', left: 120, top: 870, width: 1680, fontSize: 25, color: C.dim, opacity: A(7)}}>The hub writes the instruction. Each site runs its own manager. Each array owns its own copy.</div>
  </div>;

  if (id === '1.2') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 150, fontSize: 40, fontWeight: 700, color: C.text}}>One group, two disks</div>
    <LABEL x={150} y={330} w={560} h={120} title="ROOT DISK" sub="the operating system claim" color={C.dim} a={A(0)}/>
    <LABEL x={150} y={510} w={560} h={120} title="DATA DISK" sub="the database claim" color={C.dim} a={A(1)}/>
    <LABEL x={1000} y={390} w={760} h={190} title="VOLUME GROUP" sub="the array copies and promotes both disks as one unit" color={C.amber} a={A(2)}/>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <g opacity={A(3)} stroke={C.amber} strokeWidth={4} fill="none">
        <path d="M710,390 L1000,445" markerEnd="url(#g3)"/>
        <path d="M710,570 L1000,525" markerEnd="url(#g3)"/>
      </g>
      <defs><marker id="g3" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,7 L10,3.5 z" fill={C.amber}/></marker></defs>
    </svg>
    <div style={{position: 'absolute', left: 150, top: 760, width: 1600, fontSize: 27, color: C.dim, lineHeight: 1.5, opacity: A(4)}}>The two disks share one group ID on the array. A group failover promotes both, or neither.</div>
  </div>;

  if (id === '1.3') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 140, fontSize: 40, fontWeight: 700, color: C.text}}>The same group has two local names</div>
    <div style={{position: 'absolute', left: 150, top: 260, width: 760, padding: 30, border: `2px solid ${C.red}`, borderRadius: 18, background: C.panel, opacity: A(0)}}>
      <div style={{fontFamily: mono, fontSize: 21, color: C.red}}>VSA-A · SOURCE ARRAY</div>
      <div style={{fontSize: 26, color: C.text, marginTop: 10}}>the hammerdb group</div>
      <div style={{fontFamily: mono, fontSize: 24, color: C.red, marginTop: 18, overflowWrap: 'break-word'}}>b36b8acf-7eb9-4fbc-b2b3-31191528ba27</div>
    </div>
    <div style={{position: 'absolute', left: 1010, top: 260, width: 760, padding: 30, border: `2px solid ${C.green}`, borderRadius: 18, background: C.panel, opacity: A(1)}}>
      <div style={{fontFamily: mono, fontSize: 21, color: C.green}}>VSA-B · TARGET ARRAY</div>
      <div style={{fontSize: 26, color: C.text, marginTop: 10}}>the same group, same data</div>
      <div style={{fontFamily: mono, fontSize: 24, color: C.green, marginTop: 18, overflowWrap: 'break-word'}}>c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7</div>
    </div>
    <div style={{position: 'absolute', left: 150, top: 560, width: 1620, textAlign: 'center', fontSize: 30, color: C.amber, opacity: A(2)}}>one volume group, two array-local IDs</div>
    <div style={{position: 'absolute', left: 150, top: 700, width: 1620, fontSize: 27, color: C.dim, lineHeight: 1.5, opacity: A(3)}}>Each array answers only to its own number. The session is what maps one to the other.</div>
  </div>;

  if (id === '1.4') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 145, fontSize: 40, fontWeight: 700, color: C.text}}>The session is the map</div>
    <div style={{position: 'absolute', left: 150, top: 280, width: 1620, border: `2px solid ${C.orange}`, borderRadius: 16, overflow: 'hidden', opacity: A(0)}}>
      <div style={{display: 'flex', padding: '16px 22px', background: C.panel, fontFamily: mono, fontSize: 21, color: C.orange}}>
        <div style={{width: 300}}>array</div><div style={{width: 620}}>local_resource_id</div><div style={{flex: 1}}>remote_resource_id</div>
      </div>
      {[
        ['VSA-A · source', 'b36b8acf-7eb9-4fbc-b2b3-31191528ba27', 'c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7'],
        ['VSA-B · target', 'c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7', 'b36b8acf-7eb9-4fbc-b2b3-31191528ba27'],
      ].map((r, i) => <div key={r[0]} style={{display: 'flex', padding: '18px 22px', borderTop: `1px solid ${C.border}`, fontFamily: mono, fontSize: 21, color: C.text, opacity: A(1 + i)}}>
        <div style={{width: 300, color: i ? C.green : C.red}}>{r[0]}</div><div style={{width: 620}}>{r[1]}</div><div style={{flex: 1}}>{r[2]}</div>
      </div>)}
    </div>
    <div style={{position: 'absolute', left: 150, top: 620, width: 1620, fontSize: 27, color: C.dim, lineHeight: 1.5, opacity: A(3)}}>One session, two local names. The source knows both. The target needs its own.</div>
  </div>;

  if (id === '1.5') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 130, fontSize: 40, fontWeight: 700, color: C.text}}>The record that should carry both</div>
    <div style={{position: 'absolute', left: 130, top: 250, width: 1040, padding: '20px 24px', border: `2px solid ${C.purple}`, borderRadius: 16, background: C.panel, fontFamily: mono, fontSize: 21, lineHeight: 1.6, whiteSpace: 'pre', opacity: A(0)}}>
      <div style={{color: C.dim}}>kind: VolumeGroupReplicationContent</div>
      <div style={{color: C.dim}}>metadata:</div>
      <div style={{color: C.dim}}>{'  name: vgrcontent-c1b8667a-7bee-4582-b074-400426bd4556'}</div>
      <div style={{color: C.amber, background: `${C.amber}18`}}>spec:</div>
      <div style={{color: C.text, background: `${C.amber}18`}}>{'  volumeGroupReplicationHandle: b36b8acf-7eb9-4fbc-b2b3-31191528ba27'}</div>
      <div style={{color: C.green, background: `${C.green}18`}}>status:</div>
      <div style={{color: C.text, background: `${C.green}18`}}>{'  destinationVolumeGroupID: c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7'}</div>
      <div style={{color: C.dim}}>{'  persistentVolumeMappingList: 2 entries'}</div>
    </div>
    <div style={{position: 'absolute', left: 1230, top: 368, width: 540, opacity: A(2)}}>
      <div style={{fontSize: 24, fontWeight: 700, color: C.amber}}>spec</div>
      <div style={{fontSize: 22, color: C.text, lineHeight: 1.45, marginTop: 6}}>the handle the driver is told to act on</div>
    </div>
    <div style={{position: 'absolute', left: 1230, top: 434, width: 540, opacity: A(2)}}>
      <div style={{fontSize: 24, fontWeight: 700, color: C.green}}>status</div>
      <div style={{fontSize: 22, color: C.text, lineHeight: 1.45, marginTop: 6}}>the other array's name for the same group</div>
    </div>
    <div style={{position: 'absolute', left: 130, top: 760, width: 1640, fontSize: 27, color: C.dim, opacity: A(3)}}>On the healthy source, both fields are filled. The record knows the pair.</div>
  </div>;

  if (id === '1.6') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 145, fontSize: 40, fontWeight: 700, color: C.text}}>The instruction becomes a group request</div>
    <div style={{position: 'absolute', left: 130, top: 320, width: 480}}><Card x={0} y={0} w={480} kind="DRPlacementControl" name="hammerdb-drpc" role="the hub control sheet" nameSize={24} appear={A(0)} color={C.orange}/></div>
    <div style={{position: 'absolute', left: 720, top: 320, width: 480}}><Card x={0} y={0} w={480} kind="VolumeReplicationGroup" name="hammerdb-drpc" role="the target site manager" nameSize={24} appear={A(1)} color={C.spoke1}/></div>
    <div style={{position: 'absolute', left: 1310, top: 320, width: 480}}><Card x={0} y={0} w={480} kind="VolumeGroupReplication" name="vgr-4251c970ec7af885d6ec79c1d2c40661-hammerdb-drpc" role="the group request" nameSize={14} appear={A(2)} color={C.amber}/></div>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <g opacity={A(3)} stroke={C.orange} strokeWidth={4} fill="none"><path d="M610,400 L720,400" markerEnd="url(#g4)"/><path d="M1200,400 L1310,400" markerEnd="url(#g4)"/></g>
      <defs><marker id="g4" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,7 L10,3.5 z" fill={C.orange}/></marker></defs>
    </svg>
    <div style={{position: 'absolute', left: 610, top: 360, width: 110, textAlign: 'center', fontFamily: mono, fontSize: 18, color: C.orange, opacity: A(3)}}>failover</div>
    <div style={{position: 'absolute', left: 1200, top: 360, width: 110, textAlign: 'center', fontFamily: mono, fontSize: 18, color: C.orange, opacity: A(3)}}>create</div>
    <div style={{position: 'absolute', left: 130, top: 640, width: 1660, fontSize: 27, color: C.dim, lineHeight: 1.5, opacity: A(4)}}>The D R P C is the instruction. The V R G is the site manager. The V G R is the group request.</div>
  </div>;

  if (id === '1.7') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 145, fontSize: 40, fontWeight: 700, color: C.text}}>The request reaches the array through two controllers</div>
    <LABEL x={130} y={330} w={430} h={120} title="VolumeGroupReplication" sub="asks to promote the group" color={C.amber} a={A(0)}/>
    <LABEL x={700} y={330} w={430} h={120} title="csi-addons" sub="translates for the storage driver" color={C.purple} a={A(1)}/>
    <LABEL x={1270} y={330} w={520} h={120} title="csi-powerstore" sub="the only component that talks to VSA-B" color={C.purple} a={A(2)}/>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <g opacity={A(3)} stroke={C.green} strokeWidth={4} fill="none"><path d="M560,390 L700,390" markerEnd="url(#g5)"/><path d="M1130,390 L1270,390" markerEnd="url(#g5)"/></g>
      <defs><marker id="g5" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,7 L10,3.5 z" fill={C.green}/></marker></defs>
    </svg>
    <div style={{position: 'absolute', left: 130, top: 560, width: 1660, fontSize: 27, color: C.dim, lineHeight: 1.5, opacity: A(4)}}>The driver is the boundary. Kubernetes objects stop here. Every array lookup happens inside it.</div>
  </div>;

  if (id === '1.8') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 145, fontSize: 40, fontWeight: 700, color: C.text}}>The driver's address book</div>
    <div style={{position: 'absolute', left: 150, top: 300, width: 760, padding: 28, border: `2px solid ${C.dim}`, borderRadius: 16, background: C.panel, opacity: A(0)}}>
      <div style={{fontFamily: mono, fontSize: 21, color: C.dim}}>Secret · driver config</div>
      <div style={{fontFamily: mono, fontSize: 25, color: C.text, marginTop: 18}}>arrays:</div>
      <div style={{fontFamily: mono, fontSize: 25, color: C.green, marginTop: 8}}>{'  - VSA-B  (PSff392f423bd6)'}</div>
    </div>
    <div style={{position: 'absolute', left: 1050, top: 300, width: 700, padding: 28, border: `2px solid ${C.green}`, borderRadius: 16, background: C.panel, opacity: A(1)}}>
      <div style={{fontFamily: mono, fontSize: 21, color: C.green}}>VSA-B · in the list</div>
      <div style={{fontSize: 24, color: C.text, marginTop: 12}}>the local array, reachable</div>
    </div>
    <div style={{position: 'absolute', left: 1050, top: 480, width: 700, padding: 28, border: `2px solid ${C.red}`, borderRadius: 16, background: C.panel, opacity: A(2)}}>
      <div style={{fontFamily: mono, fontSize: 21, color: C.red}}>VSA-A · not in the list</div>
      <div style={{fontSize: 24, color: C.text, marginTop: 12}}>the peer, unreachable even when it runs</div>
    </div>
    <div style={{position: 'absolute', left: 150, top: 760, width: 1600, fontSize: 27, color: C.dim, lineHeight: 1.5, opacity: A(3)}}>The driver can only look up group IDs on the arrays it has credentials for.</div>
  </div>;

  if (id === '1.9') return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 120, top: 145, fontSize: 40, fontWeight: 700, color: C.text}}>The four things to keep</div>
    {[
      ['1', 'Two sites, two arrays', 'VSA-A at the source, VSA-B at the target.'],
      ['2', 'One group, two IDs', 'b36b8acf on VSA-A, c3d34b97 on VSA-B.'],
      ['3', 'One record that should carry both', 'spec is the handle, status is the other array.'],
      ['4', 'A driver that asks its local array', 'It only queries arrays in its secret.'],
    ].map(([n, t, s], i) => <div key={n} style={{position: 'absolute', left: 150, top: 280 + i * 165, width: 1620, padding: '20px 28px', borderLeft: `7px solid ${C.cyan}`, background: C.panel, opacity: A(i, .1)}}>
      <div style={{display: 'flex', gap: 26, alignItems: 'center'}}>
        <div style={{fontFamily: mono, fontSize: 32, color: C.cyan, width: 50}}>{n}</div>
        <div style={{fontSize: 29, color: C.text, fontWeight: 700, width: 650}}>{t}</div>
        <div style={{fontSize: 25, color: C.dim}}>{s}</div>
      </div>
    </div>)}
    <div style={{position: 'absolute', left: 150, top: 960, fontSize: 25, color: C.amber, opacity: A(4, .1)}}>Now follow the run.</div>
  </div>;

  if (!card || !def) return null;
  return <div style={{position: 'absolute', inset: 0, opacity: prog(f, -20, 24)}}>
    <div style={{position: 'absolute', left: 100, top: 170, color: C.purple, fontFamily: mono, fontSize: 21}}>CAST OF CHARACTERS · {id.split('.')[1]}</div>
    <Card x={100} y={300} w={660} kind={card.kind} name={card.name} role={card.role} nameSize={29} appear={prog(f, -10, 24)} color={C.cyan}/>
    <GlossaryPanel d={def} p={prog(f, dur * .03, dur * .75)} x={850} y={210} w={990}/>
  </div>;
};
