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

- Before: `RamenDR/ramen@535109f4^` (the parent of the landed commit)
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

Filled from the upstream trace; see the sections below.
