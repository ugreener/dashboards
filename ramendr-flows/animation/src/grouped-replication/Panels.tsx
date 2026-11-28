import React from 'react';
import {C, mono, sans} from '../theme';
import {Card} from '../components/primitives';
import {Def, GlossaryPanel} from '../components/newcomer';
import {YamlPanel} from '../components/overlays';
import {prog} from '../lib/anim';

export const PANEL_DATA: Record<string, {title: string; rows: string[]; color?: string}> = {
  '0.1': {
    title: 'Protecting a group of disks',
    rows: [
      'Two claims hold one database. They must move together.',
      'The group path uses two classes, not one.',
      'The chain: booking, reporter, group object, internal copy, array session.',
      'Real names from this lab, one handoff at a time.',
    ],
    color: C.green,
  },
  '3.3': {
    title: 'Same API kind, different source',
    rows: [
      'Per-volume path: VolumeReplication with dataSource.kind PersistentVolumeClaim. This is the standalone path the upstream flags with a known issue.',
      'Group path: VolumeReplication with dataSource.kind VolumeGroupReplication. Its dataSource is the VGR.',
      'This lab runs only the group path. No per-volume VolumeReplication exists on the workloads.',
    ],
    color: C.purple,
  },
  '6.1': {
    title: 'First, the StorageClass',
    rows: [
      'Name: powerstore-sc-group.',
      'Labels: ramendr.openshift.io/storageid, replicationid, groupreplicationid.',
      'Parameter: arrayID PS3b37452a6e0f on spoke-0.',
      'Provisioner: csi-powerstore.dellemc.com.',
    ],
    color: C.amber,
  },
  '6.4': {
    title: 'Fourth, the policy and the booking',
    rows: [
      'DRPolicy dr-policy-15m pairs spoke-0 and spoke-1 at a 15m interval.',
      'DRPC hammerdb-drpc selects only appname=hammerdb-rhel9-grp.',
      'Ramen then builds the VRG, the VGR, the group copy and the array group.',
    ],
    color: C.orange,
  },
  '7.3': {
    title: 'Third, the array',
    rows: [
      'PowerStore Manager: Storage > Volume Groups.',
      'The group vg-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d-VSA-A-Fifteen_Minutes exists on both arrays.',
      'The session role is Source, remote system VSA-B, state OK.',
      'The destination group is not writable while it is secondary.',
    ],
    color: C.blue,
  },
  '8.1': {
    title: 'The chain in one breath',
    rows: [
      'The DRPC selects the group claims.',
      'The VRG creates the group object, the VGR.',
      'The VGR creates the internal group copy.',
      'The group copy names the companion class that drives the array.',
    ],
    color: C.green,
  },
  '8.2': {
    title: 'Three sentences to remember',
    rows: [
      'The VGRC is the group class.',
      'The companion VRC is the class for the internal group copy, not a per-volume test.',
      'The DRPolicy grouping flag is the proof that both sides matched. If grouping is true and the group copy is Primary, the group is protected.',
    ],
    color: C.green,
  },
};

