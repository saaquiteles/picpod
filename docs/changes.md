# Change history, migration map and maintainer handoff

## WEB-001 · Frontend-only architecture · accepted and implemented

The owner chose a static booth because capture, editing and PNG export already run in the browser. This supersedes the server work in ADR-002 through ADR-005 and the server portions of T01, T03, T06–T08. Reconsider hosted services if shared galleries or durable cross-device counts become requirements.

- App.jsx no longer fetches stats or posts completions. The global badge and related styles were removed. PhotoStripCanvas reports frame readiness independently of redraws. Download and mobile scrolling still work locally.
- Removed Axios and its unused dependency tree. Retired the backend directory including Spring controllers, public upload mapping, Maven wrapper, database settings and context test. The old health, stats, log, upload and file routes have no static equivalents. Check the served home page and a synthetic download for release health.
- Lint and production build passed. In headless Edge with synthetic video, the loaded site completed capture offline, applied a caption and sticker, and downloaded strip and grid PNGs. The check observed zero API or external requests. Physical camera testing remains open.
- To roll back, restore the previous frontend and matching manifests together. Recover the backend from the prior source snapshot if needed and apply the API-001 parent and starter changes to the 90b8844 baseline. Review upload access before deploying any restored service. External hosting, stored files and databases have separate lifecycles.

## UI-001 · Booth redesign and working export · implemented in the working tree

Related to T02, T04, T05 and T06. This frontend change addresses portions of those proposals. The full automated test, device and deployment gates remain open.

1. Start at frontend/src/App.jsx. The old handleStartSession became start. CameraPreview presents device state, permission recovery, countdown, progress and stop. useCamera owns playback, mirror-aware capture and track cleanup. useCountdown now exposes cancel and wait. Four valid frames reveal the editor. Starting over discards the current images.
2. Read frontend/src/presets.js for filters, themes and sticker trays formerly split between App and the canvas. Add a filter as a name and CSS filter pair and verify both live video and rendered output. The illustrated booth and responsive layout use index.css and App.css, local Nunito and DM Sans variable fonts, lucide-react controls and a bundled [Unsplash filter sample](https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=240&q=85). The HTML title now identifies PicPod.
3. PhotoStripCanvas decodes each frame once per mounted session. drawStrip uses the selected layout, filter and frame, plus the session date. InteractiveSticker converts controlled preview pixels into fractions of the drawable canvas. App.download copies the current bitmap and draws those stickers once at export resolution. The old handleCanvasGenerated combined network writes and data URL storage. App.finish now marks readiness and attempts the existing POST once per session. Server API, storage and counter lifetime are unchanged.
4. Run npm ci, npm run lint and npm run build in frontend. Lint and build passed. A temporary headless Edge check with synthetic camera and mocked stats captured four frames, added a sticker and caption, saved both PNG layouts (448×1082 and 584×466), observed one POST, restarted and cancelled capture. Layout checks at 1280, 390 and 320 CSS pixels found no page-width overflow. No permanent automated browser suite was added. Physical camera, screen reader, visual pixel parity, real API and other browsers remain unverified.
5. Roll back UI-001 by restoring the previous frontend artifact or reverting these frontend files, including package manifests, with the corresponding asset and presets. Reinstall from the matching lockfile. Baseline 90b8844 has a known export failure, so use a verified artifact for a live rollback.

## Historical milestones

These are observed changes in Git. They document what moved or changed. The original author's motivations beyond the commit and diff are unknown.

| Commit | Previously | At or after this change | Where to look now |
|---|---|---|---|
| 2b8c624 → bc1d3e1 → 889e97a → b2251d6 | Health API, then a camera preview | Added timed capture and canvas composition incrementally | BackendApplication, HealthController, useCamera, useCountdown, App and PhotoStripCanvas |
| 4d52b5d / 3702d31 → 6d6fc07 / e33d769 | Upload integrated with UI | Frontend upload logic/button removed, backend upload controller remained | App.handleDownloadStrip for local output, PhotoController.uploadPhotoStrip and WebConfig for independent server access |
| 00d6414 → 0837cfe | Earlier three-shot flow and fixed aspect assumptions | Four images per session and canvas sizing from native aspect | App.handleStartSession, PhotoStripCanvas sampleImg.onload |
| 54e1705 / 0ac9f40 | Local image generation without current counter/filter integration | Session counter endpoint, badge and rendering/filter options | SessionController, App.handleCanvasGenerated and PhotoStripCanvas |
| 90b8844 | Pre-interactive editor | Added react-rnd, sticker overlay and attempted final sticker drawing | App.addSticker, InteractiveSticker, PhotoStripCanvas final draw pass |

Use `git show --stat <commit>` to see the scope and `git log --follow -- <path>` for one file's history. A commit title alone can be misleading. For example, 6d6fc07 changed PhotoController but kept the mapped method.

## Completed record

**DOC-001 · assessment and planning · baseline 90b8844 · working tree, no new commit.** The previous root README described three photos and an older frontend stack. The revised README points to current startup instructions, known export failure, evidence, design choices and operational guides. Added documentation consists of this register, system and troubleshooting guides, and the assessment, issues, design and roadmap in docs/modernization. No application symbol, route, data, dependency, configuration or test was changed.

