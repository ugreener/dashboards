# vg-promote-dest-handle: provenance and source trace

Record: an unfiled product bug found on 2026-12-01 during a Dell PowerStore
Regional-DR site-down run. It is not DFBUGS-12519. That ticket describes the
2026-10-29 ResyncVolume/Reprotect defect, where promotion succeeded and the
resync to the dead peer blocked the object restore. This run fails earlier:
the target never promotes the volume group because it is handed the source
array's group ID.

Composition name `vg-promote-dest-handle`. No Jira key is used on screen.

## What was recorded

| Item         | Value                                                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Run date     | 2026-12-01                                                                                                                                     |
| Hub          | ocp-edge36, ODR hub operator v4.22.999-rhodf                                                                                                   |
| Source       | spoke-0 on ocp-edge95, array VSA-A (PS3b37452a6e0f)                                                                                            |
| Target       | spoke-1 on ocp-edge97, array VSA-B (PSff392f423bd6)                                                                                            |
| Policy       | dell-drpolicy-430-15m, async Regional-DR, 15-minute interval                                                                                   |
| Applications | hammerdb-drpc / hammerdb, hammerdb-win-drpc / hammerdb-win, dell-vm-placement-drpc / gitops-vms, dell-win-placement-drpc / gitops-vms-win      |
| Workloads    | RHEL 9 + PostgreSQL + HammerDB (discovered and GitOps-managed), Windows Server + SQL Server Express + HammerDB (discovered and GitOps-managed) |
| Disruption   | all six spoke-0 node VMs suspended at 18:24:06Z, then both VSA-A storage nodes powered off 18:24:23Z to 18:24:47Z                              |
| Initiates    | 18:25:51.960Z, 18:27:08.144Z, 18:27:51.440Z, 18:28:31.639Z                                                                                     |
| Result       | all four target VGRs Completed=False(FailedToPromote); no application started                                                                  |

The four DRPCs are `openshift-dr-ops/hammerdb-drpc`,
`openshift-dr-ops/hammerdb-win-drpc`,
`openshift-gitops/dell-vm-placement-drpc`, and
`openshift-gitops/dell-win-placement-drpc`. All four have `spec.action=Failover`,
`spec.failoverCluster=spoke-1`, `status.phase=FailedOver`,
`status.progression=WaitForReadiness`, and `Available=False(FailingOver)`.

## Observed condition chain

Target VolumeGroupReplication, all four, from
`failure-capture/target-dr-objects.yaml`:

```
Completed=False (FailedToPromote)  "failed to enable volume replication"
Degraded=True (Error)              "volume group failed to promote:
                                    rpc error: code = NotFound desc =
                                    volume group <source-id> not found"
Resyncing=False (NotResyncing)
Validated=True (PrerequisiteMet)
state=Unknown
```

The four source IDs in the messages are:

| Application    | source ID on VSA-A                       | destination ID on VSA-B                   |
| -------------- | ---------------------------------------- | ----------------------------------------- |
| hammerdb       | b36b8acf-7eb9-4fbc-b2b3-31191528ba27     | c3d34b97-a98c-41a4-a0f9-dfd5f0a9e7d7      |
| hammerdb-win   | 3d71169c-8b95-4947-b985-6e548514a622     | c984999f-84f1-4fa6-9a69-91b5fe06b2fc      |
| dell-vm        | a9e7ce06-9b48-428a-83a7-1dd272b061b3     | 8a173450-55bf-466e-9a24-78bb4edd769c      |
| dell-win       | 09c6964d-2f93-47bc-944c-908971d0e989     | 04456de5-f8e6-4a55-8b08-b31f66ff81d8      |

`failure-capture/arrays-state.txt` records the same pairs from both arrays.
On VSA-A (10.46.48.20) each session is `role=Source`, with
`local_resource_id` equal to the source ID and `remote_resource_id` equal to
the destination ID. On VSA-B (10.46.48.30) the same sessions are
`role=Destination`, with the two IDs swapped.

`failure-capture/target-driver.log` is the driver on spoke-1. The first
promotion request is at 18:25:53Z:

```
EnableVolumeReplication called with vgid=b36b8acf-7eb9-4fbc-b2b3-31191528ba27,
  sourceArrayID=PSff392f423bd6, targetArrayID=PS3b37452a6e0f, remoteSystem=VSA-A
findVolumeGroupOnArray: searching for VG b36b8acf-... on array PSff392f423bd6
API request failed ... Instance with id b36b8acf-... was not found.
```