export const YAML_DATA: Record<string, {title: string; lines: string[]; hl: number[]; color?: string}> = {
  '6.2': {
    title: 'Second, the VolumeGroupReplicationClass',
    color: C.amber,
    hl: [4, 5, 6, 11, 12, 13, 14, 15, 16],
    lines: [
      'apiVersion: replication.storage.openshift.io/v1alpha1',
      'kind: VolumeGroupReplicationClass',
      'metadata:',
      '  name: powerstore-vgrc-15m',
      '  labels:',
      '    ramendr.openshift.io/storageid: f39e2726cdc836af86b6ec4ef8a67349',
      '    ramendr.openshift.io/groupreplicationid: 4251c970ec7af885d6ec79c1d2c40661',
      '    ramendr.openshift.io/resync-on-primary: "true"',
      'spec:',
      '  provisioner: csi-powerstore.dellemc.com',
      '  parameters:',
      '    schedulingInterval: 15m',
      '    replication.storage.dell.com/prefix: rh',
      '    replication.storage.dell.com/remoteSystem: VSA-B',
      '    replication.storage.dell.com/replicationMode: ASYNC',
      '    replication.storage.dell.com/rpo: Fifteen_Minutes',
      '    replication.storage.dell.com/sourceArray: PS3b37452a6e0f',
      '    replication.storage.dell.com/targetArray: PSff392f423bd6',
    ],
  },
  '6.3': {
    title: 'Third, the companion VolumeReplicationClass',
    color: C.amber,
    hl: [4, 5, 6, 11, 12, 13, 14, 15],
    lines: [
      'apiVersion: replication.storage.openshift.io/v1alpha1',
      'kind: VolumeReplicationClass',
      'metadata:',
      '  name: powerstore-vrc-group-15m',
      '  labels:',
      '    ramendr.openshift.io/storageid: f39e2726cdc836af86b6ec4ef8a67349',
      '    ramendr.openshift.io/replicationid: a906f2ca7dcc4f6f804b9628ae5c71fd',
      'spec:',
      '  provisioner: csi-powerstore.dellemc.com',
      '  parameters:',
      '    schedulingInterval: 15m',
      '    accessibleTopology: \'[{"csi-powerstore.dellemc.com/10.46.48.20-nvmetcp": "true"}]\'',
      '    replication.storage.dell.com/prefix: rh',
      '    replication.storage.dell.com/remoteSystem: VSA-B',
      '    replication.storage.dell.com/replicationMode: ASYNC',
      '    replication.storage.dell.com/rpo: Fifteen_Minutes',
      '    replication.storage.dell.com/sourceArray: PS3b37452a6e0f',
      '    replication.storage.dell.com/targetArray: PSff392f423bd6',
    ],
  },
  '7.1': {
    title: 'The group object',
    color: C.orange,
    hl: [1, 2, 3],
    lines: [
      'oc get vgr -n hammerdb -o custom-columns=\'NAME:.metadata.name,CLASS:.spec.volumeGroupReplicationClassName,STATE:.status.state\'',
      'NAME                                                 CLASS                  STATE',
      'vgr-4251c970ec7af885d6ec79c1d2c40661-hammerdb-drpc   powerstore-vgrc-15m    Primary',
    ],
  },
  '7.2': {
    title: 'The internal copy',
    color: C.purple,
    hl: [1, 2, 3, 5, 6],
    lines: [
      'oc get volumereplication -n hammerdb \\',
      "  -o custom-columns='NAME:.metadata.name,CLASS:.spec.volumeReplicationClass,SOURCE:.spec.dataSource.kind'",
      'NAME                                      CLASS                        SOURCE',
      'vr-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d   powerstore-vrc-group-15m     VolumeGroupReplication',
      '',
      'oc get volumegroupreplicationcontent vgrcontent-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d -o jsonpath=\'{.status.destinationVolumeGroupID}{"\\n"}\'',
      '4e4b4d3b-371b-42e7-a86b-3d904330d7eb',
    ],
  },
};

export const TEXT_BEATS = new Set(Object.keys(PANEL_DATA));
export const YAML_BEATS = new Set(Object.keys(YAML_DATA));
export const PANEL_BEATS = new Set([...TEXT_BEATS, ...YAML_BEATS]);

const SplitPanel: React.FC<{f: number; dur: number}> = ({f, dur}) => {
  const a = prog(f, 0, 24);
  const strike = prog(f, dur * 0.18, dur * 0.18 + 26);
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: sans, opacity: a}}>
      <div style={{position: 'absolute', left: 120, top: 150, fontSize: 40, fontWeight: 800, color: C.text}}>Same API kind, different source</div>
      <div style={{position: 'absolute', left: 120, top: 205, width: 1680, fontSize: 26, color: C.dim}}>Both objects are VolumeReplication. Only the data source differs.</div>
      <div style={{position: 'absolute', left: 120, top: 290, width: 780, height: 470, padding: 30, border: `2px solid ${C.border}`, borderRadius: 20, background: C.panel, opacity: 0.72, overflow: 'hidden'}}>
        <div style={{fontFamily: mono, fontSize: 24, color: C.red, letterSpacing: 1.5}}>PER-VOLUME PATH</div>
        <div style={{fontFamily: mono, fontSize: 21, color: C.faint, marginTop: 8}}>not used in this lab</div>
        <div style={{fontFamily: mono, fontSize: 34, color: C.text, fontWeight: 600, marginTop: 34}}>VolumeReplication</div>
        <div style={{fontFamily: mono, fontSize: 26, color: C.dim, marginTop: 24}}>dataSource.kind:</div>
        <div style={{fontFamily: mono, fontSize: 32, color: C.red, fontWeight: 600, marginTop: 2}}>PersistentVolumeClaim</div>
        <div style={{fontSize: 24, color: C.dim, marginTop: 26, lineHeight: 1.4}}>One claim at a time. The upstream standalone path carries a known issue.</div>
        <div style={{position: 'absolute', left: 30, top: 250, width: 860, height: 4, background: C.red, transform: `rotate(-26deg) scaleX(${strike})`, transformOrigin: 'left center'}} />
      </div>
      <div style={{position: 'absolute', left: 1020, top: 290, width: 780, height: 470, padding: 30, border: `2px solid ${C.purple}`, borderRadius: 20, background: C.panel, boxShadow: `0 0 40px ${C.purple}33`}}>
        <div style={{fontFamily: mono, fontSize: 24, color: C.purple, letterSpacing: 1.5}}>GROUP PATH · THIS LAB</div>
        <div style={{fontFamily: mono, fontSize: 21, color: C.green, marginTop: 8}}>the only path the workloads use</div>
        <div style={{fontFamily: mono, fontSize: 34, color: C.text, fontWeight: 600, marginTop: 34}}>VolumeReplication</div>
        <div style={{fontFamily: mono, fontSize: 26, color: C.dim, marginTop: 24}}>dataSource.kind:</div>
        <div style={{fontFamily: mono, fontSize: 32, color: C.purple, fontWeight: 600, marginTop: 2}}>VolumeGroupReplication</div>
        <div style={{fontSize: 24, color: C.dim, marginTop: 26, lineHeight: 1.4}}>Its data source is the VGR. One internal copy covers every claim in the group.</div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 810, width: 1680, textAlign: 'center', fontSize: 28, color: C.text}}>This lab runs only the group path. No per-volume VolumeReplication exists on the workloads.</div>
    </div>
  );
};

