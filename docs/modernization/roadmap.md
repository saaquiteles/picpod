# Implementation roadmap and release gates

**Status** — assessment complete. T00–T09 are proposed implementation tasks. No task below has been implemented. Priorities and source evidence are in the [issue register](issues.md). Estimates are engineering person-days for one developer familiar with React and Java, including tests and documentation. Total **13.5–30 person-days** for the recommended path. Calendar time also depends on owner responses, device availability and infrastructure access. A new persistent counter or private sharing service requires separate estimation.

| Phase | Tasks and dependencies | Deployable checkpoint |
|---|---|---|
| 1 · Discovery and operational baseline | T00. Confirm scope and runtime topology. T01 exposure triage can begin immediately upon approval. | Baseline recorded with owners, known consumers and test inputs. |
| 2 · Stabilization | T01 and T02 can proceed independently. | Local PNG verified end to end. Public-release decision explicitly accounts for upload exposure. |
| 3 · Engineering foundations | T03 builds on the T02 regression. | Lint, browser workflow and Java contracts run from a clean checkout. |
| 4 · Architectural refactoring | T04 and T05 use T03. T06 uses T02/T03 and an agreed counting policy. | Device cancellation, latest-edit export and independent telemetry are covered. |
| 5 · Technology modernization | T07 uses T01 inventory, T03 contracts and approved storage decision. | Supported dependencies and minimum required runtime services. |
| 6 · Security, performance and reliability | T08 integrates T04–T07. Urgent security work stays in T01. | Staging runs behind the chosen ingress, with diagnostics and measured device behavior. |
| 7 · Cleanup and handoff | T09 uses stable source names and contracts. | A second maintainer performs the exercises and records gaps. |
| 8 · Final validation and release | T09 release gate follows T08 and handoff. | Known-good artifacts identified, rollback rehearsal recorded, owner signs off. |

**Completion rule for each task.** Implement in a reviewable change, run its acceptance cases, attach actual results and limitations, update the [change and migration register](../changes.md), the feature registry and affected troubleshooting entries. Record the old/new behavior and commit SHA when available. A failed gate leaves the task open. Owner approval is required for behavioral, public API or retention decisions.

### T00 · Establish the operating baseline

**P1 · 0.5–1 day · product and operations · no prerequisite.** I02, I03, I04, I09. Baseline data prevents retiring someone else's contract. Read-only work has low delivery risk.

1. Identify primary maintainer, actual front/API origins, runtime versions, deployment/release owner, topology and supported cameras/browsers. Compare effective configuration keys without recording values.
2. Ask owners for authorized route usage, file counts/age, DB dependency and backup evidence. Record unknowns, retention obligations, and the last known-good artifact. Never collect photo contents for this inventory.
3. Reproduce the [baseline checks](assessment.md) with synthetic frames. Record Java context result in an isolated environment, count semantics, install time and device model for future performance comparisons.

**Accept and document** a dated inventory and an agreed mirror/count/device policy or a named decision owner and deadline. Release-impacting unknowns remain explicit blockers for the affected migration. **Rollback** needs no runtime action. Amend any incorrect baseline entry with dated evidence.

### T01 · Contain the file and credential boundary

**P1, conditional P0 · 1–3 days · security/API/operations · start with T00 exposure evidence.** I02, I03, I10. High compatibility risk for saved URLs and third-party clients.

1. Inventory both handler routes, ingress rules and existing files. If exposure is unapproved, restrict writes and reads at ingress and service together. Preserve private custody of existing files. Follow the operator's incident procedure if live exposure is confirmed.
2. Establish whether configured credentials are active elsewhere. If reused, replace through the deployment secret facility, verify new access, revoke old access and review history exposure with the owner. Redacting the current file alone cannot retire a live credential.
3. For approved retirement, record consumers, transition period and replacement access method where required. Test disabled mappings and ordinary local downloads. If retaining upload, require authorization on write/read, trusted image decoding and re-encoding with bounds on bytes and pixels, explicit quotas/retention, private storage and generic 4xx/5xx responses before public access. Cost that branch separately.
4. Keep stored data out of source control and logs. Record data owner's instructions for backup, controlled retrieval and eventual disposal.

