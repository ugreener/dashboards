# DFBUGS-12673 source trace

Ticket: DFBUGS-12673 Restore PV node affinity for relocated volumes (Major, ASSIGNED, odf-dr/ramen)
Mode: conceptual explainer, no recorded run
Video composition: `dfbugs-12673`

## Linked merged PRs

Explanatory evidence, not deployed-build provenance. The ticket's only remote link is the design
issue `RamenDR/ramen#2929` ("Handling PV Node Affinity", closed as completed on 2026-11-11). The
landed fix was found through that issue's cross-reference timeline, not through a direct ticket link.
It is listed here because it is merged and its files are the subject of the video.

| URL                                               | Base                     | Merged               | Landed SHA                               | Files read                                                                                                                                                 | Containment                               | Revert     |
| ------------------------------------------------- | ------------------------ | -------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ---------- |
| https://github.com/RamenDR/ramen/pull/2936        | main                     | 2026-11-11T16:01:33Z | 535109f42b2fb6f08f7f02626d68f913266c8aeb | `internal/controller/vrg_volrep.go`, `internal/controller/drcluster_controller.go`, `internal/controller/vrg_volrep_nodeaffinity_internal_test.go` (all 3) | not tested against a lab build, see below | none found |
| https://github.com/red-hat-storage/ramen/pull/971 | release-4.22 / odf-5.0.1 | 2026-11-25T16:12:21Z | see trace section 6                      | backport, same code                                                                                                                                        | not tested                                | none found |
| https://github.com/red-hat-storage/ramen/pull/972 | odf-4.22.z               | 2026-11-26T18:58:58Z | see trace section 6                      | backport, same code                                                                                                                                        | not tested                                | none found |

Containment against the lab build: the lab runs the RHDR 4.22.13-rhodf ODR images. The fix's backports
are ON_QA (DFBUGS-12693, DFBUGS-12694), and the video does not claim the lab build contains the fix.
The video teaches the upstream contract and labels the deployed-build question as open.

Excluded: none. The ticket has one remote link, a design issue, not a PR or MR.

## Pinned references

- Before: `RamenDR/ramen@57bd821bd1d1a4a58a442c41783c2ce5d2a6270e` (the parent of the landed commit)
- After: `RamenDR/ramen@535109f42b2fb6f08f7f02626d68f913266c8aeb`
- Kubernetes scheduler reason string: `kubernetes/kubernetes@b63bb470f728d1215ebf2aa9c11c91ca3cdcd210`,
  `pkg/scheduler/framework/plugins/volumebinding/binder.go:66`
  (`ErrReasonNodeConflict = "node(s) didn't match PersistentVolume's node affinity"`)

## Lab values used on screen

Read live, read-only, from the two spokes on the day the video was made. These are current-state
observations, not recorded run evidence.

- spoke-0 (`ocp-edge95`) worker label: `csi-powerstore.dellemc.com/10.46.48.20-nvmetcp=true`
- spoke-1 (`ocp-edge97`) worker label: `csi-powerstore.dellemc.com/10.46.48.30-nvmetcp=true`
- A spoke-0 PV's `spec.nodeAffinity.required` names the spoke-0 key; a spoke-1 PV names the spoke-1 key
- spoke-0 `VolumeReplicationClass` `powerstore-vrc-group-15m` parameter
  `ramendr.openshift.io/accessibleTopology` =
  `[{"csi-powerstore.dellemc.com/10.46.48.20-nvmetcp": "true"}]`
- spoke-1 `VolumeReplicationClass` `powerstore-vrc-group-15m` carries the spoke-1 key in the same shape
- Managed RHEL workload on spoke-0: `gitops-vms/hammerdb-rhel9`,
  `hammerdb-rhel9-rootdisk-mgd-grp` -> PV `csivol-d734be860c`,
  `hammerdb-rhel9-datadisk-mgd-grp` -> PV `csivol-628ecf5101`

## Trace

### 1. The restore path

Entry: `VolumeReplicationGroupReconciler.Reconcile` -> `processVRG` -> `processAsPrimary`
(`internal/controller/volumereplicationgroup_controller.go:468`, `:640`, `:1376` @BEFORE). The target VRG is
created as Primary by the DRPC (`internal/controller/drplacementcontrol.go:2114-2136`). The restore chain is
`processAsPrimary` -> `clusterDataRestore` -> `restorePVsAndPVCsForVolRep` -> `restorePVsAndPVCsFromS3` ->
`restorePVsFromObjectStore` -> `restoreClusterDataObjects` (`vrg_volrep.go:2609`, `:2633`, `:2693-2712`,
`:2809-2861` @BEFORE).

There is no PV builder. The object is downloaded whole from the metadata store (`downloadPVs`,
`s3utils.go:521-527` @BEFORE) and mutated by `cleanupPVForRestore` (`vrg_volrep.go:3082` @BEFORE). That
function clears metadata, resets the claimRef UID/resourceVersion/apiVersion, swaps the CSI volume handle when
the destination-handle annotation is present, resolves the StorageClass, and sets the cluster ID. It never
touches `Spec.NodeAffinity`. The field arrives by inheritance, because upload json-encodes the live PV
(`s3utils.go:469-470`) and download decodes it back. That is why no single line looks wrong.

### 2. The value and the failure

