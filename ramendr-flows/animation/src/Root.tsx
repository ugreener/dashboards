import React from 'react';
import {Composition} from 'remotion';
import {FPS} from './lib/anim';
import {VirtDr292} from './virtdr-292/Video';
import {buildTimeline} from './virtdr-292/timeline';
import {VirtDr291} from './virtdr-291/Video';
import {buildTimeline as buildTimeline291} from './virtdr-291/timeline';
import {VirtDr291 as Dfbugs12519Discovered} from './dfbugs-12519-discovered/Video';
import {buildTimeline as buildTimelineDFD} from './dfbugs-12519-discovered/timeline';
import {VirtDr292 as Dfbugs12519Managed} from './dfbugs-12519-managed/Video';
import {buildTimeline as buildTimelineDFM} from './dfbugs-12519-managed/timeline';
import {VirtDr342} from './virtdr-342/Video';
import {buildTimeline as buildTimeline342} from './virtdr-342/timeline';
import {CsiLayers} from './csi-layers/Video';
import {buildTimeline as buildTimelineCL} from './csi-layers/timeline';
import {CsiVendors} from './csi-vendors/Video';
import {buildTimeline as buildTimelineCV} from './csi-vendors/timeline';
import {CleanupReprotect} from './cleanup-reprotect/Video';
import {buildTimeline as buildTimelineCR} from './cleanup-reprotect/timeline';
import {ZertoPrimer} from './zerto-primer/Video';
import {buildTimeline as buildTimelineZP} from './zerto-primer/timeline';
import {VsaDeployL2} from './vsa-deploy-l2/Video';
import {buildTimeline as buildTimelineVL2} from './vsa-deploy-l2/timeline';
import {RelocateHome} from './virtdr-343-relocate/Video';
import {buildTimeline as buildTimeline343R} from './virtdr-343-relocate/timeline';
import {VirtDr307} from './virtdr-307/Video';
import {buildTimeline as buildTimeline307} from './virtdr-307/timeline';
import {VsaCascade} from './virtdr-337/Video';
import {buildTimeline as buildTimeline337} from './virtdr-337/timeline';
import {StopProtection} from './stop-protection/Video';
import {buildTimeline as buildTimelineSP} from './stop-protection/timeline';
import {ReprotectWindow} from './virtdr-334/Video';
import {buildTimeline as buildTimeline334} from './virtdr-334/timeline';
import {PeerArrayGate} from './peer-array-gate/Video';
import {buildTimeline as buildTimelinePAG} from './peer-array-gate/timeline';
import {DestHandlePromote} from './vg-promote-dest-handle/Video';
import {buildTimeline as buildTimelineDH} from './vg-promote-dest-handle/timeline';
import {PlaceholderBackupGate} from './placeholder-backup-gate/Video';
import {buildTimeline as buildTimelinePBG} from './placeholder-backup-gate/timeline';
import {EnrollFirstProtection} from './enroll-first-protection/Video';
import {ResyncPrimary} from './resync-primary/Video';
import {buildTimeline as buildTimelineRP} from './resync-primary/timeline';
import {VolGroupDrpc} from './volgroup-drpc/Video';
import {buildTimeline as buildTimelineVG} from './volgroup-drpc/timeline';
import {DellDrQa} from './dell-dr-qa/Video';
import {buildTimeline as buildTimelineQA} from './dell-dr-qa/timeline';
import {VirtDr498} from './virtdr-498/Video';
import {buildTimeline as buildTimeline498} from './virtdr-498/timeline';
import {Dfbugs12906} from './dfbugs-12906/Video';
import {buildTimeline as buildTimeline12906} from './dfbugs-12906/timeline';
import {VirtDr499} from './virtdr-499/Video';
import {buildTimeline as buildTimeline499} from './virtdr-499/timeline';
import {buildTimeline as buildTimelineEF} from './enroll-first-protection/timeline';
import {GroupedReplication} from './grouped-replication/Video';
import {Dfbugs12673} from './dfbugs-12673/Video';
import {buildTimeline as buildTimeline12673} from './dfbugs-12673/timeline';
import {Dfbugs12492} from './dfbugs-12492/Video';
import {Dfbugs12672} from './dfbugs-12672/Video';
import {buildTimeline as buildTimeline12672} from './dfbugs-12672/timeline';
import {buildTimeline as buildTimeline12492} from './dfbugs-12492/timeline';
import {buildTimeline as buildTimelineGR} from './grouped-replication/timeline';

