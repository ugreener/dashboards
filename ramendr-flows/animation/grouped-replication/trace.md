# grouped-replication — source trace

Conceptual explainer, no recorded run. The video teaches the grouped replication path
from a DRPolicy to a PowerStore array session using the real names in this lab.

## Pinned source

| Repository                              | Commit                                     | Use                                                                                                        |
| --------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| RamenDR/ramen (main)                    | `86728b6efb91f8c3a63a249a8f1874a828cb5db3` | DRPolicy peer-class math, VRG group detection, VGR creation, companion VRC selection, Protected conditions |
| csi-addons/kubernetes-csi-addons (main) | `23b386b2bc0aec93440e169d9ee1efe5660bb33c` | VGR controller, internal group VolumeReplication, VolumeReplication state machine                          |
| dell/csi-powerstore (main)              | `cf21f44f70933e8540b039b02e3e50d49d1c9739` | group parameters, array volume group, protection policy, rule, session                                     |
| mhjacks/agnostic-dr-docs (main)         | `47b554385afccfc15b33936b0252aca181cfe765` | upstream Technology Preview guide                                                                          |

The lab runs private fork driver builds and the RHDR staging operator. Fork-specific
behavior is marked UNVERIFIED where it matters.

## Ordered chain

1. **DRPolicy peer-class math.** `internal/controller/drpolicy_peerclass.go` `getAsyncPeers`
   compares each StorageClass name across the peer clusters. `getVRID` accepts a
   VolumeReplicationClass only when its `ramendr.openshift.io/storageid` label, its
   `schedulingInterval` parameter and its provisioner match the StorageClass, and returns
   its `ramendr.openshift.io/replicationid` label. `getVGRID` does the same for a
   VolumeGroupReplicationClass with `ramendr.openshift.io/groupreplicationid`.
   `grouping = rID != "" && grID != ""`. The peer class is copied to
   `status.async.peerClasses[]` with `storageID`, `replicationID`, `groupreplicationID`,
   `storageClassName` and `grouping`.
2. **VRG decides grouping.** `internal/controller/vrg_volrep.go` adds a PVC to a group
   when it carries `ramendr.openshift.io/consistency-group` and the VGR CRD exists.
   Ramen writes that label from the VGRC `groupreplicationid`, so the label value is the
   group ID and the selector match. The group key is `vgr-<cg>-<vrg>`.
3. **VGR creation.** `internal/controller/vrg_volgrouprep.go` `createVGR` builds the VGR
   with `replicationState`, `volumeGroupReplicationClassName`,
   `volumeReplicationClassName`, `external`, and `source.selector`. Ramen selects the
   companion VRC in `selectReplicationClass` by provisioner, `schedulingInterval`, SC
   `storageid`, and VRC `replicationid` equal to the SC `replicationid` label.
   **Ramen chooses the companion VRC, not csi-addons.**
4. **csi-addons VGR controller.** `volumegroupreplication_controller.go`
   `createOrUpdateVolumeReplicationCR` builds the internal VolumeReplication with
   `volumeReplicationClass: vgr.Spec.VolumeReplicationClassName` and `dataSource.kind:
   VolumeGroupReplication`, name = VGR. It copies the VR status back to the VGR.
5. **Group content first.** Through the VGRC group secret parameters, csi-addons calls the
   driver `CreateVolumeGroup` and creates the VR only after the group handle exists.
6. **Driver array group.** `pkg/controller/csiaddons_replication.go` `CreateVolumeGroup`
   parses volume IDs, routes by `sourceArray`/`targetArray`, and names the array group
   `prefix + vgrcontentUID + remoteClusterName + rpo`. The upstream code reads
   `replication.storage.dell.com/volumeGroupPrefix` (default `vg`). The live array group
   is `vg-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d-VSA-A-Fifteen_Minutes`.
7. **Policy, rule, session.** On VR Primary, csi-addons calls EnableVolumeReplication.
   The driver resolves `remoteSystem` by name, ensures `pp-<vg>` and `rr-<vg>` with the
   RPO, assigns the policy to the group, and waits for the array to expose a session.
8. **State machine.** Spec Primary enables then promotes, with `Completed=True/Promoted`,
   `Degraded=False`, `Resyncing=False`. Spec Secondary demotes then resyncs, with
   `Resyncing=True` while catching up and `Degraded=False` once ready. `Replicating` is
   set on Primary from array info. `Completed` means the last transition was applied.
   `Degraded` and `Resyncing` describe catch-up on the secondary.

## Live lab evidence

- VGR `hammerdb/hammerdb-drpc` uses `powerstore-vgrc-15m`, content
  `vgrcontent-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d`, state `Primary`.
- VGR spec also names `volumeReplicationClassName: powerstore-vrc-group-15m`.
- Internal VR `vr-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d` has
  `dataSource.kind: VolumeGroupReplication`, name `vgr-4251c970ec7af885d6ec79c1d2c40661-hammerdb-drpc`,
  class `powerstore-vrc-group-15m`, state `Primary`.
- VGRC `powerstore-vgrc-15m` labels: `storageid f39e2726cdc836af86b6ec4ef8a67349`,
  `groupreplicationid 4251c970ec7af885d6ec79c1d2c40661`, `resync-on-primary "true"`.
- Companion VRC `powerstore-vrc-group-15m` labels: `storageid f39e2726...`,
  `replicationid a906f2ca7dcc4f6f804b9628ae5c71fd`.
- StorageClass `powerstore-sc-group` labels: `storageid f39e2726...`,
  `replicationid a906f2ca...`, `groupreplicationid 4251c970...`; `arrayID PS3b37452a6e0f`.
- DRPolicy `dr-policy-15m` peer class `powerstore-sc-group` has `grouping: true`,
  `groupreplicationID 4251c970...`, `replicationID a906f2ca...`.
- VRG `openshift-dr-ops/hammerdb-drpc` state `primary`, current `Primary`.
- Array group on VSA-A and VSA-B: `vg-c20d5ca2-e01a-4a9a-aade-789ab83b5f2d-VSA-A-Fifteen_Minutes`.
- No VolumeReplication in the inspected workloads has
  `dataSource.kind: PersistentVolumeClaim`. The only VRs are group VRs.

## What the viewer must understand

- A group exists because a matching VRC and VGRC pair made `grouping: true`.
- The consistency-group label is the join key: one value, one group, one VGR.
- Ramen selects both classes. csi-addons translates the VGR into the internal VR. The
  driver talks to the array.
- `Completed` means the last transition applied. `Degraded` and `Resyncing` describe
  catch-up on the secondary.
- The companion VRC is part of the grouped path, not the per-volume path.

## Divergences and UNVERIFIED

- The upstream draft says only `VolumeGroupReplicationClass` is supported and that
  `VolumeReplicationClass` has a known issue. It does not mention the companion VRC that
  the grouped path requires. The live grouped path uses `powerstore-vrc-group-15m`.
- The live VGRC uses `replication.storage.dell.com/prefix: rh`, while the upstream code
  reads `volumeGroupPrefix` (default `vg`). The live array group is named `vg-...`. This
  is a driver-build difference and is UNVERIFIED for the upstream 1.19.0 build.
- The live companion VRC uses unprefixed `accessibleTopology`; the upstream draft uses
  `ramendr.openshift.io/accessibleTopology` on the VGRC. Ramen consumes the parameter,
  not the driver. UNVERIFIED for the upstream build.
- The lab runs private fork driver builds and the RHDR staging operator. Upstream main
  behavior is the reference; fork differences are UNVERIFIED.

## Linked merged PRs

None linked. This is a conceptual explainer with no ticket or merged-PR evidence.