**Accept and document** route and privacy policy verified in isolated MVC tests and at staging ingress, file count reconciled, credential findings closed or assigned, no private data exposed by rollback. **Rollback** to an approved restricted-access service or private retrieval procedure. Restore application compatibility behind the restriction. Keep revoked credentials revoked.

### T02 · Restore the editable PNG

**P1 · 1–2 days · frontend · T00 synthetic fixtures, independent of T01.** I01, I07. Medium visual regression risk. Preserve both layouts, four frames, existing PNG format and filename pattern.

1. Add a failing browser regression using a fake camera or four distinguishable synthetic frames. Drive the normal controls, wait for the render, download the file and decode its pixels/dimensions. Retain the empty-tray case that currently throws.
2. Reconcile PhotoStripCanvas's prop signature and caller. Measure displayed drawable bounds after layout. Pass valid dimensions to composition, include sticker updates in revision inputs, and postpone export until measurements are valid. Draw the interactive DOM decoration once visually and once in the exported bitmap without baking editor handles into the file.
3. Represent rendering, ready and failure explicitly. Prevent download of a stale image while a new revision is pending. Keep counters independent of edits as an immediate guard if enabling this path would multiply writes before T06.
4. Exercise empty, placed, dragged, resized and removed stickers. Check center and edge coordinates at two viewport scales, strip and grid. Confirm blank or zero-sized preview recovers when displayed.

**Accept and document** decodable PNG with four ordered distinguishable tiles and matching decoration, zero undefined-name reports, successful offline export and no extra count per edit. Include an annotated fixture and a breakpoint at completion. **Rollback** use a verified last-good frontend artifact or an owner-approved restricted editor mode. The assessed HEAD is a known-broken export baseline.

### T03 · Put behavior into the build

**P1 · 2–4 days · frontend/API/CI · T02.** I07, I08. Medium setup risk due to database auto-configuration and device-dependent tests.

1. Introduce a minimal JS unit runner for geometry and timer tests and a browser runner such as Playwright for the T02 flow. Use fixed synthetic frames/date and bounded waits on observable UI state. Keep one real-device smoke outside CI.
2. Add JUnit/MockMvc tests for GET health and stats, POST log including concurrent increments in one process, and agreed upload boundary. Isolate application context startup from shared databases. Before T07 use disposable PostgreSQL if testing the actual persistence-configured startup.
3. Resolve existing lint diagnostics without globally disabling rules. For timestamp-based IDs use a collision-safe event-time ID. Specify a supported Node line and Java 21 build. Verify wrapper on Windows and POSIX (current Unix file can be invoked with sh).
4. Configure existing CI provider or a small repository workflow to run npm ci, lint, unit checks, browser download, production build and wrapper verify. Publish sanitized failure logs and fixture diffs. Record artifact revision and toolchain versions.

**Accept and document** clean-checkout green run and evidence that an intentionally broken local test fixture trips the relevant check. README covers command, expected output and prerequisites. **Rollback** revert CI/runner configuration independently of feature fixes and use recorded local release checks until restored.

### T04 · Make session and device ownership explicit

**P1 · 1.5–3 days · frontend · T03.** I05, I12, I13. Changes device behavior on stop, denial and interruption. Preserve four shots, countdown, inter-shot delay and editable output on success.

1. Move sequence ownership to usePhotoSession. Model idle, capturing, complete, cancelled and failed states. Validate ready video dimensions, ensure a single active sequence and reset state in finally. Record a stable session identity and creation time.
2. Give useCamera responsibility for a pending request, metadata/play failures, ended tracks, stop and unmount. Stop streams delivered after cancellation. Make the stop action visible and define its behavior during a session.
3. Make countdown and inter-shot waits cancellable and settle their promises. Cancel flash timers and release or reuse audio resources. Clear incomplete frames or offer an explicit restart.
4. With fake timers/media test double-click start, late grant, denial/retry, stop after shot two, track ending, unmount and a healthy second session. Check the real device indicator after stop.

**Accept and document** no pending timers/tracks after teardown, partial work cannot enable export or count, a retry succeeds. Explain hooks and recovery in the registry. **Rollback** keep old sequencing callable for the release transition only if tested, or restore the previous verified frontend artifact.