const ALL_PAG = Array.from({length: 7}, (_, i) => i);
const ALL_DH = Array.from({length: 7}, (_, i) => i);
const ALL_PBG = Array.from({length: 8}, (_, i) => i);

const ALL_291 = Array.from({length: 14}, (_, i) => i);
const ALL_DFD = Array.from({length: 15}, (_, i) => i);
const ALL_DFM = Array.from({length: 17}, (_, i) => i);
const ALL_342 = Array.from({length: 10}, (_, i) => i);
const ALL_307 = Array.from({length: 9}, (_, i) => i);
const ALL_337 = Array.from({length: 8}, (_, i) => i);
const ALL_SP = Array.from({length: 8}, (_, i) => i);
const ALL_334 = Array.from({length: 8}, (_, i) => i);
const ALL_EF = Array.from({length: 8}, (_, i) => i);
const ALL_RP = Array.from({length: 7}, (_, i) => i);
const ALL_VG = Array.from({length: 7}, (_, i) => i);
const ALL_QA = Array.from({length: 11}, (_, i) => i);
const ALL_498 = Array.from({length: 9}, (_, i) => i);
const ALL_499 = Array.from({length: 9}, (_, i) => i);
const ALL_12906 = Array.from({length: 8}, (_, i) => i);
const ALL_12673 = Array.from({length: 7}, (_, i) => i);
const ALL_12492 = Array.from({length: 7}, (_, i) => i);
const ALL_12672 = Array.from({length: 7}, (_, i) => i);

const ALL = Array.from({length: 16}, (_, i) => i);
const ALL_CL = Array.from({length: 8}, (_, i) => i);
const ALL_GR = Array.from({length: 9}, (_, i) => i);
const ALL_CV = Array.from({length: 7}, (_, i) => i);
const ALL_ZP = Array.from({length: 13}, (_, i) => i);
const ALL_VL2 = Array.from({length: 8}, (_, i) => i);
const ALL_CR = Array.from({length: 8}, (_, i) => i);
const ALL_343R = Array.from({length: 8}, (_, i) => i);