At 18:25:54Z the handler returns:

```
EnableVolumeReplication failed: Failed to find volume group
  b36b8acf-7eb9-4fbc-b2b3-31191528ba27 on source or target array
```

The same message repeats for all four source IDs, 92 times between 18:25:54Z
and 19:57:09Z. `PSff392f423bd6` is the target driver's local array VSA-B.
Its `Secret` lists only VSA-B, so the driver cannot query VSA-A even when
VSA-A is running.

## Source trace

### RamenDR/ramen

Tested build: `aa9dfb8fd764eb907c7b1a591e2067ae6d37e72b` (the 4.22.999
operator image records this upstream ref). Upstream `main` is compared by
content; `aa9dfb8` is a downstream 4.22 branch tip, not an ancestor of
`main`.

1. `internal/controller/vrg_volrep.go:reconcileVolRepsAsPrimary` (call at
   line 116) and `reconcileVolRepsAsSecondary` (line 239) dispatch to
   `vrg_volgrouprep.go:reconcileVolGroupRepsAsPrimary` and
   `reconcileVolGroupRepsAsSecondary`.
2. `vrg_volgrouprep.go:processVGRAsPrimary` calls
   `createOrUpdateVGR(..., volrep.Primary)`; the secondary path calls it
   with `volrep.Secondary`. `createVGR` builds only the
   VolumeGroupReplication (selector, class names, `replicationState`).
   Ramen never creates a VGRC; it reads the one csi-addons creates through
   `getVGRCFromVGR`.
3. The primary-only extras in `reconcileVolGroupRepsAsPrimary` are
   `annotateWithDestinationVolumeHandleForVolGroupRep` per PVC,
   `uploadPVandPVCtoS3Stores`, then `uploadVGRandVGRCtoS3Stores`. The
   secondary path uploads nothing.
4. Upload chain: `uploadVGRandVGRCtoS3Stores` ->
   `UploadVGRandVGRCtoS3Stores` -> `UploadVGRandVGRCtoS3` ->
   `s3utils.go:UploadVGRC` / `UploadVGR` -> `uploadTypedObject` ->
   `s3ObjectStore.UploadObject`, which gzip+JSON encodes the whole object.
   `metadata.annotations` and `status` are both included.
5. Restore: `restoreVGRsAndVGRCsForVolRep` ->
   `restoreVGRsAndVGRCsFromS3` -> `restoreVGRCsFromObjectStore` ->
   `restoreClusterDataObjects` -> `cleanupVGRCForRestore`.
6. At `aa9dfb8`, `vrg_volgrouprep.go:cleanupVGRCForRestore` (line 1383)
   does only:
   `vgrc.ResourceVersion = ""`, `vgrc.Spec.VolumeGroupReplicationRef = nil`,
   then `processVGRCSecrets`. It never rewrites
   `spec.volumeGroupReplicationHandle`. The archived status is dropped when
   the object is recreated because the CRD enables the status subresource.
7. At `main` only, `vrg_volgrouprep.go:annotateWithDestinationVolumeGroupHandle`
   (line 1194) reads the VGR's `DestinationInfoAvailable` condition, gets the
   VGRC, and calls `findAndApplyVolumeGroupHandle`. That function reads
   `vgrc.Status.DestinationVolumeGroupID`, writes it into
   `ramendr.openshift.io/destination-volume-group-handle` (constant at line
   31), and deletes the archived marker so the object is re-uploaded.
8. At `main` only, `cleanupVGRCForRestore` (line 1488) reads that
   annotation and sets `vgrc.Spec.VolumeGroupReplicationHandle` to it. It then
   calls `updateVGRCVolumeHandlesForRestore` (replaces
   `spec.source.volumeHandles` with the destination handles from
   `status.persistentVolumeMappingList`) and `updateVGRCClusterIDForRestore`.
9. PV-level rewrite exists at both refs:
   `vrg_volrep.go:destinationVolumeHandleAnnotation` plus
   `vrg_volgrouprep.go:findAndApplyPVMapping`, gated by
   `vrg_volrep.go:destinationInfoAvailableOrSkip`. The gate reads a condition
   on the VGR, not the VGRC status.

