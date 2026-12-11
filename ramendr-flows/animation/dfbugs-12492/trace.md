# DFBUGS-12492 source trace

Ticket: DFBUGS-12492 [UI] DR status reports failover complete while DRPC progression is still active,
including WaitForReadiness with no VM restored (Normal, MODIFIED, management-console, firefish-tp-blocker)
Mode: conceptual explainer with two historical run captures, no recorded run
Video composition: `dfbugs-12492`

## Linked merged PRs

Explanatory evidence, not deployed-build provenance.

| URL                                                      | Base   | Merged               | Landed SHA                               | Files read                                                                                                                                                                                                                                       | Containment                              | Revert     |
| -------------------------------------------------------- | ------ | -------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- | ---------- |
| https://github.com/red-hat-storage/odf-console/pull/3416 | master | 2026-11-25T10:59:09Z | ecf96709b1755792ea133fd84b1812fc714b4cb0 | all source files in the diff: `packages/mco/utils/dr-status.ts`, `packages/mco/components/dr-status-popover/dr-status-popover.tsx`, `packages/mco/components/protected-applications/dr-operation-alert-helper.tsx`, plus the spec and scss files | not tested against the lab console build | none found |
| https://github.com/red-hat-storage/odf-console/pull/3445 | master | 2026-11-30T16:22:40Z | cb1c251f96db7094f7245d1a58bb69b3429478f8 | files read: see section 5                                                                                                                                                                                                                        | not tested                               | none found |

The lab console image recorded in the ticket (`rhdr-ramendr-console-rhel9@sha256:ed3c8475...`) predates
both merges. The video therefore teaches the upstream contract and says the console build under test is
separate from the merged fix.

Excluded: none.

## Pinned references

- Before: `red-hat-storage/odf-console@ecf96709^`
- After: `red-hat-storage/odf-console@ecf96709b1755792ea133fd84b1812fc714b4cb0`
- Model reference (console): `odf-console` `packages/mco/types`, `packages/mco/utils/dr-status.ts`,
  `packages/mco/components/dr-status-popover/`, `packages/mco/components/protected-applications/`

## Evidence

| Attachment                                      | Created    | Use                                                                                   |
| ----------------------------------------------- | ---------- | ------------------------------------------------------------------------------------- |
| bug-failover-popover-white-text-on-light-bg.png | 2026-09-29 | popover with "3 of 4 steps completed" and Cleaning Up beside the row and the banner   |
| bug-failover-blocked-peer-array-down.png        | 2026-11-09 | four Protected applications rows showing FailedOver while nothing was restored        |
| bug-failover-blocked-vr-conditions.txt          | 2026-11-09 | DRPC/VRG/VR conditions of the 29 Oct run; read for the API facet, not shown on screen |

The image attachments are historical captures from different runs. The popover capture also shows the
separate contrast defect that its filename names; the video uses it only for the completion wording and
the step count, and says so on screen.

## Trace

Filled from the upstream trace; see the sections below.