export const Root: React.FC = () => (
  <>
    <Composition
      id="grouped-replication"
      component={GroupedReplication}
      durationInFrames={Math.max(1, buildTimelineGR(ALL_GR).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_GR}}
    />
    <Composition
      id="dfbugs-12672"
      component={Dfbugs12672}
      durationInFrames={Math.max(1, buildTimeline12672(ALL_12672).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_12672}}
    />
    <Composition
      id="dfbugs-12673"
      component={Dfbugs12673}
      durationInFrames={Math.max(1, buildTimeline12673(ALL_12673).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_12673}}
    />
    <Composition
      id="dfbugs-12492"
      component={Dfbugs12492}
      durationInFrames={Math.max(1, buildTimeline12492(ALL_12492).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_12492}}
    />
    <Composition
      id="dfbugs-12906"
      component={Dfbugs12906}
      durationInFrames={Math.max(1, buildTimeline12906(ALL_12906).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_12906}}
    />
    <Composition
      id="virtdr-499"
      component={VirtDr499}
      durationInFrames={Math.max(1, buildTimeline499(ALL_499).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_499}}
    />
    <Composition
      id="virtdr-498"
      component={VirtDr498}
      durationInFrames={Math.max(1, buildTimeline498(ALL_498).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_498}}
    />
    <Composition
      id="virtdr-334"
      component={ReprotectWindow}
      durationInFrames={Math.max(1, buildTimeline334(ALL_334).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_334}}
    />
    <Composition
      id="stop-protection"
      component={StopProtection}
      durationInFrames={Math.max(1, buildTimelineSP(ALL_SP).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_SP}}
    />
    <Composition
      id="virtdr-337"
      component={VsaCascade}
      durationInFrames={Math.max(1, buildTimeline337(ALL_337).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_337}}
    />
    <Composition
      id="virtdr-307"
      component={VirtDr307}
      durationInFrames={Math.max(1, buildTimeline307(ALL_307).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_307}}
    />
    <Composition
      id="virtdr-343-relocate"
      component={RelocateHome}
      durationInFrames={Math.max(1, buildTimeline343R(ALL_343R).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_343R}}
    />
    <Composition
      id="cleanup-reprotect"
      component={CleanupReprotect}
      durationInFrames={Math.max(1, buildTimelineCR(ALL_CR).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_CR}}
    />
    <Composition
      id="zerto-primer"
      component={ZertoPrimer}
      durationInFrames={Math.max(1, buildTimelineZP(ALL_ZP).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_ZP}}
    />
    <Composition
      id="vsa-deploy-l2"
      component={VsaDeployL2}
      durationInFrames={Math.max(1, buildTimelineVL2(ALL_VL2).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_VL2}}
    />
    <Composition
      id="csi-layers"
      component={CsiLayers}
      durationInFrames={Math.max(1, buildTimelineCL(ALL_CL).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_CL}}
    />
    <Composition
      id="csi-vendors"
      component={CsiVendors}
      durationInFrames={Math.max(1, buildTimelineCV(ALL_CV).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_CV}}
    />
    <Composition
      id="virtdr-342"
      component={VirtDr342}
      durationInFrames={Math.max(1, buildTimeline342(ALL_342).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_342}}
    />
    <Composition
      id="virtdr-292"
      component={VirtDr292}
      durationInFrames={Math.max(1, buildTimeline(ALL).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL}}
    />
    <Composition
      id="virtdr-291"
      component={VirtDr291}
      durationInFrames={Math.max(1, buildTimeline291(ALL_291).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_291}}
    />
    <Composition
      id="dfbugs-12519-discovered"
      component={Dfbugs12519Discovered}
      durationInFrames={Math.max(1, buildTimelineDFD(ALL_DFD).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_DFD}}
    />
    <Composition
      id="dfbugs-12519-managed"
      component={Dfbugs12519Managed}
      durationInFrames={Math.max(1, buildTimelineDFM(ALL_DFM).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_DFM}}
    />
    <Composition
      id="peer-array-gate"
      component={PeerArrayGate}
      durationInFrames={Math.max(1, buildTimelinePAG(ALL_PAG).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_PAG}}
    />
    <Composition
      id="placeholder-backup-gate"
      component={PlaceholderBackupGate}
      durationInFrames={Math.max(1, buildTimelinePBG(ALL_PBG).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_PBG}}
    />
    <Composition
      id="enroll-first-protection"
      component={EnrollFirstProtection}
      durationInFrames={Math.max(1, buildTimelineEF(ALL_EF).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_EF}}
    />
    <Composition
      id="resync-primary"
      component={ResyncPrimary}
      durationInFrames={Math.max(1, buildTimelineRP(ALL_RP).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_RP}}
    />
    <Composition
      id="volgroup-drpc"
      component={VolGroupDrpc}
      durationInFrames={Math.max(1, buildTimelineVG(ALL_VG).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_VG}}
    />
    <Composition
      id="vg-promote-dest-handle"
      component={DestHandlePromote}
      durationInFrames={Math.max(1, buildTimelineDH(ALL_DH).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_DH}}
    />
    <Composition
      id="dell-dr-qa"
      component={DellDrQa}
      durationInFrames={Math.max(1, buildTimelineQA(ALL_QA).total)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{chapters: ALL_QA}}
    />
  </>
);