The CSI external-provisioner sets the PV field from the `CreateVolume` response
(`external-provisioner/pkg/controller/controller.go:1021-1023`, `topology.go:54-83`). PowerStore publishes one
segment per reachable array keyed `csi-powerstore.dellemc.com/<array-ip>-nvmetcp`
(`dell/csi-powerstore/pkg/node/node.go:2475`, `pkg/identifiers/identifiers.go:52`). Kubernetes checks a bound
PV's affinity against each node (`kubernetes/kubernetes/pkg/scheduler/framework/plugins/volumebinding/binder.go:648`)
and reports `node(s) didn't match PersistentVolume's node affinity` (`binder.go:66`). The PV is created
successfully, so the failure only appears when the guest starts.

Immutability: `validation.go:2335-2339` rejects a change once `oldPv.Spec.NodeAffinity != nil` unless the
`MutablePVNodeAffinity` feature gate is on. The gate is alpha since v1.35 and disabled by default
(`kube_features.go:1892-1894`; API reference field text). That is why the value must be correct before create.

### 3. The fix @AFTER

New symbols: `VRCParameterAccessibleTopology = "ramendr.openshift.io/accessibleTopology"`
(`drcluster_controller.go:86-88`; only used by `vrg_volrep.go`, no DRCluster behaviour), plus
`updatePVNodeAffinityForRestore` (`vrg_volrep.go:3098-3134`), `accessibleTopologyForStorageClass`
(`:3136-3161`), `accessibleTopologyToNodeAffinity` (`:3163-3203`), and the refactor that lets the class be
selected from a StorageClass (`:1662-1774`).

Order: skip unless `Spec.Async != nil` (`:3101-3103`); resolve the StorageClass from
`pv.Spec.StorageClassName`; read the parameter; assign only if non-empty (`:3117-3119`, `:3127-3131`). The
call is the last step of `cleanupPVForRestore`, before `Create` (`:3235-3240`, `:2846-2855`).

Parsing: `[]map[string]string`, `null` is an error, malformed is an error, empty array or all-empty segments
return nil (`:3164-3176`). Each segment becomes one `NodeSelectorTerm`; each key becomes one `In` expression
(`:3180-3189`). Terms are ORed, expressions inside a term are ANDed.

Class selection: VRC first, then VGRC (`:3141-3156`). Matching is by provisioner, `schedulingInterval`, and,
when `spec.async.peerClasses` is non-empty, the `storageid` plus `replicationid` or `groupreplicationid`
labels (`:1719-1737`). `filterDefaultVRC` keeps only classes annotated
`replication.storage.openshift.io/is-default-class: "true"` (`:1778-1807`). A VRC that matches but lacks the
parameter returns empty and the VGRC is never consulted (`:3151-3156`). VGRC candidates are listed only when
the VolumeGroupReplicationContent CRD exists (`volumereplicationgroup_controller.go:934`).

Exact messages:

| Case | Text |
| --- | --- |
| No matching VRC or VGRC | `Could not find matching VRC or VGRC for PV, skipping node affinity from topology` (`:3111-3112`), restore continues |
| Matched class, parameter empty | no log, no error, restore continues with the source affinity (`:3117-3119`) |
| Malformed value | `failed to create node affinity from accessible topology in %s %s for PV %s` (`:3123-3124`), restore fails, VRG reports `ClusterDataError` |
| Several matches, no default | `Multiple %s found, with no default annotation (%s)` (`:1796-1797`), restore fails |
| Applied | `Set PV node affinity from accessible topology` (`:3129-3130`) |

### 4. Edge behaviour

- Per-volume VRC: covered, and it is the first lookup.
- Grouped VGRC: covered through the same PV path, but only when no VRC matched and the content CRD is present.
- Existing target PV: the mutated copy is discarded on AlreadyExists (`:2814-2822`, `:2944-2952`). No PV
  update for async. The fix applies to new restores only.
- Sync/metro DR: skipped by the `Spec.Async == nil` guard.
- VolSync: separate path (`vrg_volsync.go:52`), untouched.
- Opt-in: a class without the parameter produces no change and no log, so an operator who never sets it sees
  no improvement.

### 5. Backports

`red-hat-storage/ramen#971` -> `release-5.0`, merged 2026-11-25, commit `f8bcadd7`; DFBUGS-12693 fix version
`odf-5.0.3` while its title says 5.0.1, an unrecorded discrepancy.
`red-hat-storage/ramen#972` -> `release-4.22`, merged 2026-11-26, commit `ec36d70c`; DFBUGS-12694 fix version
`odf-4.22.13`. Both carry `(cherry picked from 535109f4)`. The added functions are byte-identical. The 4.22
backport also adds the StorageClass lookup inside `cleanupPVForRestore`, so a restored PV with an empty
`storageClassName` would now fail the restore there.

### 6. Unverified

- The author's reason for placing the constant in `drcluster_controller.go`; the PR body and review do not say.
- Which 5.0 build actually ships the fix, given the title and fix-version mismatch.
- No e2e or CI coverage exists for this behaviour; only unit tests, and no PowerStore reference in the tree.

## Video metadata

- Composition: `dfbugs-12673`
- Beats: 42, 7 chapters
- Narration: 1645 words
- Mode: conceptual explainer, no recorded run