### T05 · Align editor, preview, export and accessibility

**P2 · 2–4 days · frontend/design · T02/T03, coordinate session interface with T04.** I06, I11, I13. Medium visual risk. Owner approves mirror, crop, border, flash and filter semantics.

1. Move catalog values to strip/presets and editor controls to StripEditor. Define a small explicit editor model for layout, border, theme, caption, filter and normalized sticker boxes. Keep all session images in browser memory.
2. Extract draw calculations to renderStrip. Use the same approved filter values and mirror policy for preview and file. Define how normalized boxes behave after resize/layout change. Document double-border behavior and freeze session date across edits.
3. Ignore obsolete render completions, handle failed decode and allow retry. Connect labels, pressed states, focus-visible controls, keyboard sticker movement/size/delete and reduced-motion feedback. Keep finger/keyboard targets usable on supported screens.
4. Test left/right synthetic markers, filter strength, captions at limit/empty, two aspect ratios, rapid edits, dark/classic/retro, keyboard and a screen reader. Compare regions/geometry with tolerances for platform emoji rendering.

**Accept and document** latest edit appears in the next download, keyboard-only user can finish, a decode error offers recovery and a reviewer signs visual differences. **Rollback** retain the previous tested renderer/asset, with versioned fixture expectations for any intentional visual changes.

### T06 · Define telemetry and portable HTTP

**P1 · 1–3 days · product/API/frontend · agreed ADR-003, T02/T03.** I04, I09, I15. Medium compatibility risk. Keep GET /api/sessions/stats, POST /api/sessions/log and existing response fields during migration.

1. Choose a definition and lifespan for the displayed number. Gate logging on first successful composition of a session. Keep downloads independent. Best-effort legacy POST gets one attempt after completion, no auto-retry after an ambiguous timeout.
2. Extract sessionApi, use relative /api and configure a local Vite proxy. Bound waits, validate HTTP status and numeric JSON shape, abort obsolete reads and ignore late responses. Show optional stats unavailability without preventing camera use.
3. If global durable deduplication is required, phase it separately. Introduce an optional session ID with a unique constraint and transactional insert/count, preserve anonymous legacy response semantics, deploy server first, then ID-aware clients. Do not promise deduplication for legacy clients. Decide how a resettable legacy total maps to the new reporting period.
4. Test first composition, redraws, repeated downloads, offline API, retry policy, parallel sessions and old/new clients. Verify wording after restart and in the intended instance topology.

**Accept and document** count contract and observed requests for one complete and one failed session, local and staging API routing, documented limitations. For optional DB adoption, reconcile unique synthetic IDs and totals, rehearse backup/restore, then remove the legacy path only after consumer sign-off. **Rollback** server remains compatible with previous UI. Disable new client behavior independently and preserve any added columns/data.

### T07 · Modernize only the dependencies PicPod uses

**P1 · 2–5 days · API/frontend · T01 inventory, T03; coordinate T06 persistence choice.** I03, I08. Medium to high compatibility risk if a deployment consumes Spring defaults or saved DB state.

1. Remove axios after confirming callers. Repeat full and production npm audits. Upgrade remaining affected packages in small lockfile changes with browser, lint and build checks. Review dependency licenses/notices and package installation policy.
2. Inventory database consumers and deployments. If unused by this app, remove JPA/driver/unused validation declarations and datasource configuration together. Leave external data intact. Boot and run contracts with no DB present. For actual dependency, move credentials to managed settings, disable automatic production DDL and baseline versioned migrations against a disposable copy.
3. Select supported Spring/JDK combinations against the actual hosting contract. Upgrade the Boot BOM through documented migration steps in separate reviewable commits. Compare HTTP JSON, statuses, multipart defaults, static handling and startup. Inventory Maven transitives/advisories. Pin wrapper digest from official distribution metadata.
4. Record old/new runtime requirements and known-good artifacts. Exercise both clean install and rollback on staging. If a schema is needed later, use additive migrations, validate row counts/constraints with owner, rehearse restore, and defer destructive removal until the old release is retired.

