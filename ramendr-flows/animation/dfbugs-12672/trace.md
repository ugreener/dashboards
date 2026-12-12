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
