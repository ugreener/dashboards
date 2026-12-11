import React from 'react';
import {C, mono, sans} from '../theme';
import {Def, GlossaryPanel} from '../components/newcomer';
import {prog} from '../lib/anim';

export const PHASES_A = ['The pieces', 'The restore', 'The address', 'The fix', 'The edges', 'What to remember'];

const KEY0 = 'csi-powerstore.dellemc.com/10.46.48.20-nvmetcp';
const KEY1 = 'csi-powerstore.dellemc.com/10.46.48.30-nvmetcp';

const Chip: React.FC<{t: string; c: string; a?: number}> = ({t, c, a = 1}) => (
  <span style={{display: 'inline-block', opacity: a, padding: '3px 12px', borderRadius: 999, border: `1.5px solid ${c}`, background: `${c}1c`, color: c, fontFamily: mono, fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap'}}>{t}</span>
);

const Head: React.FC<{kicker: string; title: string; color: string; f: number; dur: number}> = ({kicker, title, color, f, dur}) => <>
  <div style={{position: 'absolute', left: 110, top: 172, fontSize: 27, letterSpacing: 2, color, fontWeight: 700, opacity: prog(f, -10, 24)}}>{kicker}</div>
  <div style={{position: 'absolute', left: 110, top: 217, fontSize: 44, fontWeight: 800, color: C.text, opacity: prog(f, -10, 26)}}>{title}</div>
</>;

export const ColdOpen: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 178, textAlign: 'center', fontSize: 62, fontWeight: 800, color: C.text, opacity: prog(f, dur * 0.02, dur * 0.02 + 28)}}>
      The disk arrived. The pod did not.
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 266, textAlign: 'center', fontSize: 27, color: C.dim, opacity: prog(f, dur * 0.05, dur * 0.05 + 24)}}>
      A planned move restored the volume. Then no node on the target could use it.
    </div>
    {[
      ['SOURCE SITE', 'spoke-0', 'the application was running here', C.spoke0, 110],
      ['TARGET SITE', 'spoke-1', 'the planned move is going here', C.spoke1, 1130],
    ].map(([role, site, sub, col, x], i) => <div key={site as string} style={{position: 'absolute', left: x as number, top: 350, width: 680, padding: '28px 34px', border: `2px solid ${col}`, borderRadius: 22, background: `${col}10`, opacity: prog(f, dur * (0.11 + i * 0.09), dur * (0.11 + i * 0.09) + 28)}}>
      <div style={{fontFamily: mono, fontSize: 18, color: col as string, letterSpacing: 1.5}}>{role}</div>
      <div style={{fontSize: 40, color: C.text, fontWeight: 700, marginTop: 10}}>{site}</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 10}}>{sub}</div>
    </div>)}
    <div style={{position: 'absolute', left: 790, top: 360, width: 340, padding: '20px 18px', border: `2px solid ${C.green}`, borderRadius: 18, background: C.bg, textAlign: 'center', opacity: prog(f, dur * 0.26, dur * 0.26 + 26)}}>
      <div style={{fontFamily: mono, fontSize: 15, color: C.green}}>PersistentVolumeClaim</div>
      <div style={{fontSize: 22, color: C.text, fontWeight: 700, marginTop: 6}}>Bound</div>
      <div style={{fontSize: 19, color: C.dim, marginTop: 4}}>the data is intact</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 630, textAlign: 'center', fontSize: 32, color: C.text, opacity: prog(f, dur * 0.46, dur * 0.46 + 26)}}>
      Then the guest stopped before a node was chosen.
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontSize: 24, color: C.red, fontFamily: mono, opacity: prog(f, dur * 0.58, dur * 0.58 + 24)}}>
      node(s) didn't match PersistentVolume's node affinity
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 758, textAlign: 'center', fontSize: 25, color: C.amber, opacity: prog(f, dur * 0.7, dur * 0.7 + 24)}}>
      The volume was fine. The address written on it pointed at the wrong site.
    </div>
  </div>
);

