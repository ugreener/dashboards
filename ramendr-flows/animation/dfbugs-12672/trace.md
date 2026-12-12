# DFBUGS-12672 source and run trace

Ticket: DFBUGS-12672 VRG restore fails when a matching PV already exists in Released state (PV adoption)
Mode: recorded run, 2026-12-10, managed ApplicationSet application
Video composition: `dfbugs-12672`

## Linked merged PRs

Explanatory evidence, not deployed-build provenance by itself. The run record names the build's
`upstream-vcs-ref` and the PR it contains; section 6 of the trace checks that containment.

| URL                                        | Base | Merged               | Landed SHA                               | Files read                                                                                    | Containment                                             | Revert     |
| ------------------------------------------ | ---- | -------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------- |
| https://github.com/RamenDR/ramen/pull/2938 | main | 2026-11-11T17:21:05Z | d8e7df1b311551513f3fc7d9f8665455124338c6 | `internal/controller/vrg_volrep.go`, `internal/controller/vrg_volrep_internal_test.go` (both) | checked against the run build's source ref in section 6 | none found |

Design issue: https://github.com/RamenDR/ramen/issues/2933 (linked from the ticket).
Backports: DFBUGS-12695 (odf-4.22.z, ON_QA) and DFBUGS-12696 (odf-5.0.1, ON_QA). The tested vehicle is
the 4.22.z build.

## Pinned references

- Before: `RamenDR/ramen@d8e7df1b^`
- After: `RamenDR/ramen@d8e7df1b311551513f3fc7d9f8665455124338c6`
- Run build source: `8e8261f5f515288b67ef7e0e7e837d08cd278c81`
- Run date: 2026-12-10, all times UTC

## Run evidence

| Attachment                                   | Use                                                       |
| -------------------------------------------- | --------------------------------------------------------- |
| DFBUGS-12672-01-before-row-expanded.png      | the prepared state before the first move                  |
| DFBUGS-12672-02-before-dr-status-popover.png | the DR status before the first move                       |
| DFBUGS-12672-03-before-drpolicy-row.png      | the policy row before the first move                      |
| DFBUGS-12672-04-legA-relocate-dialog.png     | leg A Relocate dialog, target spoke-0                     |
| DFBUGS-12672-05-legA-relocating.png          | leg A in progress                                         |
| DFBUGS-12672-06-legA-relocated.png           | leg A completed                                           |
| DFBUGS-12672-07-legB-failover-dialog.png     | leg B Failover dialog, target spoke-1                     |
| DFBUGS-12672-08-legB-failedover.png          | leg B completed                                           |
| DFBUGS-12672-09-legC-relocate-dialog.png     | leg C Relocate dialog, the ticket reproduction            |
| DFBUGS-12672-10-legC-relocated.png           | leg C completed                                           |
| DFBUGS-12672-logs-20261210T1740Z.tar.gz      | run record, DRPC timeline, PV state, live state, manifest |

Archive members: `run-record.md`, `drpc-timeline.txt`, `pv-state.txt`, `live-state.txt`, `manifest.txt`.
All five are read in the trace and coverage tables.

## Trace

Filled from the upstream trace; see the sections below.

### 1. The restore chain

`VolumeReplicationGroupReconciler.Reconcile` -> `processVRG` -> `processAsPrimary` -> `clusterDataRestore` ->
`restorePVsAndPVCsForVolRep` -> `restorePVsAndPVCsFromS3` -> `restorePVsFromObjectStore` ->
`restoreClusterDataObjects` -> `Create` -> `IsAlreadyExists` -> `handleExistingObject` -> `validateExistingPV`
(`internal/controller/volumereplicationgroup_controller.go:468`, `:640`, `:1376`, `:1392`, `:754`;
`internal/controller/vrg_volrep.go:2627`, `:2651`, `:2671`, `:2711`, `:2729`, `:2827`, `:2855-2857`, `:2797`,
`:2965` @AFTER). `handleExistingObject` returns false on a validation error; the restore then fails with
`failed to restore all %T. Total/Restored %d/%d` and `processAsPrimary` raises `ClusterDataError`.

### 2. Before

`validateExistingPV` (`vrg_volrep.go:2902-2957` @BEFORE) order: Get by name; Bound -> validate claim and
`pvMatches`; sync -> `updateExistingPVForSync`; non-bound -> accept only if
`Annotations[RestoreAnnotation] == RestoredByRamen`; otherwise
`found existing PV (%s) not restored by Ramen and not matching with backed up PV`.

### 3. Released and claimRef

