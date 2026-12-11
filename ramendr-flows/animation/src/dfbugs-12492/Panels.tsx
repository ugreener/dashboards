import React from 'react';
import {C, mono, sans} from '../theme';
import {Def, GlossaryPanel} from '../components/newcomer';
import {prog} from '../lib/anim';

export const PHASES_B = ['The pieces', 'One field too early', 'Two states', 'The evidence', 'The fix', 'What it means'];

const Chip: React.FC<{t: string; c: string; a?: number}> = ({t, c, a = 1}) => (
  <span style={{display: 'inline-block', opacity: a, padding: '3px 12px', borderRadius: 999, border: `1.5px solid ${c}`, background: `${c}1c`, color: c, fontFamily: mono, fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap'}}>{t}</span>
);

const Head: React.FC<{kicker: string; title: string; color: string; f: number; dur: number}> = ({kicker, title, color, f, dur}) => <>
  <div style={{position: 'absolute', left: 110, top: 172, fontSize: 27, letterSpacing: 2, color, fontWeight: 700, opacity: prog(f, -10, 24)}}>{kicker}</div>
  <div style={{position: 'absolute', left: 110, top: 217, fontSize: 44, fontWeight: 800, color: C.text, opacity: prog(f, -10, 26)}}>{title}</div>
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
    <div style={{position: 'absolute', left: 110, top: 948, width: 1700, fontSize: 26, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.66, dur * 0.66 + 24)}}>
      Four different questions. A screen that answers one of them cannot claim the others.
    </div>
  </div>
);

const TwoFields: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="PHASE AND PROGRESSION" title="The stage flips before the work ends." color={C.cyan} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 300, width: 810, minHeight: 205, padding: '26px 30px', border: `2px solid ${C.cyan}`, borderRadius: 18, background: `${C.cyan}0e`, opacity: prog(f, dur * 0.05, dur * 0.05 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 17, color: C.cyan, letterSpacing: 1.2}}>status.phase</div>
      <div style={{fontSize: 27, color: C.text, marginTop: 10, lineHeight: 1.4}}>FailingOver, then FailedOver, then Relocating, then Relocated.</div>
      <div style={{fontSize: 22, color: C.dim, marginTop: 10}}>Moves when the target has taken over.</div>
    </div>
    <div style={{position: 'absolute', left: 960, top: 300, width: 850, minHeight: 205, padding: '26px 30px', border: `2px solid ${C.amber}`, borderRadius: 18, background: `${C.amber}0e`, opacity: prog(f, dur * 0.12, dur * 0.12 + 24)}}>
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

const OneRecord: React.FC<{f: number; dur: number}> = ({f, dur}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <Head kicker="ONE RECORD, THREE SURFACES" title="The whole defect in one picture." color={C.blue} f={f} dur={dur} />
    <div style={{position: 'absolute', left: 110, top: 330, width: 620, padding: '26px 30px', border: `2px solid ${C.orange}`, borderRadius: 18, background: `${C.orange}0e`, opacity: prog(f, dur * 0.06, dur * 0.06 + 24)}}>
      <div style={{fontFamily: mono, fontSize: 16, color: C.orange}}>DRPlacementControl · openshift-dr-ops</div>
      <div style={{fontFamily: mono, fontSize: 28, color: C.text, marginTop: 8}}>hammerdb-win-drpc</div>
      <div style={{marginTop: 18, fontFamily: mono, fontSize: 18, color: C.dim, lineHeight: 1.7}}>phase: FailedOver<br />progression: WaitForReadiness</div>
    </div>
    {[
      ['Protected applications row', 'FailedOver · green check', C.green],
      ['DR status popover', 'Failover complete · 3 of 4', C.purple],
      ['Success banner', 'now deployed on the target', C.amber],
    ].map(([k, v, col], i) => <div key={k as string} style={{position: 'absolute', left: 1000, top: 320 + i * 190, width: 800, padding: '22px 26px', border: `2px solid ${col}`, borderRadius: 16, background: `${col}0e`, opacity: prog(f, dur * (0.24 + i * 0.12), dur * (0.24 + i * 0.12) + 24)}}>
      <div style={{fontFamily: mono, fontSize: 15, color: col as string, letterSpacing: 1.1}}>{k.toUpperCase()}</div>
      <div style={{fontSize: 26, color: C.text, marginTop: 8}}>{v}</div>
    </div>)}
    <div style={{position: 'absolute', left: 110, top: 640, width: 620, fontSize: 25, color: C.amber, lineHeight: 1.45, opacity: prog(f, dur * 0.5, dur * 0.5 + 24)}}>
      One field, asked three times, answered once.
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs><marker id="tip12492p" markerWidth={12} markerHeight={12} refX={9} refY={4} orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,8 L11,4 z" fill="context-stroke" /></marker></defs>
      {[0, 1, 2].map((i) => <path key={i} d={`M740,${400 + i * 20} C860,${400 + i * 20} 880,${400 + i * 190} 996,${400 + i * 190}`} fill="none" stroke={C.cyan} strokeWidth={4} strokeDasharray="12 10" markerEnd="url(#tip12492p)" opacity={prog(f, dur * (0.3 + i * 0.1), dur * (0.3 + i * 0.1) + 20)} />)}
    </svg>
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
    <div style={{position: 'absolute', left: 110, top: 938, width: 1700, fontSize: 25, color: C.dim, lineHeight: 1.45, opacity: prog(f, dur * 0.62, dur * 0.62 + 24)}}>
      The fix is in the console. The defect and its two backports are separate records.
    </div>
  </div>
);