const TwoSites: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE PHYSICAL PICTURE" title="Two sites, one array each, one disk that moves." color={C.blue} f={f} dur={dur} />
    {([
      ['SPOKE-0 · ocp-edge95', 'SOURCE SITE', 'VSA-A', 'worker label names VSA-A', C.spoke0, 110],
      ['SPOKE-1 · ocp-edge97', 'TARGET SITE', 'VSA-B', 'worker label names VSA-B', C.spoke1, 1010],
    ] as [string, string, string, string, string, number][]).map(([site, role, arr, tag, col, x], i) => <div key={site} style={{position: 'absolute', left: x, top: 310, width: 800, padding: '26px 32px', border: `2px solid ${col}`, borderRadius: 20, background: `${col}10`, opacity: prog(f, dur * (0.05 + i * 0.1), dur * (0.05 + i * 0.1) + 26)}}>
      <div style={{fontFamily: mono, fontSize: 19, color: col, letterSpacing: 1}}>{site}</div>
      <div style={{fontSize: 44, fontWeight: 800, color: C.text, marginTop: 8}}>{role}</div>
      <div style={{fontSize: 24, color: C.dim, marginTop: 10}}>{arr} · {tag}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 575, width: 1700, padding: '18px 26px', border: `2px solid ${C.orange}`, borderRadius: 18, background: `${C.orange}0e`, opacity: prog(f, dur * 0.36, dur * 0.36 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: C.orange, letterSpacing: 1.4}}>THE HUB · ocp-edge36</div>
      <div style={{fontSize: 26, color: C.text, marginTop: 6}}>One record decides the move, and one store holds the protected copy of every volume.</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 720, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.52, dur * 0.52 + 24)}}>
      Each site reaches only its own array. That is what makes a disk local to a site, and what makes the address on it matter.
    </div>
    <div style={{position: 'absolute', left: 110, top: 820, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.68, dur * 0.68 + 24)}}>
      The copy between the arrays is the data. The record that names the disk is what Kubernetes schedules against.
    </div>
  </div>
);

const TheAddress: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="NODE AFFINITY" title="A volume record can carry an address." color={C.cyan} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 300, width: 900, padding: '22px 26px', border: `1.5px solid ${C.border}`, borderRadius: 14, background: C.panel, opacity: prog(f, dur * 0.05, dur * 0.05 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 15, color: C.faint, marginBottom: 10}}>PersistentVolume · csivol-d734be860c · spec</div>
      {[
        ['nodeAffinity:', C.purple],
        ['  required:', C.purple],
        ['    nodeSelectorTerms:', C.purple],
        ['    - matchExpressions:', C.purple],
        [`      - key: ${KEY0}`, C.cyan],
        ['        operator: In', C.dim],
        ['        values: ["true"]', C.dim],
      ].map(([line, col], i) => <div key={line as string} style={{fontFamily: mono, fontSize: 19, color: col as string, lineHeight: 1.55, whiteSpace: 'pre', opacity: prog(f, dur * (0.1 + i * 0.04), dur * (0.1 + i * 0.04) + 18)}}>{line}</div>)}
    </div>
    <div style={{position: 'absolute', left: 1080, top: 320, width: 760, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.32, dur * 0.32 + 24)}}>
      The block is called node affinity. It is a selector, written the same way as a node label selector.
    </div>
    <div style={{position: 'absolute', left: 1080, top: 520, width: 760, fontSize: 26, color: C.dim, lineHeight: 1.45, opacity: prog(f, dur * 0.48, dur * 0.48 + 24)}}>
      A pod that uses this volume may only run on a node whose labels match. Kubernetes treats it as a hard rule.
    </div>
    <div style={{position: 'absolute', left: 1080, top: 700, width: 760, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.64, dur * 0.64 + 24)}}>
      For a storage area network disk, the rule is really a reachability statement: this node can talk to that array.
    </div>
  </div>
);