export const BeatPanel: React.FC<{id: string; f: number; dur: number}> = ({id, f, dur}) => {
  if (id === '3.3') return <SplitPanel f={f} dur={dur} />;
  const d = PANEL_DATA[id];
  if (!d) return null;
  const a = prog(f, 0, 24);
  const cold = id === '0.1';
  return (
    <div style={{position: 'absolute', left: cold ? 160 : 120, top: cold ? 250 : 190, width: cold ? 1600 : 1680, padding: 40, border: `2px solid ${d.color ?? C.blue}`, borderRadius: 22, background: C.bg, opacity: a, fontFamily: sans, boxShadow: '0 24px 80px #000d'}}>
      <div style={{fontSize: cold ? 54 : 34, fontWeight: 800, color: d.color ?? C.blue, marginBottom: 26}}>{d.title}</div>
      {d.rows.map((r, i) => (
        <div key={i} style={{marginTop: 20, fontSize: cold ? 32 : 27, lineHeight: 1.4, color: C.text, opacity: prog(f, dur * (0.03 + i * 0.055), dur * (0.03 + i * 0.055) + 22)}}>{r}</div>
      ))}
    </div>
  );
};

export const CodePanel: React.FC<{id: string; f: number; dur: number}> = ({id, f, dur}) => {
  const d = YAML_DATA[id];
  if (!d) return null;
  return (
    <div style={{position: 'absolute', left: 110, top: 180, width: 1700, fontFamily: sans}}>
      <div style={{fontSize: 28, fontWeight: 700, color: d.color ?? C.amber, marginBottom: 14}}>{d.title}</div>
      <YamlPanel title="" lines={d.lines} hl={d.hl} appear={prog(f, 0, 24)} reveal={1} x={0} y={50} w={1700} />
    </div>
  );
};

export const GlossaryScene: React.FC<{id: string; f: number; dur: number; card?: {kind: string; name: string; role: string}; def?: Def}> = ({id, f, dur, card, def}) => {
  if (id === '1.1') {
    return (
      <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
        <div style={{position: 'absolute', left: 110, top: 160, fontSize: 44, color: C.text, fontWeight: 800}}>Four ideas before the chain</div>
        <div style={{position: 'absolute', left: 110, top: 260, width: 1500, fontSize: 32, color: C.dim, lineHeight: 1.5, opacity: prog(f, 10, 40)}}>
          The claim, the storage class, the replication class, and the group. One plain sentence each, so every object later already has a meaning.
        </div>
        {['The claim', 'The storage class', 'The replication class', 'The group'].map((t, i) => (
          <div key={t} style={{position: 'absolute', left: 110 + (i % 2) * 760, top: 480 + Math.floor(i / 2) * 220, width: 700, minHeight: 160, padding: 28, border: `2px solid ${C.purple}`, borderRadius: 18, background: C.panel, opacity: prog(f, dur * (0.02 + i * 0.04), dur * (0.02 + i * 0.04) + 18)}}>
            <div style={{fontSize: 32, color: C.purple, fontWeight: 700}}>{t}</div>
            <div style={{fontSize: 24, color: C.dim, marginTop: 14}}>defined next, one per beat</div>
          </div>
        ))}
      </div>
    );
  }
  if (!card || !def) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: prog(f, -20, 24)}}>
      <div style={{position: 'absolute', left: 100, top: 170, color: C.purple, fontFamily: mono, fontSize: 21}}>THE BASICS · {id.split('.')[1]}</div>
      <Card x={100} y={320} w={660} kind={card.kind} name={card.name} role={card.role} nameSize={28} appear={prog(f, -10, 24)} color={C.cyan} />
      <GlossaryPanel d={def} p={prog(f, dur * 0.03, dur * 0.75)} x={850} y={230} w={1000} />
    </div>
  );
};
