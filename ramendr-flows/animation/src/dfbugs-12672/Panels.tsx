import React from 'react';
import {C, mono, sans} from '../theme';
import {Def, GlossaryPanel} from '../components/newcomer';
import {prog} from '../lib/anim';

export const PHASES_RUN = ['Prepared', 'Leg A', 'Leg B', 'Leg C', 'Result'];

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
      The record that stayed
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 266, textAlign: 'center', fontSize: 27, color: C.dim, opacity: prog(f, dur * 0.05, dur * 0.05 + 24)}}>
      A return move had the disks. The cluster would not accept the records it had left behind.
    </div>
    {[
      ['CURRENT SITE', 'spoke-1', 'the application runs here', C.spoke1, 110],
      ['RETURN TARGET', 'spoke-0', 'its old records are still here', C.spoke0, 1130],
    ].map(([role, site, sub, col, x], i) => <div key={site as string} style={{position: 'absolute', left: x as number, top: 350, width: 680, padding: '28px 34px', border: `2px solid ${col}`, borderRadius: 22, background: `${col}10`, opacity: prog(f, dur * (0.11 + i * 0.09), dur * (0.11 + i * 0.09) + 28)}}>
      <div style={{fontFamily: mono, fontSize: 18, color: col as string, letterSpacing: 1.5}}>{role}</div>
      <div style={{fontSize: 40, color: C.text, fontWeight: 700, marginTop: 10}}>{site}</div>
      <div style={{fontSize: 23, color: C.dim, marginTop: 10}}>{sub}</div>
    </div>)}
    <div style={{position: 'absolute', left: 760, top: 360, width: 400, padding: '20px 18px', border: `2px solid ${C.amber}`, borderRadius: 18, background: C.bg, textAlign: 'center', opacity: prog(f, dur * 0.26, dur * 0.26 + 26)}}>
      <div style={{fontFamily: mono, fontSize: 15, color: C.amber}}>PersistentVolume</div>
      <div style={{fontSize: 22, color: C.text, fontWeight: 700, marginTop: 6}}>Released</div>
      <div style={{fontSize: 19, color: C.dim, marginTop: 4}}>the data is intact</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 630, textAlign: 'center', fontSize: 31, color: C.text, opacity: prog(f, dur * 0.46, dur * 0.46 + 26)}}>
      Then the restore refused the record.
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 692, textAlign: 'center', fontSize: 23, color: C.red, fontFamily: mono, opacity: prog(f, dur * 0.58, dur * 0.58 + 24)}}>
      not restored by Ramen and not matching with backed up PV
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontSize: 25, color: C.amber, opacity: prog(f, dur * 0.7, dur * 0.7 + 24)}}>
      One change later, the same record was adopted and kept its identity.
    </div>
  </div>
);

const TwoSites: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE PHYSICAL PICTURE" title="Two sites, one application, two sets of records." color={C.blue} f={f} dur={dur} />
    {([
      ['SPOKE-1 · ocp-edge97', 'CURRENT SITE', 'runs the application before leg C', C.spoke1, 110],
      ['SPOKE-0 · ocp-edge95', 'RETURN TARGET', 'holds the records from the previous stay', C.spoke0, 1010],
    ] as [string, string, string, string, number][]).map(([site, role, tag, col, x], i) => <div key={site} style={{position: 'absolute', left: x, top: 310, width: 800, padding: '26px 32px', border: `2px solid ${col}`, borderRadius: 20, background: `${col}10`, opacity: prog(f, dur * (0.05 + i * 0.1), dur * (0.05 + i * 0.1) + 26)}}>
      <div style={{fontFamily: mono, fontSize: 19, color: col, letterSpacing: 1}}>{site}</div>
      <div style={{fontSize: 44, fontWeight: 800, color: C.text, marginTop: 8}}>{role}</div>
      <div style={{fontSize: 24, color: C.dim, marginTop: 10}}>{tag}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 575, width: 1700, padding: '18px 26px', border: `2px solid ${C.orange}`, borderRadius: 18, background: `${C.orange}0e`, opacity: prog(f, dur * 0.36, dur * 0.36 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: C.orange, letterSpacing: 1.4}}>THE HUB · ocp-edge36</div>
      <div style={{fontSize: 26, color: C.text, marginTop: 6}}>A DRPlacementControl decides the move. An ApplicationSet defines the objects Argo recreates.</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 720, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.52, dur * 0.52 + 24)}}>
      A move brings back the guest, its claims and its volume records. The records are the part that can survive a move on their own.
    </div>
    <div style={{position: 'absolute', left: 110, top: 820, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.68, dur * 0.68 + 24)}}>
      On the return target, the previous stay left two volume records behind. This video is about what the restore does with them.
    </div>
  </div>
);