export const GlossaryScene: React.FC<{id: string; f: number; dur: number; card?: {kind: string; name: string; role: string}; def?: Def}> = ({id, f, dur, card, def}) => {
  if (id === '1.1') return <TwoSites f={f} dur={dur} />;
  if (id === '2.1') return <OneRecord f={f} dur={dur} />;
  if (id === '1.3') return <TheRecord f={f} dur={dur} />;
  if (id === '1.4') return <TwoFields f={f} dur={dur} />;
  if (id === '1.5') return <TheSteps f={f} dur={dur} />;
  if (id === '1.6') return <TheSurfaces f={f} dur={dur} />;
  if (id === '1.7') return <SoFar1 f={f} dur={dur} />;
  if (id === '3.3') return <TwoStates f={f} dur={dur} />;
  if (id === '3.5') return <OctCase f={f} dur={dur} />;
  if (id === '6.3') return <RecapB f={f} dur={dur} />;
  if (!def) return null;
  const p = prog(f, dur * 0.04, dur * 0.7);
  return <div style={{position: 'absolute', inset: 0, fontFamily: sans}}>
    <div style={{position: 'absolute', left: 110, top: 172, fontSize: 27, letterSpacing: 2, color: C.purple, fontWeight: 700}}>NEW TERM</div>
    <div style={{position: 'absolute', left: 110, top: 217, fontSize: 44, fontWeight: 800, color: C.text, fontFamily: mono}}>{card?.kind ?? ''}</div>
    <GlossaryPanel d={def} p={p} x={110} y={370} w={1700} gap={34} />
  </div>;
};