### csi-addons/kubernetes-csi-addons

1. `internal/controller/replication.storage/volumegroupreplication_controller.go:Reconcile`
   creates/updates the VGRC and the companion VolumeReplication. It never
   calls `EnableVolumeReplication`.
2. `volumegroupreplicationcontent_controller.go:Reconcile` sets
   `groupID := instance.Spec.VolumeGroupReplicationHandle`. When the owning
   VGR is secondary it skips `CreateVolumeGroup` and
   `ModifyVolumeGroupMembership`, and also skips
   `GetReplicationDestinationInfo`. When it is not secondary it calls
   `ModifyVolumeGroupMembership`, rebuilds
   `status.persistentVolumeMappingList` from the PV handles, and runs
   `GetReplicationDestinationInfo`, which writes
   `status.destinationVolumeGroupID` and the per-disk destination handles.
3. `volumereplication_controller.go:Reconcile` sets
   `groupHandle = vgrc.Spec.VolumeGroupReplicationHandle` (never
   `status.destinationVolumeGroupID`) into `CommonRequestParameters.GroupID`.
   With `replicationState=primary` and `status.state != primary` it calls
   `enableReplication` -> `replication.Replication.Enable` ->
   `EnableVolumeReplication(groupID, ...)`, then `markVolumeAsPrimary`.
4. The tested VGRC controller is byte-identical to `main`. The VGR controller
   differs only in that `main` moved `updateReplicationDestinationCondition`
   after the VGRC create/update, so it reads a populated status. The
   `volumereplication_controller.go` path differs only by two removed
   `Requeue: true` flags. The secondary skip of destination info was
   introduced by commit `41cdbb0c` (2026-11-16).

### dell/csi-powerstore

1. Tag `v2.14.0` has no `EnableVolumeReplication` implementation.
   `pkg/controller/csiaddons_replication.go` first appears in a release tag at
   `v2.18.0`, so the deployed driver is not upstream `v2.14.0`.
2. In `main`, `EnableVolumeReplication` splits volume vs group and calls
   `enableVolumeReplicationForVolumeGroup`, which takes
   `arrays := s.service.Arrays()`, tries `arrays[sourceArrayID]` then
   `arrays[targetArrayID]`, and logs
   `Failed to find volume group %s on source or target array` at line 398.
3. `pkg/array/array.go:Locker.Arrays` returns the map built by
   `UpdateArrays` from the driver config (`GetPowerStoreArrays`). Only arrays
   listed in the Secret's array list can be queried. A peer array not in that
   list is never contacted.
4. `csiaddons_volumegroup_helpers.go:findVolumeGroupOnArray` looks up the
   exact ID, then a name on that same array. There is no lookup that maps a
   remote group ID to a local group ID by replication session.

## Why the promotion fails

1. Before the loss, the source VGRC's `status.destinationVolumeGroupID` held
   the destination-side group ID. The source was primary, so csi-addons had
   populated it. The array sessions on both sides show the same pair.
2. Ramen uploads the whole VGRC, but at `aa9dfb8` it never copies the
   destination ID into an annotation that survives the status subresource.
3. On restore, `cleanupVGRCForRestore` keeps
   `spec.volumeGroupReplicationHandle` at the source ID. The archived status
   is dropped on create, so `status.destinationVolumeGroupID` and
   `status.persistentVolumeMappingList` are empty on the target.
4. csi-addons promotes with `spec.volumeGroupReplicationHandle`, the source
   ID. The PowerStore driver searches its configured arrays (only VSA-B) and
   does not find that ID. It returns NotFound.
5. The VGR records `Completed=False(FailedToPromote)`. The DRPC stays in
   `FailedOver/WaitForReadiness` with `Available=False`. No application
   starts.

## Linked merged PRs

These are explanatory evidence for the fix, not proof that the run's build
contained them. Both are merged in `RamenDR/ramen` and neither is an ancestor
of the tested `aa9dfb8` ref.

| PR    | Merged     | Landed SHA | Files / functions read                                                                                                                                                                          | Containment at aa9dfb8 | Revert |
| ----- | ---------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------ |
| #2693 | 2026-08-06 | 1b3110c3   | `vrg_volgrouprep.go`: annotation constant, `annotateWithDestinationVolumeGroupHandle`, `findAndApplyVolumeGroupHandle`, `cleanupVGRCForRestore` rewrite; `aa63900e` adds the clusterID rewrites | not contained          | none   |
| #2701 | 2026-08-11 | b64f18b6   | `vrg_volgrouprep.go`: `updateVGRCVolumeHandlesForRestore` (`f973b7c6`); switches `getVGRCFromVGR` and the upload path to `APIReader` (`b64f18b6`)                                               | not contained          | none   |