const Released: React.FC<{f: number; dur: number}> = ({f, dur}) => {
  const phases: [string, string, string][] = [
    ['Pending', 'waiting for a claim', C.faint],
    ['Available', 'free to be claimed', C.blue],
    ['Bound', 'linked to one claim', C.green],
    ['Released', 'the claim is gone, the record remains', C.amber],
    ['Failed', 'the storage could not finish', C.red],
  ];
  return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE RELEASED STATE" title="A record can outlive its claim." color={C.amber} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 320, display: 'flex', gap: 14}}>
      {phases.map(([name, what, col], i) => <div key={name} style={{width: 330, padding: '18px 18px', border: `2px solid ${name === 'Released' ? col : C.border}`, borderRadius: 14, background: name === 'Released' ? `${col}14` : C.panel, opacity: prog(f, dur * (0.05 + i * 0.08), dur * (0.05 + i * 0.08) + 22)}}>
        <div style={{fontFamily: mono, fontSize: 22, color: name === 'Released' ? col : C.dim, fontWeight: 700}}>{name}</div>
        <div style={{fontSize: 18, color: C.dim, marginTop: 8, lineHeight: 1.35}}>{what}</div>
      </div>)}
    </div>
    <div style={{position: 'absolute', left: 110, top: 560, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.46, dur * 0.46 + 24)}}>
      Released means the claim was deleted, but the record was kept. That happens when the reclaim policy is Retain.
    </div>
    <div style={{position: 'absolute', left: 110, top: 680, width: 1700, fontSize: 26, color: C.dim, lineHeight: 1.45, opacity: prog(f, dur * 0.6, dur * 0.6 + 24)}}>
      The record still points at the claim that used to own it. Until that stale link is cleared, a new claim cannot use it.
    </div>
    <div style={{position: 'absolute', left: 110, top: 810, width: 1700, padding: '20px 26px', border: `2px solid ${C.green}`, borderRadius: 16, background: `${C.green}0e`, opacity: prog(f, dur * 0.72, dur * 0.72 + 24)}}>
      <div style={{fontSize: 26, color: C.text}}>The disk is fine. The record is fine. The link and the missing mark are the problem.</div>
    </div>
  </div>;
};

const ClaimRef: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE LINK" title="claimRef names one exact claim." color={C.cyan} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 320, width: 800, padding: '24px 30px', border: `1.5px solid ${C.border}`, borderRadius: 14, background: C.panel, opacity: prog(f, dur * 0.06, dur * 0.06 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 15, color: C.faint, marginBottom: 10}}>PersistentVolume · csivol-d734be860c · spec.claimRef</div>
      {[
        ['namespace: gitops-vms', C.cyan],
        ['name: hammerdb-rhel9-rootdisk-mgd-grp', C.cyan],
        ["uid: (the old claim's UID)", C.amber],
        ['resourceVersion: (its resource version)', C.amber],
        ['apiVersion: v1', C.dim],
      ].map(([l, col], i) => <div key={l as string} style={{fontFamily: mono, fontSize: 19, color: col as string, lineHeight: 1.6, opacity: prog(f, dur * (0.12 + i * 0.05), dur * (0.12 + i * 0.05) + 18)}}>{l}</div>)}
    </div>
    <div style={{position: 'absolute', left: 1000, top: 340, width: 810, fontSize: 26, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.34, dur * 0.34 + 24)}}>
      Namespace and name say which claim. The UID, resource version and API version say which exact object.
    </div>
    <div style={{position: 'absolute', left: 1000, top: 540, width: 810, fontSize: 26, color: C.dim, lineHeight: 1.45, opacity: prog(f, dur * 0.5, dur * 0.5 + 24)}}>
      A new claim with the same name gets a new UID. The old record still names the old one, so the two do not match.
    </div>
    <div style={{position: 'absolute', left: 1000, top: 720, width: 810, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.66, dur * 0.66 + 24)}}>
      Clearing the three identity fields keeps the namespace and name, and removes the link to a claim that no longer exists.
    </div>
  </div>
);