type Panel = {title: string; kicker: string; color: string; lines: string[]; mono?: string[]};
export const PANEL_DATA: Record<string, Panel> = {
  '0.2': {
    kicker: 'WHAT THE CONSOLE SAID · 29 SEPTEMBER', color: C.green, title: 'Three surfaces, one conclusion.',
    mono: ['hammerdb-win-drpc failed over', 'Application "hammerdb-win-drpc" is now deployed on cluster spoke-1'],
    lines: [
      'Row: FailedOver, with the green completion icon.',
      'Popover title: Failover complete.',
      'Banner: the success toast, raised on the phase change.',
    ],
  },
  '0.3': {
    kicker: 'SOURCES AND SCOPE', color: C.blue, title: 'What this video is, and what it is not.',
    lines: [
      'The screenshots are historical captures attached to the defect.',
      'The console code is the merged upstream fix, not the build running in this lab.',
      'The data plane failure behind the October run is a separate ticket and is not traced here.',
    ],
  },
  '2.2': {
    kicker: 'GETDRSTATUS · BEFORE', color: C.cyan, title: 'The status came from the phase.',
    mono: ['phase FailedOver, status FailedOver'],
    lines: [
      'The comment says the choice was deliberate: keep the step train visible.',
      'The progression decided the body, never the status.',
      'So a running operation was labelled with its terminal phase.',
    ],
  },
  '2.3': {
    kicker: 'GETSTATUSICON · BEFORE', color: C.green, title: 'The same status chose the icon.',
    mono: ['FailedOver: GreenCheckCircleIcon', 'FailingOver: InProgressIcon'],
    lines: [
      'The icon is not decoration. On this page it is the fastest signal.',
      'A wrong status therefore painted a promise, not just a word.',
    ],
  },
  '2.4': {
    kicker: 'GETDRSTATUSDETAILS + TRAIN', color: C.purple, title: 'The body already knew.',
    lines: [
      'The title came from the display status: Failover complete.',
      'The body came from the raw progression: three of four, Cleaning Up.',
      'The train needs a recorded action, which this DRPC had.',
    ],
  },
  '2.5': {
    kicker: 'USEDROPERATIONALERT · BEFORE', color: C.amber, title: 'The banner fired on the phase edge.',
    mono: ['prevPhase === FailingOver && currentPhase === FailedOver'],
    lines: [
      'No progression check.',
      'It fired seconds after the disks were promoted, before the restore.',
      'The success text was already on screen while the work continued.',
    ],
  },
  '3.4': {
    kicker: '29 OCTOBER · TARGET SPOKE', color: C.red, title: 'Readiness never finished.',
    mono: ['VolumeReplication: Completed=False (FailedToResync)', 'Degraded=True: volume failed to resync', 'Reprotect ... remote peer replication session is not in FAILED OVER state yet'],
    lines: [
      'The source array was powered off, so the peer session never reached the state the driver needed.',
      'The restore waited on readiness, and no VirtualMachine was created.',
    ],
  },
  '4.4': {
    kicker: 'AVAILABLE CONDITION · 29 OCTOBER', color: C.amber, title: 'The condition agreed with the screen.',
    mono: ['Available: True', 'reason: FailedOver', 'message: Completed', 'lastTransitionTime: 2026-10-19T08:10:16Z'],
    lines: [
      'Fourteen seconds after Initiate, while progression was still Cleaning Up.',
      'A consumer that reads only this condition also believes the job finished.',
      'Recorded in the ticket comment. Not re-observed for this video.',
    ],
  },
  '4.5': {
    kicker: 'ONE FIELD IS NOT A STATUS', color: C.cyan, title: 'The lesson is shared, the fix is separate.',
    lines: [
      'The console fix does not change this condition, and does not read it for completion.',
      'The defect and its backports are console records.',
      'Any consumer of a DRPC needs the field that records the end of the work.',
    ],
  },
  '3.6': {
    kicker: 'THE OPERATOR DECISION', color: C.red, title: 'A green check ends the investigation.',
    lines: [
      'The topology view paints the same display status green.',
      'The one signal that would have kept someone looking is gone.',
      'That is the cost of a false completion, and it is not a cosmetic problem.',
    ],
  },
  '6.2': {
    kicker: 'THE RULE', color: C.green, title: 'Derive completion from completion.',
    lines: [
      'A title and a step list must come from the same state.',
      'If a phase change raises a completion message, ask what else is still running.',
      'Here it was two of four steps, and sometimes a guest that did not exist.',
    ],
  },
  '5.2': {
    kicker: 'ISPROGRESSIONACTIVE', color: C.amber, title: 'Active means not finished.',
    mono: ['!!progression && progression !== Completed'],
    lines: [
      'An empty progression also counts as done.',
      'WaitOnUserToCleanUp is excluded, because no automatic step follows it.',
      'That state keeps its own row, Action needed, with the red icon.',
    ],
  },
  '5.3': {
    kicker: 'THE ICON AFTER THE FIX', color: C.cyan, title: 'The icon follows the status.',
    lines: [
      'WaitForReadiness now shows in progress.',
      'Cleaning Up shows in progress, with cleanup as the current step.',
      'Neither looks finished, because neither is.',
    ],
  },
  '5.4': {
    kicker: 'THE TITLE AFTER THE FIX', color: C.purple, title: 'The title names the new home.',
    mono: ['phase === FailedOver ? primaryCluster : targetCluster'],
    lines: [
      'After the flip, targetCluster is the old site.',
      'primaryCluster is where the application now runs.',
      'The sentence stays true through cleanup.',
    ],
  },
  '5.5': {
    kicker: 'THE BANNER AFTER THE FIX', color: C.green, title: 'The banner waits for the progression.',
    mono: ['progressionDone = !progression || progression === Completed'],
    lines: [
      'It fires once, on the progression edge.',
      'That can be the same watch as the phase change, or a later one.',
      'An empty progression counts as done, so a later watch cannot raise it again.',
    ],
  },
  '5.6': {
    kicker: 'THE RESULTING STATE TABLE', color: C.green, title: 'A table an operator can trust.',
    lines: [],
  },
  '5.7': {
    kicker: 'SCOPE OF THE CHANGE', color: C.blue, title: 'Console logic only.',
    lines: [
      'Eight files, all in the console package: three source, three spec, two styles.',
      'No Ramen code, no DRPC field, and no Available condition semantics changed.',
      'A follow-up merge adjusted the dry-run test hold and one edge of the banner trigger.',
    ],
  },
  '6.4': {
    kicker: 'THE RECORD', color: C.amber, title: 'Fixed upstream, still landing downstream.',
    lines: [
      'DFBUGS-12492 carries the defect and the acceptance criteria.',
      'The fix is merged in the console repository, with two backports.',
      'The console build in the lab predates the merge, so this video does not certify it.',
    ],
  },
};

