import React from 'react';
import {C, mono, sans} from '../theme';
import {Def, GlossaryPanel} from '../components/newcomer';
import {prog} from '../lib/anim';

export const PHASES_B = ['The pieces', 'One field too early', 'Two states', 'The evidence', 'The fix', 'What it means'];

const Chip: React.FC<{t: string; c: string; a?: number}> = ({t, c, a = 1}) => (
  <span style={{display: 'inline-block', opacity: a, padding: '3px 12px', borderRadius: 999, border: `1.5px solid ${c}`, background: `${c}1c`, color: c, fontFamily: mono, fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap'}}>{t}</span>
);

const Head: React.FC<{kicker: string; title: string; color: string; f: number; dur: number}> = ({kicker, title, color, f, dur}) => <>
  <div style={{position: 'absolute', left: 110, top: 158, fontSize: 27, letterSpacing: 2, color, fontWeight: 700, opacity: prog(f, -10, 24)}}>{kicker}</div>
  <div style={{position: 'absolute', left: 110, top: 203, fontSize: 44, fontWeight: 800, color: C.text, opacity: prog(f, -10, 26)}}>{title}</div>
</>;

export const ColdOpen: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 172, textAlign: 'center', fontSize: 62, fontWeight: 800, color: C.text, opacity: prog(f, dur * 0.02, dur * 0.02 + 28)}}>
      Green check. Nothing running.
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 258, textAlign: 'center', fontSize: 27, color: C.dim, opacity: prog(f, dur * 0.05, dur * 0.05 + 24)}}>
      The console said the application had failed over. On the target there was no guest.
    </div>
    {[
      ['Protected applications row', 'FailedOver', 'with a green check', C.green],
      ['DR status popover', 'Failover complete', 'over "3 of 4 steps completed"', C.purple],
      ['Success banner', 'now deployed on spoke-1', 'raised on the phase change', C.amber],
    ].map(([name, value, sub, col], i) => <div key={name as string} style={{position: 'absolute', left: 150 + i * 560, top: 350, width: 500, padding: '24px 26px', border: `2px solid ${col}`, borderRadius: 18, background: `${col}10`, opacity: prog(f, dur * (0.12 + i * 0.08), dur * (0.12 + i * 0.08) + 26)}}>
      <div style={{fontFamily: mono, fontSize: 15, color: col as string, letterSpacing: 1.2}}>{name}</div>
      <div style={{fontSize: 30, color: C.text, fontWeight: 700, marginTop: 10, lineHeight: 1.2}}>{value}</div>
      <div style={{fontSize: 21, color: C.dim, marginTop: 8}}>{sub}</div>
    </div>)}
    <div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontSize: 30, color: C.text, opacity: prog(f, dur * 0.46, dur * 0.46 + 26)}}>
      The record said otherwise.
    </div>
    <div style={{position: 'absolute', left: 430, top: 665, width: 1060, padding: '18px 24px', border: `2px solid ${C.cyan}`, borderRadius: 16, background: C.panel, fontFamily: mono, fontSize: 23, color: C.text, lineHeight: 1.5, opacity: prog(f, dur * 0.58, dur * 0.58 + 24)}}>
      phase: FailedOver<br />progression: WaitForReadiness<br />Available: False, reason FailingOver
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 885, textAlign: 'center', fontSize: 25, color: C.amber, opacity: prog(f, dur * 0.72, dur * 0.72 + 24)}}>
      Three surfaces, one field too early. This video is about that field.
    </div>
  </div>
);

