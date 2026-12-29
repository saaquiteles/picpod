# PicPod engineering assessment

**Baseline** — 29 December 2026, `main` at `90b8844ac7e89927ffab23c1e9b6763557d47319`. Source line numbers in this review refer to that commit. Proposed work awaits owner approval.

## Executive summary

A visitor expects to turn on a webcam, take four timed pictures, decorate them and leave with a PNG. React already handles this in one page, and canvas can compose the image locally. The most valuable repair is at the last step. In a production build running in Edge, four pictures reached the strip, then an undeclared sticker variable prevented Download from enabling. The visitor has already spent the time and posed for all four pictures when this fails.

The backend has a different problem. The browser sends session counts only. Spring still accepts uploaded bytes and publishes them from local disk. The earlier removal of the upload button did not retire that API. **Confirm deployment exposure, existing consumers and stored-file ownership before a public release.** No live exposure or data disclosure was established. The database also appears in startup configuration while neither live application workflow reads or writes rows.

**Recommendation** — restore and test the PNG first, settle the upload boundary in parallel, and keep media processing in the browser. Untangle completion counting from canvas redraws. Keep Spring for compatible telemetry while its business value is decided. A rewrite would change the implementation of every capture and edit without settling any of these product decisions. See the [issue register](issues.md), [design decisions](design.md) and [sequenced backlog](roadmap.md).

## Assessment coverage inventory

The initial tracked inventory contained 36 files. The working tree was clean. `git ls-files`, `rg --files --hidden` and directory inspection identified the two applications. `git log` covered the 16 commits reachable from HEAD. Local branch references showed main and origin/main. No remote history was fetched.

| Surface | Inspection performed | Limits |
|---|---|---|
| Browser application | Read all JSX, hooks, both stylesheets, HTML and main entry. Followed every UI action, timer, stream, render callback and fetch. Inspected five static asset paths, sizes and references. | Asset artwork and provenance were not independently audited. One synthetic Edge session, no physical camera or cross-browser/mobile/assistive-tech certification. |
| Browser dependencies | Read manifest, lockfile root and resolved metadata, scripts, ESLint/Vite integration, ignore files. Installed the locked graph in a disposable copy with install scripts disabled. Built and linted. Ran two registry audits. | No source-level audit of third-party packages. Audit classifications date to the run. Bundler reachability requires separate analysis. |
| Java service | Read entry point, all three controllers, resource handler, application settings, POM and sole test. Reviewed wrapper configuration, download and checksum paths and tracked executable mode. | No Java or javac on PATH or configured JAVA_HOME. Backend startup, effective Maven dependency tree and tests unverified. No requests to a deployed service. |
| Storage and integrations | Traced browser memory, disk writer, file serving, PostgreSQL settings and counter reads/writes. Checked tracked source for data models, repository calls and migrations. | No database, schema dump, uploads inventory, backups, deployment variables, private clients, cloud account or production logs inspected. |
| Delivery and history | Reviewed root README, Git ignores, backend line-ending settings, branch/commit history and relevant file changes. Searched tracked inventory for CI, container, IaC, environment, release and monitoring files. | No such delivery or monitoring definitions tracked. External pipelines, infrastructure, agreements and runtime policies remain unknown. |
| Security boundary | Static defensive review of HTTP handlers, origins, data paths, credentials configuration, dependencies and error responses. | No secret values reproduced here. No active testing of file handling, credential validity or live access controls. |

## Reproducible baseline

| Check | Environment and procedure | Actual result |
|---|---|---|
| Frontend install and bundle | Temporary copy of `frontend`, Windows, Node 24.24.0, npm 11.21.3. `npm ci --ignore-scripts --no-audit --no-fund`, then `npm run build`. | 184 packages installed. Build succeeded. JS 249.53 kB / 77.59 kB gzip, CSS 24.82 / 5.22 kB. These are build outputs, not user latency measurements. |
| Static checks | Same copy, `npm run lint`. | Exit 1, 11 errors. Seven undefined-name reports in PhotoStripCanvas, one redundant assignment, one unused stop prop, one ref read in render, one purity diagnostic on the sticker ID. The latter occurred in event-handler code and merits review before changing behavior. |
| Canvas isolation | Evaluated the actual component body through its effect, replacing React hooks, image loads and the canvas with in-memory doubles. Supplied four 1280×720 frames and an empty sticker list. | Strip (448×1082) and grid (584×466) both threw `ReferenceError: placedStickers is not defined`. Zero completion callbacks. Dimensions are for that input only. |
| End-to-end browser spot check | Served the built assets on loopback. Headless Edge used a fresh profile and a fake camera. Automated the two normal buttons. An in-memory fetch stub answered telemetry with zero and recorded operation names. | Four-shot workflow reached the 448×1082 canvas. Browser exception matched the isolation check. Download remained disabled. Only stats was requested. No real photos or backend involved. |
| Supply chain | `npm audit --json` and `npm audit --omit=dev --json` on that installation. | Full tree reported 11 affected package entries (2 critical, 5 high, 4 moderate). Production tree reported two high entries, axios and follow-redirects. Counts include transitive reports. An unused dependency can appear here without shipping in the browser bundle. |
| Server and release | Inspected startup, dependencies and contracts. | Java execution, real network topology, hosting, load, rollback time and restore time remain unmeasured. No coverage percentage or production SLA available. |