const Annotation: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE RESTORE MARK" title="Ramen marks the records it restores." color={C.purple} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 310, width: 1700, padding: '24px 30px', border: `2px solid ${C.purple}`, borderRadius: 18, background: `${C.purple}0e`, opacity: prog(f, dur * 0.06, dur * 0.06 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 20, color: C.purple, overflowWrap: 'anywhere'}}>volumereplicationgroups.ramendr.openshift.io/ramen-restore</div>
      <div style={{fontFamily: mono, fontSize: 24, color: C.text, marginTop: 8}}>value: True</div>
    </div>
    {[
      ['Who adds it', 'Ramen, when it creates or adopts a volume record on the restore side.', C.green],
      ['Who reads it', 'The async restore, to decide whether a non-bound record is one it already manages.', C.blue],
      ['Why it matters', 'Before the fix, a record without this mark was treated as a stranger and rejected.', C.amber],
    ].map(([k, v, col], i) => <div key={k as string} style={{position: 'absolute', left: 110, top: 490 + i * 150, width: 1700, padding: '18px 26px', border: `1.5px solid ${C.border}`, borderLeft: `6px solid ${col}`, borderRadius: 12, background: C.panel, opacity: prog(f, dur * (0.2 + i * 0.14), dur * (0.2 + i * 0.14) + 24)}}>
      <div style={{fontFamily: mono, fontSize: 16, color: col as string, letterSpacing: 1.2}}>{k.toUpperCase()}</div>
      <div style={{fontSize: 25, color: C.text, marginTop: 8, lineHeight: 1.4}}>{v}</div>
    </div>)}
  </div>
);