const TwoSites: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE PHYSICAL PICTURE" title="Two sites, a hub, and one application." color={C.blue} f={f} dur={dur} />
    {([
      ['SPOKE-1 · ocp-edge97', 'SOURCE SITE', 'the site the application leaves', C.spoke1, 110],
      ['SPOKE-0 · ocp-edge95', 'TARGET SITE', 'the site it should land on', C.spoke0, 1010],
    ] as [string, string, string, string, number][]).map(([site, role, tag, col, x], i) => <div key={site} style={{position: 'absolute', left: x, top: 310, width: 800, padding: '26px 32px', border: `2px solid ${col}`, borderRadius: 20, background: `${col}10`, opacity: prog(f, dur * (0.05 + i * 0.1), dur * (0.05 + i * 0.1) + 26)}}>
      <div style={{fontFamily: mono, fontSize: 19, color: col, letterSpacing: 1}}>{site}</div>
      <div style={{fontSize: 44, fontWeight: 800, color: C.text, marginTop: 8}}>{role}</div>
      <div style={{fontSize: 24, color: C.dim, marginTop: 10}}>{tag}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 575, width: 1700, padding: '18px 26px', border: `2px solid ${C.orange}`, borderRadius: 18, background: `${C.orange}0e`, opacity: prog(f, dur * 0.36, dur * 0.36 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: C.orange, letterSpacing: 1.4}}>THE HUB · ocp-edge36</div>
      <div style={{fontSize: 26, color: C.text, marginTop: 6}}>A controller called Ramen runs here, and writes one record per protected application.</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 720, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.52, dur * 0.52 + 24)}}>
      A failover is an instruction on that record: take this application and run it on the other site.
    </div>
    <div style={{position: 'absolute', left: 110, top: 820, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.68, dur * 0.68 + 24)}}>
      The instruction moves disks and objects. The console reads the same record to tell you how it went.
    </div>
  </div>
);

const TheRecord: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE RECORD" title="One object holds the whole story." color={C.orange} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 310, width: 1700, padding: '24px 30px', border: `2px solid ${C.orange}`, borderRadius: 18, background: `${C.orange}0e`, opacity: prog(f, dur * 0.06, dur * 0.06 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: C.orange}}>DRPlacementControl · hub · openshift-dr-ops</div>
      <div style={{fontFamily: mono, fontSize: 32, color: C.text, marginTop: 10}}>hammerdb-win-drpc</div>
    </div>
    {[
      ['spec', 'What you asked for: the policy, the preferred site, and the action (Failover or Relocate).'],
      ['status.phase', 'The stage the action has reached. It flips early, when the target takes over the disks.'],
      ['status.progression', 'The step inside that stage. It stays active until every step is done.'],
      ['status.conditions', 'Separate verdicts: is the data protected, is the peer ready, is the action available.'],
    ].map(([k, v], i) => <div key={k as string} style={{position: 'absolute', left: 110, top: 500 + i * 120, width: 1700, display: 'flex', gap: 26, alignItems: 'baseline', opacity: prog(f, dur * (0.18 + i * 0.11), dur * (0.18 + i * 0.11) + 22)}}>
      <div style={{flex: 'none', width: 360, fontFamily: mono, fontSize: 23, color: C.cyan}}>{k}</div>
      <div style={{fontSize: 25, color: C.text, lineHeight: 1.4}}>{v}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 1010, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.66, dur * 0.66 + 24)}}>
      Four different questions. A screen that answers one of them cannot claim the others.
    </div>
  </div>
);