const TABLE: [string, string, string, string][] = [
  ['FailingOver, any progression', 'FailingOver', 'in progress', 'none'],
  ['FailedOver, WaitForReadiness', 'FailingOver', 'in progress', 'none'],
  ['FailedOver, Cleaning Up', 'FailingOver', 'in progress', 'none'],
  ['FailedOver, Completed, unhealthy', 'Critical', 'red', 'once'],
  ['FailedOver, Completed, healthy', 'Healthy', 'green check', 'once'],
  ['Relocated, Cleaning Up', 'Relocating', 'in progress', 'none'],
  ['WaitOnUserToCleanUp', 'Action needed', 'red', 'none'],
];

export const FULL = new Set(['0.2', '0.3', '2.2', '2.3', '2.4', '2.5', '3.4', '3.6', '4.4', '4.5', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7', '6.2', '6.4']);
export const SIDE = new Set<string>([]);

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
    {d.mono ? d.mono.map((l, i) => <div key={l} style={{fontFamily: mono, fontSize: full ? 19 : 16, color: d.color, lineHeight: 1.5, marginBottom: 12, overflowWrap: 'anywhere', opacity: prog(f, dur * (0.06 + i * 0.02), dur * (0.06 + i * 0.02) + 18)}}>{l}</div>) : null}
    {d.lines.map((l, i) => <div key={l} style={{fontSize: full ? 27 : 23, color: i === d.lines.length - 1 && full ? C.amber : C.text, lineHeight: 1.42, marginTop: full ? 14 : 12, opacity: prog(f, dur * (0.08 + i * 0.08), dur * (0.08 + i * 0.08) + 20)}}>{l}</div>)}
    {id === '5.6' ? <div style={{marginTop: 18}}>
      <div style={{display: 'flex', gap: 16, fontFamily: mono, fontSize: 15, color: C.faint, letterSpacing: 1, paddingBottom: 8, borderBottom: `1px solid ${C.border}`}}>
        <div style={{width: 640}}>DRPC STATE</div><div style={{width: 400}}>ROW</div><div style={{width: 300}}>ICON</div><div style={{flex: 1}}>BANNER</div>
      </div>
      {TABLE.map(([s0, s1, s2, s3], i) => <div key={s0} style={{display: 'flex', gap: 16, fontFamily: mono, fontSize: 17, lineHeight: 1.5, padding: '7px 0', borderBottom: `1px solid ${C.border}55`, opacity: prog(f, dur * (0.08 + i * 0.05), dur * (0.08 + i * 0.05) + 16)}}>
        <div style={{width: 640, color: C.dim}}>{s0}</div><div style={{width: 400, color: C.text}}>{s1}</div><div style={{width: 300, color: s2 === 'green check' ? C.green : s2 === 'red' ? C.red : C.cyan}}>{s2}</div><div style={{flex: 1, color: s3 === 'none' ? C.faint : C.green}}>{s3}</div>
      </div>)}
    </div> : null}
  </div>;
};

export const PANEL_BEATS = SIDE;