A Released PV means the claim was deleted and the volume was not reclaimed. Retain is the common cause, but a
failed Delete also leaves the phase Released (`pv_controller.go` sets Released before reclamation). Issue #2933
had `Delete` and still sat Released because the driver refused DeleteVolume while the volume was a replication
destination. The record's `spec.claimRef` carries namespace, name, kind, UID, apiVersion and resourceVersion.
`IsVolumeBoundToClaim` requires name and namespace to match, and requires the UID to match when it is non-empty
(`pv_helpers.go:156-171`). Clearing the UID turns the reference into the reserved form the binder can match to a
new claim with the same namespace and name (`pv_controller.go:580-587`, `:1136-1139`).

### 4. After

`validateExistingPV` (`vrg_volrep.go:2963-3003` @AFTER) adds, after the bound and sync branches:
`if Spec.Async != nil && existingPV.Status.Phase == corev1.VolumeReleased { adoptReleasedExistingPV }`.
Adoption compares the stale claimRef namespace and name against the backed-up PV's claimRef, only when both are
non-nil. A mismatch returns `released PV %s claim %s/%s does not match backed up claim %s/%s`. On success it
logs `PV exists and is Released - adopting it`, then `updateExistingPVForAdoption`: `clearPVClaimRef` (UID,
ResourceVersion, APIVersion), `addRestoreAnnotation` (`RestoreAnnotation` =
`volumereplicationgroups.ramendr.openshift.io/ramen-restore`, value `True`), then `Update` on the existing object.
No Create and no Delete, so the UID is preserved. Unannotated non-bound PVs in other phases are still rejected.
Sync mode never reaches adoption. An Available PV is explicitly not adopted (unit test).

Adoption does not call `pvMatches`, so it does not compare storage class, capacity, CSI volumeHandle, access
modes or volume mode. A nil claimRef on either side skips the claim comparison.

### 5. Provenance

PR #2938 merged 2026-11-11, merge commit `d8e7df1b`, parent `26dadf2e`. It is contained in `main`.
The run build's `upstream-vcs-ref` is `8e8261f5`, the tip of red-hat-storage/ramen `release-4.22`. Git ancestry
from `d8e7df1b` to `8e8261f5` is `diverged`, so the upstream merge is not an ancestor. The change is present by
content through cherry-pick `41aedd50` (red-hat-storage/ramen PR #970, DFBUGS-12695, merged 2026-11-26), which is
an ancestor of `8e8261f5`. The file at `8e8261f5` has the adoption functions and the exact constants.
PR #965 is the 5.0 backport (DFBUGS-12696). No 5.1 backport was found.

### 6. Unverified

- That the tested image was compiled from `8e8261f5` itself: only the ref and its content were checked.
- Adoption safety when the stale record's class, capacity or handle differ, because the code does not compare them.
- That issue #2933 is closed in the tracker. It is still open, although the fix merged.

## Attachment coverage

| Attachment | Disposition |
| --- | --- |
| 01-before-row-expanded.png | used at beat 4.2 |
| 02-before-dr-status-popover.png | used at beat 4.3 |
| 03-before-drpolicy-row.png | used at beat 4.4 |
| 04-legA-relocate-dialog.png | used at beat 4.5 |
| 05-legA-relocating.png | used at beat 4.6 |
| 06-legA-relocated.png | used at beat 4.7 |
| 07-legB-failover-dialog.png | used at beat 4.8, captioned as the prepared state, not as a dialog (no dialog is visible in the pixels) |
| 08-legB-failedover.png | used at beat 4.9 |
| 09-legC-relocate-dialog.png | used at beat 4.10 |
| 10-legC-relocated.png | used at beat 4.12 |
| logs tar.gz | extracted, all five members read, used for beats 2.4, 3.5, 4.7, 4.9, 4.10, 4.11, 5.1-5.5 |

Total: 11 attachments, all dispositioned.

## Archive coverage

| Member | Disposition |
| --- | --- |
| run-record.md | used for the three-leg timeline, adoption lines, PV table, guest data and gaps |
| drpc-timeline.txt | used for beats 4.5, 4.7, 4.8, 4.9, 4.10, 4.12 |
| pv-state.txt | used for beats 3.5, 4.10, 4.11, 5.1 |
| live-state.txt | used for beats 5.1, 5.2, 6.1 |
| manifest.txt | read to verify archive integrity, not shown |

Total: 5 members, all dispositioned.

## Video metadata

- Composition: `dfbugs-12672`
- Beats: 42, 7 chapters
- Narration: 1423 words
- Mode: recorded run, 2026-12-10
- Length: 11:27