const TwoFields: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="PHASE AND PROGRESSION" title="The stage flips before the work ends." color={C.cyan} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 300, width: 810, padding: '26px 30px', border: `2px solid ${C.cyan}`, borderRadius: 18, background: `${C.cyan}0e`, opacity: prog(f, dur * 0.05, dur * 0.05 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: C.cyan, letterSpacing: 1.2}}>status.phase</div>
      <div style={{fontSize: 27, color: C.text, marginTop: 10, lineHeight: 1.4}}>FailingOver, then FailedOver, then Relocating, then Relocated.</div>
      <div style={{fontSize: 22, color: C.dim, marginTop: 10}}>Moves when the target has taken over.</div>
    </div>
    <div style={{position: 'absolute', left: 960, top: 300, width: 850, padding: '26px 30px', border: `2px solid ${C.amber}`, borderRadius: 18, background: `${C.amber}0e`, opacity: prog(f, dur * 0.12, dur * 0.12 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: C.amber, letterSpacing: 1.2}}>status.progression</div>
      <div style={{fontSize: 27, color: C.text, marginTop: 10, lineHeight: 1.4}}>WaitForReadiness, Restoring, Cleaning Up, Completed.</div>
      <div style={{fontSize: 22, color: C.dim, marginTop: 10}}>Moves step by step, and only ends at Completed.</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 640, width: 1700, padding: '20px 28px', border: `2px solid ${C.red}`, borderRadius: 18, background: `${C.red}0e`, opacity: prog(f, dur * 0.36, dur * 0.36 + 24)}}>
      <div style={{fontSize: 27, color: C.text}}>Phase FailedOver means "the target owns the disks now". It does not mean "the application is running there".</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 790, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.54, dur * 0.54 + 24)}}>
      The rest of the work, restoring objects, starting the guest and cleaning the old site, happens after that flip.
    </div>
    <div style={{position: 'absolute', left: 110, top: 900, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.7, dur * 0.7 + 24)}}>
      So the phase answers "has the handover happened", and the progression answers "is the job finished".
    </div>
  </div>
);

const TheSteps: React.FC<{f: number; dur: number}> = ({f, dur}) => {
  const steps: [string, string, string][] = [
    ['1', 'Preparing', 'freeze the source, check the policy and the target'],
    ['2', 'Failover', 'promote the disks on the target'],
    ['3', 'Restoring', 'rebuild the objects and start the guest'],
    ['4', 'Clean up', 'remove the source copy, then reprotect'],
  ];
  return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="FOUR STEPS" title="Two of the four steps come after the flip." color={C.green} f={f} dur={dur} />
    {steps.map(([n, name, what], i) => <div key={name} style={{position: 'absolute', left: 110, top: 320 + i * 155, width: 1700, display: 'flex', gap: 24, alignItems: 'center', padding: '18px 24px', border: `2px solid ${i > 1 ? C.red : C.green}`, borderRadius: 14, background: i > 1 ? `${C.red}0c` : `${C.green}0c`, opacity: prog(f, dur * (0.06 + i * 0.14), dur * (0.06 + i * 0.14) + 24)}}>
      <div style={{flex: 'none', width: 48, height: 48, borderRadius: 24, border: `2px solid ${i > 1 ? C.red : C.green}`, color: i > 1 ? C.red : C.green, fontFamily: mono, fontSize: 24, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      <div style={{flex: 'none', width: 260, fontSize: 30, fontWeight: 700, color: C.text}}>{name}</div>
      <div style={{fontSize: 24, color: C.dim}}>{what}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 960, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.66, dur * 0.66 + 24)}}>
      The popover counts these four. "3 of 4" means cleanup is still running, and "2 of 4" means the guest may not exist yet.
    </div>
  </div>;
};

const TheSurfaces: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THREE SURFACES" title="Three places you read the result." color={C.purple} f={f} dur={dur} />
    {[
      ['Protected applications row', 'The status column and its icon. You scan it to see which applications are healthy.', C.blue],
      ['DR status popover', 'The title, the step train and the detail rows. You open it when a row looks wrong.', C.purple],
      ['Success banner', 'A toast after the phase changes. You read it when it appears and then move on.', C.green],
    ].map(([k, v, col], i) => <div key={k as string} style={{position: 'absolute', left: 110, top: 320 + i * 200, width: 1700, padding: '24px 30px', border: `2px solid ${col}`, borderRadius: 18, background: `${col}0e`, opacity: prog(f, dur * (0.06 + i * 0.15), dur * (0.06 + i * 0.15) + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: col as string, letterSpacing: 1.2}}>{k.toUpperCase()}</div>
      <div style={{fontSize: 27, color: C.text, marginTop: 8, lineHeight: 1.4}}>{v}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 950, width: 1700, fontSize: 27, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.6, dur * 0.6 + 24)}}>
      All three read the same record. If they read the same field, they can all be wrong in the same way.
    </div>
  </div>
);