const SoFar: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="SO FAR" title="Three facts to carry forward." color={C.blue} f={f} dur={dur} />
    {[
      ['1', 'A Released record still exists, and its claimRef still names the claim that used to own it.', C.amber],
      ['2', 'Only the namespace and name identify the claim. The UID identifies one exact object.', C.cyan],
      ['3', 'Ramen marks a record it restored. A non-bound record without that mark was rejected.', C.purple],
    ].map(([n, v, col], i) => <div key={n as string} style={{position: 'absolute', left: 110, top: 330 + i * 190, width: 1700, display: 'flex', gap: 24, alignItems: 'flex-start', opacity: prog(f, dur * (0.06 + i * 0.16), dur * (0.06 + i * 0.16) + 24)}}>
      <div style={{flex: 'none', width: 54, height: 54, borderRadius: 27, border: `2px solid ${col}`, color: col as string, fontFamily: mono, fontSize: 26, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      <div style={{fontSize: 29, color: C.text, lineHeight: 1.42}}>{v}</div>
    </div>)}
  </div>
);

// ---------------------------------------------------------------- panels

type Panel = {title: string; kicker: string; color: string; lines: string[]; mono?: string[]; mono2?: string[]};
export const PANEL_DATA: Record<string, Panel> = {
  '0.2': {
    kicker: 'THE REFUSAL', color: C.red, title: 'The restore found the record and turned it away.',
    lines: [
      'The record exists on the return target, in the Released state.',
      'It does not carry the Ramen restore annotation.',
      'The restore treats it as a stranger, and the move cannot finish.',
    ],
  },
  '0.3': {
    kicker: 'SOURCES AND SCOPE', color: C.blue, title: 'A recorded run, and one merged change.',
    lines: [
      'The run, the screenshots and the log lines come from 10 December 2026.',
      'The code comes from the merged upstream fix, pinned in the source trace.',
      'The tested build is the 4.22.z vehicle. The 5.1 target was not exercised.',
    ],
  },
  '2.1': {
    kicker: 'WHY A RECORD IS LEFT BEHIND', color: C.amber, title: 'The disk could not be deleted, so the record stayed.',
    lines: [
      'The source cleanup deletes the claim and asks the driver to remove the volume.',
      'A volume that is still a replication destination cannot be removed.',
      'With reclaim Retain, the volume record survives in Released state, with its claimRef intact.',
    ],
  },
  '2.3': {
    kicker: 'VALIDATEEXISTINGPV · BEFORE', color: C.red, title: 'The old decision, in order.',
    lines: [
      'Bound: validate it against the claim.',
      'Sync mode: update the record for sync.',
      'Not bound and async: accept it only if it carries the Ramen restore mark.',
      'Otherwise: reject it as not restored by Ramen.',
    ],
    mono: ['existingPV.GetAnnotations()[RestoreAnnotation] == RestoredByRamen'],
  },
  '2.4': {
    kicker: 'THE RESTORE ERROR', color: C.red, title: 'The exact refusal.',
    mono: ['found existing PV (csivol-d734be860c) not restored by Ramen and not matching with backed up PV'],
    lines: [
      'The record is there. The disk is there. The mark is missing.',
      'The restore returns an error instead of adopting the record.',
    ],
  },
  '2.5': {
    kicker: 'THE RESULT ON THE TARGET', color: C.red, title: 'No claim, no guest, no completion.',
    lines: [
      'The restored claim cannot bind to a record the restore refused.',
      'The virtual machine is never created.',
      'The DRPC does not reach Completed, so the move stalls with the disks healthy and unused.',
    ],
  },
  '2.6': {
    kicker: 'TWO THINGS MADE IT A STRANGER', color: C.amber, title: 'A stale link and a missing mark.',
    lines: [
      'The claimRef still named a claim that no longer existed, with its old UID.',
      'The restore annotation was absent, so the record did not look like one Ramen had restored.',
      'The fix handles both in the adoption branch, before the restore mark is checked.',
    ],
  },
  '4.11': {
    kicker: 'LEG C · ADOPTION AT 17:17:57', color: C.green, title: 'Adoption in the operator log.',
    mono: ['17:17:57.281Z  PV exists and is Released - adopting it  {"PV":"csivol-628ecf5101"}', '17:17:57.314Z  PV exists and is Released - adopting it  {"PV":"csivol-d734be860c"}'],
    lines: [
      'csivol-d734be860c: UID b2421650-efd9-4bbf-98b8-da4e572b50d0, Released to Bound, handle unchanged.',
      'csivol-628ecf5101: UID 2333ae5e-0c65-459c-91be-a361e2b7f8a1, Released to Bound, handle unchanged.',
      'The claimRef UID changed to the new claim, and the old refusal did not appear.',
    ],
  },
  '3.1': {
    kicker: 'VALIDATEEXISTINGPV · AFTER', color: C.green, title: 'The new decision, in order.',
    lines: [
      'Bound: unchanged.',
      'Sync mode: unchanged.',
      'Asynchronous and Released: adopt it if the stale claim matches.',
      'Then the restore mark. Then the same error for anything else.',
    ],
    mono: ['if v.instance.Spec.Async != nil && existingPV.Status.Phase == corev1.VolumeReleased'],
  },
  '3.2': {
    kicker: 'ADOPTRELEASEDEXISTINGPV', color: C.cyan, title: 'Adoption is conditional.',
    lines: [
      'The existing record must have the same name as the record being restored.',
      'Its stale claimRef must name the same namespace and the same claim.',
      'If either differs, the restore fails instead of adopting the wrong disk.',
    ],
    mono: ['released PV %s claim %s/%s does not match backed up claim %s/%s'],
  },
  '3.3': {
    kicker: 'UPDATEEXISTINGPVFORADOPTION', color: C.purple, title: 'What adoption changes.',
    lines: [
      'Clears the claimRef UID, resourceVersion and apiVersion.',
      'Adds the restore annotation with value True.',
      'Updates the existing object. It does not delete and recreate it.',
    ],
    mono: ['clearPVClaimRef(pv)', 'addRestoreAnnotation(pv)', 'Update(ctx, pv)'],
  },
  '3.4': {
    kicker: 'WHY THAT LETS IT BIND', color: C.blue, title: 'The stale identity is the blocker.',
    lines: [
      'A claim and a record bind through claimRef. The UID is the exact identity of the claim.',
      'The restored claim is a new object with a new UID.',
      'Clearing the three identity fields keeps the namespace and name, and lets the binder set the new UID.',
    ],
  },
  '3.6': {
    kicker: 'A DIFFERENT CLAIM IS NOT ADOPTED', color: C.red, title: 'A mismatch is a hard failure.',
    mono: ['released PV csivol-d734be860c claim old-ns/old-pvc does not match backed up claim gitops-vms/hammerdb-rhel9-rootdisk-mgd-grp'],
    lines: ['Adoption is limited to the record and the claim the restore is rebuilding.'],
  },
  '5.1': {
    kicker: 'LEG C · IDENTITY', color: C.green, title: 'The same objects came back.',
    lines: [
      'Both PVs kept their UIDs and their volume handles.',
      'Both moved from Released to Bound and gained the restore annotation.',
      'The claimRef UID changed to the new claim UID, and the PVCs bound to the same PV names.',
    ],
  },
  '5.2': {
    kicker: 'THE WHOLE RUN', color: C.green, title: 'Three moves, six adoption lines, two per move.',
    lines: [
      'Leg A: two lines at 16:53:55 on spoke-0.',
      'Leg B: two lines at 17:03:50 on spoke-1.',
      'Leg C: two lines at 17:17:57 on spoke-0.',
      'The pre-fix refusal appears zero times.',
    ],
    mono: ['PV exists and is Released - adopting it'],
  },
  '5.3': {
    kicker: 'THE GUEST DATA', color: C.amber, title: 'The data stayed the same, with a caveat.',
    mono: ['sum(d_next_o_id) = 4206577 before and after'],
    lines: [
      'No writer was running during the run, by decision.',
      'So this proves preservation of the data that was there, not the recovery point or losslessness under load.',
    ],
  },
  '5.4': {
    kicker: 'GAPS IN THE RECORD', color: C.amber, title: 'What was not captured.',
    lines: [
      'No PowerStore replication pages before the initiate. Equivalent state is REST output only.',
      'No hub Argo CD Application tile.',
      'The leg C video is empty, and its completion capture is visually identical to the leg A capture.',
      'Leg B PV UIDs were not recorded before the move, so that same-object claim rests on the adoption log.',
    ],
  },
  '5.5': {
    kicker: 'BUILD AND SCOPE', color: C.blue, title: 'One vehicle was tested.',
    lines: [
      'Tested: ODR cluster operator v4.22.13-rhodf, image digest 67cefff5, source reference 8e8261f5.',
      'That source contains the merged adoption change.',
      'The 4.22.z backport is DFBUGS-12695. The ticket targets 5.1, which was not exercised.',
    ],
  },
  '6.2': {
    kicker: 'OPERATOR CHECKLIST', color: C.cyan, title: 'What to check on a return move.',
    lines: [
      'The PV is Released with reclaim Retain and its claimRef names the claim being restored.',
      'The operator log has "PV exists and is Released - adopting it" for each disk.',
      'The old "not restored by Ramen" error is absent.',
      'The PV UID is the same before and after, and the PVC binds to that name.',
    ],
  },
  '6.3': {
    kicker: 'REMEMBER', color: C.green, title: 'A Released record is a candidate, not garbage.',
    lines: [
      'It still names a real disk and a real claim.',
      'The fix clears the stale link, adds the mark, and keeps the object.',
      'The disk never moved. The paperwork caught up.',
    ],
  },
};

export const FULL = new Set(['0.2', '0.3', '2.3', '2.4', '2.5', '2.6', '4.11', '3.1', '3.2', '3.3', '3.4', '3.6', '5.1', '5.2', '5.3', '5.4', '5.5', '6.2', '6.3']);
export const SIDE = new Set(['2.1']);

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
    {d.mono ? d.mono.map((l, i) => <div key={l} style={{fontFamily: mono, fontSize: full ? 19 : 16, color: d.color, lineHeight: 1.5, marginBottom: 10, overflowWrap: 'anywhere', opacity: prog(f, dur * (0.06 + i * 0.02), dur * (0.06 + i * 0.02) + 18)}}>{l}</div>) : null}
    {d.mono2 ? <div style={{padding: '12px 16px', border: `1.5px solid ${C.border}`, borderRadius: 12, background: C.panel, marginBottom: 16}}>{d.mono2.map((l, i) => <div key={l} style={{fontFamily: mono, fontSize: full ? 18 : 15, color: C.dim, lineHeight: 1.5, opacity: prog(f, dur * (0.1 + i * 0.03), dur * (0.1 + i * 0.03) + 18)}}>{l}</div>)}</div> : null}
    {d.lines.map((l, i) => <div key={l} style={{fontSize: full ? 27 : 23, color: i === d.lines.length - 1 && full ? C.amber : C.text, lineHeight: 1.42, marginTop: full ? 14 : 12, opacity: prog(f, dur * (0.08 + i * 0.08), dur * (0.08 + i * 0.08) + 20)}}>{l}</div>)}
  </div>;
};

const TERMS: Record<string, string> = {'1.2': 'PersistentVolume', '1.3': 'PersistentVolumeClaim'};

export const GlossaryScene: React.FC<{id: string; f: number; dur: number; card?: {kind: string; name: string; role: string}; def?: Def}> = ({id, f, dur, card, def}) => {
  if (id === '1.1') return <TwoSites f={f} dur={dur} />;
  if (id === '1.4') return <Released f={f} dur={dur} />;
  if (id === '1.5') return <ClaimRef f={f} dur={dur} />;
  if (id === '1.6') return <Annotation f={f} dur={dur} />;
  if (id === '1.7') return <SoFar f={f} dur={dur} />;
  if (!def) return null;
  const p = prog(f, dur * 0.04, dur * 0.7);
  return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 110, top: 172, fontSize: 27, letterSpacing: 2, color: C.purple, fontWeight: 700}}>NEW TERM</div>
    <div style={{position: 'absolute', left: 110, top: 217, fontSize: 44, fontWeight: 800, color: C.text, fontFamily: mono}}>{TERMS[id] ?? card?.kind ?? ''}</div>
    <GlossaryPanel d={def} p={p} x={110} y={370} w={1700} gap={34} />
  </div>;
};

export const PANEL_BEATS = SIDE;