const TwoKeys: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE SAME RECORD, TWO SITES" title="Each site's key is different." color={C.cyan} f={f} dur={dur} />
    {[
      ['spoke-0 · VSA-A', KEY0, 'every worker on spoke-0 carries it', C.spoke0, 110],
      ['spoke-1 · VSA-B', KEY1, 'every worker on spoke-1 carries it', C.spoke1, 1010],
    ].map(([site, key, note, col, x], i) => <div key={site as string} style={{position: 'absolute', left: x as number, top: 320, width: 800, padding: '26px 30px', border: `2px solid ${col}`, borderRadius: 20, background: `${col}0e`, opacity: prog(f, dur * (0.06 + i * 0.12), dur * (0.06 + i * 0.12) + 26)}}>
      <div style={{fontFamily: mono, fontSize: 19, color: col as string, letterSpacing: 1}}>{site}</div>
      <div style={{fontFamily: mono, fontSize: 19, color: C.text, marginTop: 12, lineHeight: 1.45, overflowWrap: 'anywhere'}}>{key}</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 12}}>{note}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 650, width: 1700, padding: '22px 28px', border: `2px solid ${C.green}`, borderRadius: 18, background: `${C.green}0e`, opacity: prog(f, dur * 0.4, dur * 0.4 + 24)}}>
      <div style={{fontSize: 28, color: C.text}}>The key contains the array's management address, so the two sites never share one.</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 770, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.56, dur * 0.56 + 24)}}>
      A record created on spoke-0 names the spoke-0 key. A record created on spoke-1 names the spoke-1 key.
    </div>
    <div style={{position: 'absolute', left: 110, top: 870, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.7, dur * 0.7 + 24)}}>
      Carry a record across sites unchanged, and its address still points home.
    </div>
  </div>
);

const WhoWrites: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="TWO AUTHORS" title="The record is written twice in its life." color={C.purple} f={f} dur={dur} />
    {[
      ['First provision', 'The storage driver creates the disk and writes the record, including the node key of the array that owns it.', C.green],
      ['Restore on the other site', 'Ramen rebuilds the record from the protected copy. Whatever the copy contains becomes the new record.', C.orange],
    ].map(([k, v, col], i) => <div key={k as string} style={{position: 'absolute', left: 110, top: 320 + i * 250, width: 1700, padding: '26px 30px', border: `2px solid ${col}`, borderRadius: 18, background: `${col}0e`, opacity: prog(f, dur * (0.06 + i * 0.18), dur * (0.06 + i * 0.18) + 26)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: col as string, letterSpacing: 1.3}}>{k.toUpperCase()}</div>
      <div style={{fontSize: 28, color: C.text, marginTop: 10, lineHeight: 1.4}}>{v}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 830, width: 1700, fontSize: 27, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.56, dur * 0.56 + 24)}}>
      A restore that copies the record verbatim copies the address too. On the other site, that address belongs to the site it left.
    </div>
  </div>
);

