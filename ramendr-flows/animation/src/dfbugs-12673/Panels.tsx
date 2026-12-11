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
  <div style={{position: 'absolute', left: 110, top: 158, fontSize: 27, letterSpacing: 2, color, fontWeight: 700, opacity: prog(f, -10, 24)}}>{kicker}</div>
  <div style={{position: 'absolute', left: 110, top: 203, fontSize: 44, fontWeight: 800, color: C.text, opacity: prog(f, -10, 26)}}>{title}</div>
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
      <div style={{fontSize: 26, color: C.text, marginTop: 6}}>One record decides the move, and one record holds the copy of every volume.</div>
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
      ].map(([line, col], i) => <div key={line as string} style={{fontFamily: mono, fontSize: 20, color: col as string, lineHeight: 1.55, whiteSpace: 'pre', opacity: prog(f, dur * (0.1 + i * 0.04), dur * (0.1 + i * 0.04) + 18)}}>{line}</div>)}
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
      <div style={{fontFamily: mono, fontSize: 20, color: C.text, marginTop: 12, lineHeight: 1.4, overflowWrap: 'anywhere'}}>{key}</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 12}}>{note}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 640, width: 1700, padding: '22px 28px', border: `2px solid ${C.green}`, borderRadius: 18, background: `${C.green}0e`, opacity: prog(f, dur * 0.4, dur * 0.4 + 24)}}>
      <div style={{fontSize: 28, color: C.text}}>The key contains the array's management address, so the two sites never share one.</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 760, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.56, dur * 0.56 + 24)}}>
      A volume record created on spoke-0 names the spoke-0 key. A volume record created on spoke-1 names the spoke-1 key.
    </div>
    <div style={{position: 'absolute', left: 110, top: 860, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.7, dur * 0.7 + 24)}}>
      Carry a record across sites unchanged, and its address still points home.
    </div>
  </div>
);

const TheClaim: React.FC<{f: number; dur: number; card?: {kind: string; name: string; role: string}; def?: Def}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE REQUEST" title="A claim is the ask, not the disk." color={C.blue} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 330, width: 660, padding: '28px 32px', border: `2px solid ${C.blue}`, borderRadius: 18, background: `${C.blue}0e`, opacity: prog(f, dur * 0.08, dur * 0.08 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 16, color: C.blue}}>PersistentVolumeClaim</div>
      <div style={{fontFamily: mono, fontSize: 26, color: C.text, marginTop: 8, lineHeight: 1.3}}>hammerdb-rhel9-rootdisk-mgd-grp</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 12}}>the request for the root disk</div>
      <div style={{marginTop: 18}}><Chip t="namespace gitops-vms" c={C.green} /></div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 640, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.36, dur * 0.36 + 24)}}>
      The application asks for a disk. Kubernetes answers with a different object, a PersistentVolume, which is the record of the real disk.
    </div>
    <div style={{position: 'absolute', left: 110, top: 775, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.54, dur * 0.54 + 24)}}>
      The claim can be rebuilt anywhere. The record is the part that carries the disk's identity and its address.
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

export const GlossaryScene: React.FC<{id: string; f: number; dur: number; card?: {kind: string; name: string; role: string}; def?: Def}> = ({id, f, dur, def}) => {
  if (id === '1.1') return <TwoSites f={f} dur={dur} />;
  if (id === '1.2') return <TheAddress f={f} dur={dur} />;
  if (id === '1.3') return <TwoKeys f={f} dur={dur} />;
  if (id === '1.4') return <TheClaim f={f} dur={dur} />;
  if (id === '1.7') return <WhoWrites f={f} dur={dur} />;
  if (id === '1.8') return <SoFar1 f={f} dur={dur} />;
  if (!def) return null;
  const p = prog(f, dur * 0.04, dur * 0.7);
  return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 110, top: 158, fontSize: 27, letterSpacing: 2, color: C.purple, fontWeight: 700}}>NEW TERM</div>
    <div style={{position: 'absolute', left: 110, top: 203, fontSize: 44, fontWeight: 800, color: C.text}}>{def.what.split('.')[0]}.</div>
    <GlossaryPanel d={def} p={p} x={110} y={320} w={1700} />
  </div>;
};

export const PANEL_DATA: Record<string, {title: string; color: string; lines: string[]}> = {};
export const PANEL_BEATS = new Set<string>([...Object.keys(PANEL_DATA)]);