const SoFar1: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="SO FAR" title="Three facts to carry forward." color={C.blue} f={f} dur={dur} />
    {[
      ['1', 'A failover has four steps. The phase flips to FailedOver after step two.', C.cyan],
      ['2', 'The progression field says which step is running, and only Completed means finished.', C.amber],
      ['3', 'Three console surfaces read the same record: the row, the popover and the banner.', C.purple],
    ].map(([n, v, col], i) => <div key={n as string} style={{position: 'absolute', left: 110, top: 330 + i * 190, width: 1700, display: 'flex', gap: 24, alignItems: 'flex-start', opacity: prog(f, dur * (0.06 + i * 0.16), dur * (0.06 + i * 0.16) + 24)}}>
      <div style={{flex: 'none', width: 54, height: 54, borderRadius: 27, border: `2px solid ${col}`, color: col as string, fontFamily: mono, fontSize: 26, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      <div style={{fontSize: 29, color: C.text, lineHeight: 1.42}}>{v}</div>
    </div>)}
  </div>
);

const TwoStates: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="TWO UNFINISHED STATES" title="Cleanup pending is not the same as nothing restored." color={C.red} f={f} dur={dur} />
    {[
      ['FailedOver + Cleaning Up', 'The application runs on the target. Only the old site is left to remove.', 'A partial state. Safe to finish, not safe to call done.', C.amber, 110],
      ['FailedOver + WaitForReadiness', 'The disks are promoted and the claims are bound. The guest may not exist.', 'Not restored. It must never look like success.', C.red, 1010],
    ].map(([k, v, tag, col, x], i) => <div key={k as string} style={{position: 'absolute', left: x as number, top: 310, width: 800, padding: '26px 30px', border: `2px solid ${col}`, borderRadius: 18, background: `${col}0e`, opacity: prog(f, dur * (0.05 + i * 0.12), dur * (0.05 + i * 0.12) + 26)}}>
      <div style={{fontFamily: mono, fontSize: 18, color: col as string, lineHeight: 1.4}}>{k}</div>
      <div style={{fontSize: 25, color: C.text, marginTop: 12, lineHeight: 1.4}}>{v}</div>
      <div style={{fontSize: 22, color: col as string, marginTop: 14, lineHeight: 1.4}}>{tag}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 660, width: 1700, fontSize: 27, color: C.text, lineHeight: 1.45, opacity: prog(f, dur * 0.4, dur * 0.4 + 24)}}>
      The page showed the same green row for both. One of them can mean the application is not there at all.
    </div>
    <div style={{position: 'absolute', left: 110, top: 780, width: 1700, padding: '22px 28px', border: `2px solid ${C.red}`, borderRadius: 18, background: `${C.red}0e`, opacity: prog(f, dur * 0.56, dur * 0.56 + 24)}}>
      <div style={{fontSize: 28, color: C.text}}>In a real site loss, that difference decides whether you keep recovering or stop.</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 920, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.7, dur * 0.7 + 24)}}>
      The popover even contradicted itself: "Failover complete" above "3 of 4 steps completed".
    </div>
  </div>
);