**Validation and rollback.** The review used a temporary frontend copy, a synthetic camera and stubbed telemetry. Exact outcomes and limitations are in the [baseline table](modernization/assessment.md). Documentation can be reverted independently by restoring the preceding README from the baseline and reverting the documentation additions. Preserve later contributions if any intervening documentation changes land. No runtime rollback or data migration applies to DOC-001.

## Proposed old-to-new map

These destinations are proposals. A maintainer working at the baseline should open the **current** column. When a task lands, record its actual paths, symbols and SHA here.

| Task | Current location and ownership | Proposed destination and responsibility |
|---|---|---|
| T02/T05 | frontend/src/components/PhotoStripCanvas.jsx, nested image callbacks | PhotoStripCanvas lifecycle plus frontend/src/strip/renderStrip.js for drawing from explicit frame/options input |
| T04 | frontend/src/App.jsx handleStartSession; useCountdown, useCamera | frontend/src/hooks/usePhotoSession.js for one sequence, useCountdown for cancellable wait, useCamera for stream lifetime |
| T05 | frontend/src/App.jsx controls, filters, stickerPresets; renderer filterStyles | frontend/src/components/StripEditor.jsx and frontend/src/strip/presets.js, one source for filter semantics |
| T06 | frontend/src/App.jsx mount effect and handleCanvasGenerated fetch calls | frontend/src/api/sessionApi.js for HTTP; explicit first-composition notification from the session/UI owner |
| T01/T07 | backend controller/PhotoController, config/WebConfig; pom.xml and application.properties | Conditional retirement of media routes and unused persistence. Record approved replacement/retrieval path for any existing client or data. |
| T09 | frontend/src/components/Countdown.jsx, App.css and unused template art | Remove after consumer check. Live countdown remains discoverable at CameraPreview/useCountdown. |

## Record each approved implementation

Use one entry per independently reversible change. Link the issue, task, ADR and human report. Example fields below are a template, not a completed change.

| Field | What the implementer records |
|---|---|
| Identity and scope | Change ID, task/issue IDs, author/reviewer, date, PR, commit and released artifacts when available |
| Previous → new | User problem, former behavior and symbols, new behavior, every added/moved/renamed/removed file or interface; update the migration map |
| How to understand it | Files to read in order, data/control flow, non-obvious rules and preserved invariants, new dependency/configuration requirements |
| How to maintain it | Example extension, first breakpoint for a representative failure, meaningful error/log, tests and commands including a failure case |
| Compatibility and operations | Old/new client and data behavior, actual validation results and environment, residual risk, rollout/rollback steps and exercised fallback |
| Handoff | Reviewer who performed the relevant exercise, what they could explain or change independently, unresolved questions and assigned owner |

Update the feature registry, diagnostics and ADR status in the same change. Keep historical rationale intact when superseding a decision. Link the successor. One short implementation report may cover a phase when each change ID, validation and rollback remains individually identifiable.

## Independent maintenance exercises

A developer unfamiliar with PicPod gets a clean checkout, the repository docs and a disposable local environment. Run the first baseline without AI or author coaching. Proposed times are learning targets, not measured results. Record start/end, success, evidence, blocker and next owner. Repeat after meaningful moves. Check a person's explanation together with their observable result.

| Exercise | Evidence to collect | Proposed target |
|---|---|---|
| Locate a feature and test | Starting from README, find sticker placement and export. At baseline identify the missing regression. After T02 locate its real test. | ≤5 min |
| Trace a workflow | Explain one shot through state, canvas, file and optional HTTP event. Name the data that crosses the network. | ≤10 min, all four boundaries identified |
| Diagnose a failure | Given disabled Download, find the first exception, responsible input and missed callback. After repair use a synthetic decode failure. | ≤10 min, confirm root cause with breakpoint or test |
| Explain a decision | Explain why local canvas and conditional upload retirement were proposed, their cost, and what would reverse the decision. | ≤5 min using ADR-001/002 |
| Find moved functionality | Use the map to locate historical upload versus local download. After refactor locate old handleStartSession's new owner and commit. | ≤5 min and correct old/new symbol |
| Place a feature | Explain where a new filter value, preview representation and parity test belong and why the API is uninvolved. | ≤5 min with a consistent implementation plan |
| Modify safely | In a disposable branch add a preset, run tests/build, download a synthetic image, explain the result and restore the previous release candidate locally. | ≤45 min after setup; show output, test and rollback evidence |

## API-001 · Spring Boot migration · T07 dependency upgrade

The approved upgrade moves backend/pom.xml from the retired 3.2.5 parent to 4.2.1 and replaces spring-boot-starter-web with spring-boot-starter-webmvc. Java 21 launches BackendApplication, which registers the existing controllers. For startup failures check the Maven dependency tree and datasource configuration first. For a missing count, trace SessionController.logSession and getSessionStats to the process-local AtomicInteger.

Maven clean verify passed the one context test against temporary PostgreSQL 19 with schema validation enabled. The packaged JAR returned UP from GET /api/health. GET /api/sessions/stats reported zero, POST /api/sessions/log returned one and a subsequent GET confirmed one. Upload handling and deployed environments were outside this smoke check. Mockito issued a dynamic agent warning during testing.

Rollback by restoring the prior parent and web starter together, rebuilding on Java 21 and repeating those checks against an isolated database. The old line has reached end of support. This change requires no schema migration.

**Progress** — DOC-001, UI-001, API-001 and WEB-001 delivered. Staging release, real-device testing, consumer confirmation and independent human exercises remain open.
