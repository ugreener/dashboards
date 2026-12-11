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

### 1. The status model

`Phase` (`packages/mco/types/ramen.ts:159-169`): `Initiating`, `Deploying`, `Deployed`, `FailingOver`,
`Relocating`, `FailedOver`, `Relocated`, `Deleting`, `WaitForUser`.
`Progression` (`packages/mco/types/ramen.ts:142-156`): `Completed`, `Initial`, `Deploying`, `Deployed`,
`FailingOver`, `Relocating`, `FailedOver`, `WaitOnUserToCleanUp`, `Cleaning Up` (with a space, matching Ramen's
constant), `WaitForUserAction`, `TestingFailover`. The train module mirrors finer Ramen strings
(`progression-train-view.tsx:71-98`) and groups them into four visible steps: Preparing, Failover/Syncing,
Restoring, Clean up (`:108-188`).

`DRStatus` (`packages/mco/utils/dr-status.ts:24-54`) aliases the phase values, so the word `FailedOver` on the
row is literally the phase value and doubles as a completion claim.

### 2. getDRStatus

BEFORE `f7ee2657`: inside the `FailedOver`/`Relocated` block, `!hasSyncStarted` returned the completion status
first, then any active progression returned it again with the comment "show phase status to keep progression
view visible" (`dr-status.ts:311-325`).
AFTER `ecf96709`: `operationStillRunning = isProgressionActive(progression) && progression !==
Progression.WaitOnUserToCleanUp` returns `FailingOver`/`Relocating` first; only a completed or empty progression
can reach the completion and health returns (`dr-status.ts:311-331`).
`isProgressionActive` is `!!progression && progression !== Completed` (`dr-status.ts:77-78`), so empty counts as
done. The cleanup hold is returned first of all (`:216-218`), before `Deleting`. The function does not read the
`Available` condition for this decision, and has no peer-down input. Health is evaluated last.

### 3. The three surfaces before the fix

- Row and icon: `list-page.tsx:384-386` renders `DRStatusPopover`; the trigger uses `getStatusLabel` and
  `getStatusIcon` (`dr-status-popover.tsx:1011-1023`, `:123-144`). `FailedOver`, `Relocated` and `Healthy` map to
  `GreenCheckCircleIcon`; `FailingOver`, `Relocating`, `CleaningUp`, `Deleting`, `Protecting` map to
  `InProgressIcon`. The topology view maps the same `DRStatus` to `NodeStatus.success` and
  `DecoratorIcon.CheckCircle` (`sidebar-utils.tsx:27-36`, `decorator-helpers.ts:43-52`), so the wrong status also
  painted the topology green.
- Popover: the title comes only from the display status (`getDRStatusDetails`, `dr-status-popover.tsx:489`,
  `:650-664`, completion titles at `:684-691` and `:722-729`). The body separately checks the raw progression
  through `shouldShowProgressionTrainView` (`:383-401`, `:823-844`), which is why the header and body disagreed.
- Banner: `useDROperationAlert` fires on `prevPhase === FailingOver && currentPhase === FailedOver &&
  !dryRun` (`dr-operation-alert-helper.tsx:81-85`), with no progression check. Text: `{{appName}} failed over`
  and `Application "{{appName}}" is now deployed on cluster {{cluster}}` (`components/protected-applications/utils.tsx:102-122`).

### 4. The fix

- `dr-status.ts`: one reordered block, quoted above. Two returns changed value, not shape.
- `dr-status-popover.tsx:650-677`: `failoverDestination = phase === FailedOver ? primaryCluster : targetCluster`,
  because after the phase flips, `primaryCluster` is the new home and `targetCluster` is the old site
  (`disaster-recovery.tsx:675-693`, `discovered-parser.tsx:34-40`).
- `dr-operation-alert-helper.tsx:82-87`, `:119-142`: `progressionDone`/`prevProgressionDone`, and the failover
  or relocate completion requires the progression edge, once.
- Style only: popover body `max-width: 36rem` when it holds the train, and train labels `nowrap`
  (`dr-status-popover.scss:69-70`, `progression-train-view.scss:3-5`).

Resulting states (row / icon / title / banner):

| DRPC state | Row | Icon | Title | Banner |
| --- | --- | --- | --- | --- |
| FailingOver, any progression | FailingOver | in progress | Failing over application to target | none |
| FailedOver / WaitForReadiness | FailingOver | in progress | Failing over application to primary | none |
| FailedOver / Cleaning Up | FailingOver | in progress | Failing over application to primary | none |
| FailedOver / Completed, sync started, unhealthy | Critical or Warning | red or yellow | not syncing | once |
| FailedOver / Completed, sync started, healthy | Healthy | green check | all synced | once |
| FailedOver / Completed, no sync yet | FailedOver | green check | Failover complete | once |
| Relocated / Cleaning Up | Relocating | in progress | Relocating application to primary | none |
| WaitOnUserToCleanUp | WaitOnUserToCleanUp | red exclamation | Action needed | none |

Banner firing does not depend on health, so an unhealthy completed failover still raises the success toast.

### 5. PR 3445

Not tests-only. It renames the dry-run test hold (`Action needed` -> `User action required`, new title
`Failover test - user action required`, icon `PurpleExclamationCircleIcon`), adds a `wasInTestSession` gate to
`useDROperationAlert` so a test cleanup cannot raise a real banner, and removes `!prevProgressionDone` when the
previous phase was `FailingOver`, closing a missed-banner edge in the 3416 logic. It does not change the real
failover/relocate mapping in `getDRStatus`.

### 6. Scope

Eight files, all `packages/mco` in odf-console: three source, three spec, two scss. `packages/mco/types/ramen.ts`
is byte-identical at both refs. No Ramen code, no DRPC field, no `Available` semantics changed. DFBUGS-12519 is
independent.

### 7. Unverified

- The exact Ramen constants behind the fine-grained progression strings were read in the console mirror
  (`progression-train-view.tsx:71-98`), not in Ramen source.
- Whether Ramen clears `status.lastGroupSyncTime` at failover. The two console paths are verified, the Ramen
  timing is not.
- The console plugin image used on 29 Oct, which the ticket itself records as unknown.

## Attachment coverage

| Attachment | Created | Disposition |
| --- | --- | --- |
| bug-failover-popover-white-text-on-light-bg.png | 2026-09-29 | used at beats 4.1 and 4.2 (popover title, step count, progression, banner); read at full resolution by a reviewer |
| bug-failover-blocked-peer-array-down.png | 2026-11-09 | used at beat 4.3 (four FailedOver rows); read at full resolution by a reviewer |
| bug-failover-blocked-vr-conditions.txt | 2026-11-09 | read for beats 3.4, 3.5 and 4.4; quoted conditions only, not shown on screen |

Total: 3 attachments, all dispositioned, none skipped.

## Archive coverage

None. The ticket has no archives; the text attachment was read directly.

## Video metadata

- Composition: `dfbugs-12492`
- Beats: 38, 7 chapters
- Narration: 1445 words
- Mode: conceptual explainer, no recorded run