No Jira remote links exist because the bug is not filed. The two PRs were
found by source trace and confirmed with `gh pr view`.

## Attachment and capture coverage

There is no Jira ticket, so the capture set is the run directory
`~/Pictures/Screenshots/dell-dr-failover-2026-12-01-DFBUGS-12519/`. Sixteen
PNG captures were dispositioned.

| Capture                                    | Disposition                                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `01-protected-applications.png`            | Used at 2.1. Cropped to the four healthy rows as `baseline-four-healthy.png`.                                |
| `02-row-hammerdb-drpc.png`                 | Duplicate of 01 with the first row expanded. The expansion is not needed. Skipped as duplicate.              |
| `03-rows-1-2-expanded.png`                 | Intermediate expansion of rows 1 and 2. Same state as 02. Skipped as duplicate.                              |
| `04-rows-3-4-expanded.png`                 | Intermediate expansion of rows 3 and 4. Same state as 02. Skipped as duplicate.                              |
| `05-dr-status-popover.png`                 | Healthy baseline popover. Same state as 02, no additional failure evidence. Skipped as duplicate.            |
| `06-policies.png`                          | Policy page. The policy is not the failing object in this run. Skipped as out of scope.                      |
| `07-vsa-a-replication.png`                 | VSA-A sessions. Group IDs are truncated in the UI. The text dump is used at 2.4 instead. Skipped.            |
| `08-vsa-b-replication.png`                 | VSA-B sessions. Same limitation. Skipped.                                                                    |
| `09-managed-app-details.png`               | Managed application details. Not the promotion path. Skipped as out of scope.                                |
| `10-argo-managed-rhel.png`                 | Argo CD application list. Not the promotion path. Skipped as out of scope.                                   |
| `11-argo-managed-windows.png`              | Argo CD application list. Not the promotion path. Skipped as out of scope.                                   |
| `12-failover-dialog-hammerdb-drpc.png`     | Used at 2.3. Shows the failover dialog, target spoke-1, readiness Ready.                                     |
| `13-failover-dialog-hammerdb-win-drpc.png` | Same dialog for hammerdb-win. Duplicate of 12 for another application. Skipped.                              |
| `14-failover-dialog-dell-vm-workload.png`  | Same dialog for dell-vm. Duplicate of 12. Skipped.                                                           |
| `15-failover-dialog-dell-win-workload.png` | Same dialog for dell-win. Duplicate of 12. Skipped.                                                          |
| `16-stuck-state-list.png`                  | Used at 5.3. Cropped to the four FailingOver rows as `stuck-four-failingover.png`.                           |

The preflight JSON files (`preflight-20261201T18*.json`) supply the run start,
the four application views, the source handles and the session pairs. The
`failure-capture/` text dumps supply the VGR conditions, the driver log, the
array session table and the DRPC fields. The must-gathers
(`/tmp/opencode/mg/mg-hub.tar.gz`, `/tmp/opencode/mg/mg-spoke1.tar.gz`) supply
the CSV versions and the operator image. They do not contain the custom
resources, so the VGRC objects are not in them.

## What the record does not establish

- The fix was not deployed or tested. The video shows what the upstream code
  changes; it does not claim that the full application recovery then succeeds.
- The deployed csi-powerstore build is not upstream `v2.14.0`, and the exact
  deployed source revision is not recorded. The log behavior matches
  `main`; the source trace is explanatory, not build provenance.
- The source VGRC's live status was observed during the run but not saved in
  the text dump. The destination IDs are independently confirmed by the
  array session table.
- The target VGRC object is not in the saved text dump. The target VGR
  conditions and the driver log are the recorded failure evidence.
- Four concurrent failovers are not isolated as a factor. Each failed with
  its own group ID and its own local copy, so concurrency is not required to
  explain the failure.
- The console's DR Status column reads `FailingOver` while the DRPC phase is
  `FailedOver` and the progression is `WaitForReadiness`. The video captions
  the console as the console state, not as the object phase.