const OctCase: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="THE 29 OCTOBER RUN" title="Four records, no guest." color={C.red} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 310, width: 900, padding: '24px 30px', border: `1.5px solid ${C.border}`, borderRadius: 14, background: C.panel, opacity: prog(f, dur * 0.05, dur * 0.05 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 15, color: C.faint, marginBottom: 12}}>all four DRPCs · 2026-10-29</div>
      {[
        ['phase', 'FailedOver'],
        ['progression', 'WaitForReadiness'],
        ['Available', 'False · reason FailingOver'],
        ['PeerReady', 'False · reason NotStarted'],
        ['Protected', 'True'],
      ].map(([k, v], i) => <div key={k} style={{display: 'flex', gap: 20, fontFamily: mono, fontSize: 21, lineHeight: 1.7, opacity: prog(f, dur * (0.12 + i * 0.05), dur * (0.12 + i * 0.05) + 18)}}>
        <span style={{flex: 'none', width: 190, color: C.cyan}}>{k}</span>
        <span style={{color: k === 'Available' || k === 'PeerReady' ? C.red : C.text}}>{v}</span>
      </div>)}
    </div>
    <div style={{position: 'absolute', left: 1080, top: 330, width: 760, fontSize: 26, color: C.text, lineHeight: 1.5, opacity: prog(f, dur * 0.3, dur * 0.3 + 24)}}>
      The target disks were promoted and every claim was bound. The VolumeReplication on the target was not ready.
    </div>
    <div style={{position: 'absolute', left: 1080, top: 560, width: 760, fontSize: 26, color: C.red, lineHeight: 1.5, opacity: prog(f, dur * 0.46, dur * 0.46 + 24)}}>
      So no VirtualMachine was created. The row still showed FailedOver, with the completion icon.
    </div>
    <div style={{position: 'absolute', left: 1080, top: 760, width: 760, fontSize: 24, color: C.dim, lineHeight: 1.5, opacity: prog(f, dur * 0.62, dur * 0.62 + 24)}}>
      The data-plane failure behind that run is tracked separately. This video is only about what the console said.
    </div>
    <div style={{position: 'absolute', left: 110, top: 900, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.74, dur * 0.74 + 24)}}>
      A green check is a promise. In that run it was a promise the system had not kept.
    </div>
  </div>
);

const RecapB: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="WHAT TO REMEMBER" title="Derive completion from completion." color={C.green} f={f} dur={dur} />
    {[
      ['The rule', 'A status screen must read the field that records the end of the work, not the field that records the start of the last step.', C.green],
      ['The check', 'If a phase change raises a completion message, ask what else is still running. Here it was two of four steps.', C.cyan],
      ['The cost', 'An operator who trusts the green check can stop a recovery that never finished.', C.red],
    ].map(([k, v, col], i) => <div key={k as string} style={{position: 'absolute', left: 110, top: 330 + i * 210, width: 1700, padding: '24px 30px', border: `2px solid ${col}`, borderRadius: 18, background: `${col}0e`, opacity: prog(f, dur * (0.06 + i * 0.16), dur * (0.06 + i * 0.16) + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: col as string, letterSpacing: 1.3}}>{k.toUpperCase()}</div>
      <div style={{fontSize: 28, color: C.text, marginTop: 8, lineHeight: 1.4}}>{v}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 1000, width: 1700, fontSize: 25, color: C.dim, lineHeight: 1.45, opacity: prog(f, dur * 0.62, dur * 0.62 + 24)}}>
      The fix is in the console. The defect and its two backports are separate records.
    </div>
  </div>
);

export const GlossaryScene: React.FC<{id: string; f: number; dur: number; card?: {kind: string; name: string; role: string}; def?: Def}> = ({id, f, dur, def}) => {
  if (id === '1.1') return <TwoSites f={f} dur={dur} />;
  if (id === '1.2') return <TheRecord f={f} dur={dur} />;
  if (id === '1.3') return <TwoFields f={f} dur={dur} />;
  if (id === '1.4') return <TheSteps f={f} dur={dur} />;
  if (id === '1.5') return <TheSurfaces f={f} dur={dur} />;
  if (id === '1.6') return <SoFar1 f={f} dur={dur} />;
  if (id === '3.3') return <TwoStates f={f} dur={dur} />;
  if (id === '3.5') return <OctCase f={f} dur={dur} />;
  if (id === '6.3') return <RecapB f={f} dur={dur} />;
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