**Accept and document** no unexplained high/critical advisories, route contracts pass, supported baseline and license disposition recorded, service starts on documented prerequisites. **Rollback** restore prior pinned dependencies and compatible configuration from the artifact manifest. Keep route restrictions active and data recoverable.

### T08 · Stage, measure and operate the release

**P2 · 1.5–3 days · operations/frontend/API · T04–T07.** I09, I10, I12. Medium deployment risk. No production environment change is authorized in this plan.

1. On an approved staging host, serve immutable fingerprinted assets and refreshable HTML. Route same-origin /api to the chosen backend; limit media routes per T01. Keep config/secrets out of frontend assets. Record build IDs and previous artifacts.
2. Add safe codes for camera, decode, telemetry and retained storage failures. Send actionable UI messages. Keep exception cause/stack in restricted server logs with operation, status, duration and generated/validated request ID. Monitor HTTP failure rate, request latency and startup. Treat stats as optional in booth readiness.
3. Run the 30-render/device sample and ten-session resource exercise in the scorecard. Establish budgets with product. If needed, decode frames once per session or encode on explicit download via Blob, revoking old URLs. Recheck file appearance, edit latency, memory and cleanup after each change.
4. Test denied camera, offline API, stale reply, slow decode and route policy on staging. Check cache behavior across UI/API version skew. Rehearse serving previous UI and API artifacts independently.

**Accept and document** device measurements, safe diagnostic example, owner-approved budgets, release manifest and timed rollback result. **Rollback** restore the last compatible artifacts and ingress settings while preserving containment and any additive data.

### T09 · Clean up, hand off and release

**P2 with P3 cleanup · 1–2 days · maintainer/release owner · T08 and stable module names.** I13, I14. Low source risk, medium public asset risk.

1. Search references and deployed usage before removing duplicate overlay, unused CSS/assets or dependencies. Correct title and stale comments. Rebuild from a clean checkout and inspect visible icons.
2. Update the [system guide](../system-guide.md), [troubleshooting guide](../troubleshooting.md) and old-to-new register. Include decisions, invariant examples and routes from real symbols to tests.
3. A second developer runs all seven [handoff exercises](../changes.md) unaided. Record failures, improve docs or code and repeat missed items. Validate physical camera operation on approved devices.
4. Release owner checks all task gates, accepted residual risks, compatibility and a rollback target. Deploy only under separate release authorization. Smoke-test new session, latest-edit download and API-offline handling. Record actual artifact IDs and results.

**Accept and document** human handoff evidence, CI and staging results, named owner for each residual risk, released revisions when approved. **Rollback** restore the previous verified release and retained assets. Preserve the change history and add an incident or rollback entry.

## Delivery risk register

| Risk and early signal | Likelihood / impact before discovery | Owner, mitigation and fallback |
|---|---|---|
| Unknown photo consumers or existing private data; requests still appear during proposed retirement | Unknown / high | Operations inventories both routes and backup locations. Restrict unauthorized access, provide controlled retrieval, delay deletion until the data owner authorizes it. |
| Counter promises exceed process-local design; operators expect lifetime totals or multiple replicas | Unknown / high | Product decides semantics before rollout. Label approximate total, omit badge with approval, or separately fund a durable idempotent contract. |
| Stale UI assets or older clients meet changed API | Medium / high | Release owner deploys compatible API first and tests previous UI. Keep previous artifacts and an overlap window sized from real cache/client lifetimes. |
| Renderer looks right on one laptop but crops, flips or doubles stickers on another | Medium / high | Design signs fixtures at two scales/aspects and physical-device samples. Hold rollout or restore last verified renderer. |
| Boot upgrade or persistence removal disrupts an external integration | Unknown / high | API/data owners inventory dependencies, keep external DB intact, rehearse startup and rollback. Retain private opt-in compatibility if justified. |
| Mobile stalls while encoding or resources accumulate across sessions | Unknown / medium | Frontend measures real devices before optimization. Gate changes on quality, latency and cleanup evidence. |
| Documentation passes review but a new developer cannot operate the system | Medium / high | Maintainer schedules an independent walkthrough and fixes each blocked exercise before sign-off. |