## Health scorecard and validation targets

Status describes the evidence at this revision. Targets are proposed acceptance thresholds. Use the same device, input and tool versions for before/after measurements.

| Dimension | Evidence at baseline | Proposed success measure and method |
|---|---|---|
| Architecture and suitability | Browser owns images. Two runtime services and a configured DB for three controllers. Spring Boot 3.2.5 is on a line whose open-source support ended. | Draw the system from the README. Start the chosen telemetry configuration with only documented prerequisites. Record supported versions and responsible owners. |
| Business correctness and reliability | Zero successful exports in two isolated layout checks and one browser strip check. Redraw callback also writes telemetry. | Browser test downloads a decodable, current PNG in both layouts with and without stickers. One completion event per successful session under the agreed counting policy. Capture works with API offline. |
| Code quality and readability | 402-line App combines state, controls, fetches, capture sequencing and downloads. Lint has 11 errors. | Clean lint. A developer can point to a single owner for capture, count and export and explain each input. Review new abstractions against a real caller. |
| Security and privacy | Upload/static handler present, credential literals in tracked properties, dependency audit counts above. Deployed reach unknown. | Operators document exposure and data ownership. Approved route policy tested locally and at staging ingress. No reusable credential defaults. Each high/critical dependency finding fixed or explicitly time-bounded by owner. |
| Performance | Four synchronous frame encodes, first-frame dimension load plus four image loads per render, another synchronous encode on completion path. Only artifact size measured. | On owner-selected low-end device, collect 30 warm renders per layout with four fixed frames and representative stickers. Record median/p95 edit-to-preview and click-to-file, peak heap trend after ten sessions, and bundle bytes. Agree a budget from this baseline before optimizing. |
| Testing and delivery | One Java context test with no behavioral assertions, zero tracked browser tests, zero tracked CI workflows. Frontend builds despite the broken export. | Clean checkout passes lint, build, workflow and API contracts in CI. Staging smoke and previous-artifact rollback rehearsed by a second person. |
| Discoverability and documentation | Original README describes 3 photos and React 18. No prior troubleshooting, architecture or migration register. | Follow current README from a clean machine. Locate capture, export, telemetry and their tests in ≤5 minutes each using the registry. Re-run after each move. |
| Error traceability | Browser emits distinct camera permission message. Decode has no error callback, telemetry logs to console and backend can return exception details. | For one failure in each layer, identify operation, source, user response and recovery in ≤10 minutes. Logs contain no image payload, caption, credential or persistent visitor ID. |
| Ease of change, traceability and AI independence | History records feature changes. No baseline human observation or recorded handoff. | Run the seven exercises in the [handoff guide](../changes.md). Record elapsed time, result, sticking points and follow-up owner. Repeat missed exercises after guide fixes. |

## Strengths worth preserving

- Camera access begins with a user action and requests video only. `useCamera.js:11–29` and `CameraPreview.jsx:25–33` are easy entry points for a new maintainer.
- The photo frames and final file are browser-owned on the current UI path. `App.jsx:60–69,99–117` sends no photo bytes to telemetry. A backend outage can be isolated from the user's download.
- Canvas layout uses the image's aspect ratio. The 1×4 and 2×2 geometry has clear inputs and can be checked with fixtures. `PhotoStripCanvas.jsx:26–51`.
- The counter update is atomic within one JVM. A lockfile, a pinned Maven distribution, a React hooks lint configuration and small commits already provide foundations for repeatable changes.

## Decisions and evidence needed from owners

| Owner | Question | Consequence |
|---|---|---|
| Product and operations | Which hosts are live, who uses upload or existing photo URLs, who owns stored images, and which retention/deletion promises exist? | Determines route containment, compatibility window and handling of existing files. |
| Product | Does a session mean four valid frames, the first successful composition or a download? Is the count approximate, public, durable or contractual? | Affects event timing, retries, API compatibility, label and need for persistence. Proposed default is first successful composition per four-shot session. |
| Design and accessibility | Should mirror apply to saved frames? Should filters affect the entire strip after capture? Which devices, sticker placement rules, motion and keyboard interactions are supported? | Determines reference images, accessible controls and acceptance matrix. Current render applies one filter to all frames. |
| Operations and data owner | Is PostgreSQL used by another client or deployment profile? Are there real credentials in use, a supported Boot subscription, external CI, backups or published releases? | Determines rotation scope, migration, rollback and upgrade line. No deletion or credential rotation is part of this assessment. |
| Maintainer | Who will own releases, incident response, supported browser/device list and a timed independent handoff? What traffic and rendering budgets matter? | Establishes meaningful thresholds, staffing and review cadence. |

Spring documents the end of community support for the configured release family. Confirm a supported destination and any commercial entitlement at implementation time. [Spring Boot 3.2 support announcement](https://spring.io/blog/2024/11/21/spring-boot-3-2-12-available-now/)