const SoFar1: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="SO FAR" title="Three facts to carry forward." color={C.blue} f={f} dur={dur} />
    {[
      ['1', 'A volume record can name the nodes that may use it. For a SAN disk, that rule means reachability to one array.', C.cyan],
      ['2', 'The name of that rule differs per site, because it contains the array address.', C.green],
      ['3', 'A restore rebuilds the record. If it copies the old rule, the new record points at the old site.', C.orange],
    ].map(([n, v, col], i) => <div key={n as string} style={{position: 'absolute', left: 110, top: 330 + i * 190, width: 1700, display: 'flex', gap: 24, alignItems: 'flex-start', opacity: prog(f, dur * (0.06 + i * 0.16), dur * (0.06 + i * 0.16) + 24)}}>
      <div style={{flex: 'none', width: 54, height: 54, borderRadius: 27, border: `2px solid ${col}`, color: col as string, fontFamily: mono, fontSize: 26, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      <div style={{fontSize: 29, color: C.text, lineHeight: 1.42}}>{v}</div>
    </div>)}
  </div>
);

// ---------------------------------------------------------------- panels

type Panel = {title: string; kicker: string; color: string; lines: string[]; mono?: string[]; mono2?: string[]; note?: string};
export const PANEL_DATA: Record<string, Panel> = {
  '0.2': {
    kicker: 'WHAT THE RESTORE CREATED', color: C.red, title: 'The record came back with the old address.',
    mono: ['nodeAffinity: csi-powerstore.dellemc.com/10.46.48.20-nvmetcp', 'target workers: csi-powerstore.dellemc.com/10.46.48.30-nvmetcp'],
    lines: ['The rule is valid. It is simply a rule about the other site.'],
  },
  '0.3': {
    kicker: 'SOURCES AND SCOPE', color: C.blue, title: 'What this video is, and what it is not.',
    lines: [
      'The topology keys, the volume record and the class values were read from both spokes.',
      'The code is the merged upstream fix, not the build running in this lab.',
      'There is no recorded run. Mechanisms are explained from source and labelled as such.',
    ],
  },
  '2.4': {
    kicker: 'CLEANUP BEFORE CREATE · BEFORE THE FIX', color: C.cyan, title: 'The cleanup resets the links, not the address.',
    lines: [
      'Clears the old claim reference: UID, resource version and API version.',
      'Replaces the disk handle when a destination handle was recorded.',
      'Sets the cluster identity and the image pull secrets.',
      'Leaves spec.nodeAffinity exactly as it arrived.',
    ],
  },
  '3.1': {
    kicker: 'PERSISTENTVOLUME · spec.nodeAffinity', color: C.red, title: 'The address cannot change after the record exists.',
    lines: [
      'A change to an already set node affinity is rejected by the API server.',
      'The only exception is an alpha feature gate, MutablePVNodeAffinity, which is off by default.',
      'So the value has to be correct before the create call, not repaired afterwards.',
    ],
  },
  '3.2': {
    kicker: 'POD EVENT · FailedScheduling', color: C.amber, title: 'The scheduler reports a place, not a disk.',
    mono: ["0/N nodes are available: N node(s) didn't match PersistentVolume's node affinity"],
    lines: [
      'The conflict reason is volume node affinity. The disk exists and the claim is bound.',
      'No node is allowed to use that disk, so no node can host the pod.',
      'N is your node count. The wording is the scheduler constant, not a lab quote.',
    ],
  },
  '3.3': {
    kicker: 'DELETE AND RESTORE AGAIN', color: C.purple, title: 'Deleting the record relives the same failure.',
    lines: [
      'The next restore downloads the same stored object from the metadata store.',
      'The stored object still carries the source rule.',
      'In between, you also lose the record that names the disk.',
    ],
  },
  '3.4': {
    kicker: 'THE TEMPTING WORKAROUND', color: C.red, title: 'Do not teach the target to speak the old address.',
    lines: [
      'The label asserts that a node can reach that array. On the target, it cannot.',
      'A later volume scheduled against that label fails in the same way.',
      'A worker replacement loses the label, and the real configuration gap stays hidden.',
    ],
  },
  '4.1': {
    kicker: 'UPDATE PV NODE AFFINITY FOR RESTORE', color: C.purple, title: 'Resolve the class before the create.',
    lines: [
      'The StorageClass comes from the record, here powerstore-sc-group.',
      'Candidates come from the VRG replication class selector.',
      'Match on provisioner and schedule, then on the storage and replication IDs.',
    ],
  },
  '4.2': {
    kicker: 'VOLUMEREPLICATIONCLASS · parameter', color: C.cyan, title: "One parameter names this site's key.",
    mono: ['ramendr.openshift.io/accessibleTopology', '[{"csi-powerstore.dellemc.com/10.46.48.30-nvmetcp": "true"}]'],
    lines: ['The key is prefixed. This build has no unprefixed alias.'],
  },
  '4.3': {
    kicker: 'JSON SEGMENTS · NODE SELECTOR TERMS', color: C.blue, title: 'Segments become terms, keys become expressions.',
    mono: ['[{ "csi-powerstore.dellemc.com/10.46.48.30-nvmetcp": "true" }]'],
    mono2: ['nodeSelectorTerms:', '- matchExpressions:', '  - key: csi-powerstore.dellemc.com/10.46.48.30-nvmetcp', '    operator: In', '    values: ["true"]'],
    lines: ['Terms are alternatives. Expressions inside one term must all match.'],
  },
  '4.4': {
    kicker: 'THE PARSER', color: C.amber, title: 'Strict about shape, quiet about absence.',
    lines: [
      'null is an error. Malformed JSON is an error.',
      'An empty array is accepted and changes nothing, so it cannot clear the field.',
      'A missing parameter is accepted and changes nothing.',
    ],
  },
  '4.7': {
    kicker: 'WHY THE CLASS', color: C.green, title: 'The class is local, so the value is local.',
    lines: [
      "Each site's class names its own array as the source.",
      'The class already holds the schedule and the peer, so the key lives with them.',
      'There is no central map of node keys to maintain.',
    ],
  },
  '5.1': {
    kicker: 'MATCHING CLASS · NO PARAMETER', color: C.red, title: 'A class without the parameter fails silently.',
    lines: [
      'No log, no error, and the restore continues.',
      'The record keeps the source rule.',
      'The guest is unschedulable, and nothing in the logs points at the class.',
    ],
  },
  '5.2': {
    kicker: 'NO MATCHING CLASS · LOGGED SKIP', color: C.amber, title: 'No matching class is logged, and still skipped.',
    mono: ['Could not find matching VRC or VGRC for PV, skipping node affinity from topology'],
    lines: ['The restore continues with the rule the record arrived with.'],
  },
  '5.3': {
    kicker: 'MALFORMED VALUE · FAILED RESTORE', color: C.red, title: 'A malformed value fails the restore.',
    mono: ['failed to create node affinity from accessible topology in VolumeReplicationClass ...'],
    lines: ['The VRG reports a cluster data error and the application stays down.'],
  },
  '5.4': {
    kicker: 'CLASS SELECTION ORDER', color: C.purple, title: 'VRC first, VGRC only as a fallback.',
    lines: [
      'A matching VRC without the parameter pre-empts the VGRC entirely.',
      'VGRC candidates are listed only when the content CRD is installed.',
      'Put the key on the class this build actually selects.',
    ],
  },
  '5.5': {
    kicker: 'EXISTING RECORD ON THE TARGET', color: C.cyan, title: 'An existing record is adopted, not rewritten.',
    lines: [
      'The restored copy is discarded when the record already exists.',
      'The asynchronous restore never updates a volume record.',
      'The fix applies to new restores only.',
    ],
  },
  '5.6': {
    kicker: 'AMBIGUOUS CLASSES', color: C.amber, title: 'Ambiguity fails the restore.',
    mono: ['Multiple VolumeReplicationClass found, with no default annotation (...)'],
    lines: ['Mark one class as the default instead of letting Ramen guess.'],
  },
  '5.7': {
    kicker: 'SCOPE', color: C.blue, title: 'The fix is opt-in and bounded.',
    lines: [
      'Asynchronous replication only. Synchronous disaster recovery is untouched.',
      'File based replication uses a different restore path.',
      'No parameter, no change. That is the intended behaviour, and the trap.',
    ],
  },
  '6.2': {
    kicker: 'THE RULE', color: C.green, title: 'Write the address of the site you are creating on.',
    lines: [
      'A restored record must describe the site it is created on.',
      'It must be written before it is created, because it cannot be corrected later.',
      "A rule copied from the other site is not a rule about this one.",
    ],
  },
  '6.3': {
    kicker: 'WHAT TO CHECK', color: C.cyan, title: 'Check the class the workload actually selects.',
    lines: [
      'It must carry ramendr.openshift.io/accessibleTopology.',
      "The value must be the local array's node key, with the value true.",
      'After a class change, only a new restore picks it up.',
    ],
  },
  '6.4': {
    kicker: 'THE OPEN QUESTION', color: C.amber, title: 'Merged upstream, still landing downstream.',
    lines: [
      'The fix is merged in the upstream Ramen repository.',
      'Two backports exist, for the 5.0 and 4.22 lines, both still in testing.',
      'The lab build predates them, and this video does not claim it contains the change.',
    ],
  },
};

export const FULL = new Set(['0.2', '0.3', '4.7', '3.1', '3.2', '3.3', '3.4', '4.3', '4.4', '5.7', '6.2', '6.4']);

export const BeatPanel: React.FC<{id: string; f: number; dur: number}> = ({id, f, dur}) => {
  const d = PANEL_DATA[id];
  if (!d) return null;
  const full = FULL.has(id);
  const a = prog(f, 0, 24);
  const left = full ? 110 : 920;
  const top = full ? '50%' : 215;
  const width = full ? 1700 : 920;
  return <div style={{position: 'absolute', left, top, width, transform: full ? 'translateY(-50%)' : undefined, padding: full ? '30px 34px' : '24px 28px', border: `2px solid ${d.color}`, borderRadius: 20, background: C.bg, opacity: a, fontFamily: sans, boxShadow: '0 20px 70px #000c'}}>
    <div style={{fontFamily: mono, fontSize: full ? 16 : 14, letterSpacing: 1.3, color: d.color}}>{d.kicker}</div>
    <div style={{fontSize: full ? 38 : 28, fontWeight: 700, color: C.text, marginTop: 10, marginBottom: full ? 24 : 16, lineHeight: 1.25}}>{d.title}</div>
    {d.mono ? d.mono.map((l, i) => <div key={l} style={{fontFamily: mono, fontSize: full ? 20 : 16, color: d.color, lineHeight: 1.5, marginBottom: 14, overflowWrap: 'anywhere', opacity: prog(f, dur * (0.06 + i * 0.02), dur * (0.06 + i * 0.02) + 18)}}>{l}</div>) : null}
    {d.mono2 ? <div style={{padding: '14px 18px', border: `1.5px solid ${C.border}`, borderRadius: 12, background: C.panel, marginBottom: 18}}>{d.mono2.map((l, i) => <div key={l} style={{fontFamily: mono, fontSize: full ? 19 : 15, color: C.dim, lineHeight: 1.5, whiteSpace: 'pre', opacity: prog(f, dur * (0.1 + i * 0.02), dur * (0.1 + i * 0.02) + 18)}}>{l}</div>)}</div> : null}
    {d.lines.map((l, i) => <div key={l} style={{fontSize: full ? 27 : 23, color: i === d.lines.length - 1 && full ? C.amber : C.text, lineHeight: 1.42, marginTop: full ? 16 : 14, opacity: prog(f, dur * (0.08 + i * 0.08), dur * (0.08 + i * 0.08) + 20)}}>{l}</div>)}
    {d.note ? <div style={{fontSize: 18, color: C.faint, marginTop: 16}}>{d.note}</div> : null}
  </div>;
};

const TERMS: Record<string, string> = {'1.4': 'PersistentVolumeClaim', '1.5': 'PersistentVolume', '1.6': 'VolumeReplicationClass'};

export const GlossaryScene: React.FC<{id: string; f: number; dur: number; card?: {kind: string; name: string; role: string}; def?: Def}> = ({id, f, dur, def}) => {
  if (id === '1.1') return <TwoSites f={f} dur={dur} />;
  if (id === '1.2') return <TheAddress f={f} dur={dur} />;
  if (id === '1.3') return <TwoKeys f={f} dur={dur} />;
  if (id === '1.7') return <WhoWrites f={f} dur={dur} />;
  if (id === '1.8') return <SoFar1 f={f} dur={dur} />;
  if (!def) return null;
  const p = prog(f, dur * 0.04, dur * 0.7);
  return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 110, top: 172, fontSize: 27, letterSpacing: 2, color: C.purple, fontWeight: 700}}>NEW TERM</div>
    <div style={{position: 'absolute', left: 110, top: 217, fontSize: 44, fontWeight: 800, color: C.text, fontFamily: mono}}>{TERMS[id] ?? ''}</div>
    <GlossaryPanel d={def} p={p} x={110} y={370} w={1700} gap={34} />
  </div>;
};

export const PANEL_BEATS = new Set<string>([...Object.keys(PANEL_DATA)].filter((id) => !FULL.has(id)));
