# Architecture alternatives and proposed decisions

**Status** — proposals awaiting approval. The [system guide](../system-guide.md) describes deployed-code assumptions and current symbols. Git history and completed documentation changes are in the [change register](../changes.md).

## What the alternatives buy

| Approach | Benefit and business impact | Effort and operating cost | Migration risk and long-term consequence |
|---|---|---|---|
| Patch current components | Restore PNG quickly, contain unused routes and keep familiar files. | Smallest immediate change, same runtime footprint. | Low initial disruption. Render completion, display and counting remain easy to accidentally couple. Useful first checkpoint. |
| Refactor in the existing stack **(recommended after stabilization)** | One owner for camera, session, image composition and HTTP. Tests track what a visitor receives. Preserves editing, downloads and documented API shapes. | Moderate, staged investment. Same frontend toolchain and a small JVM when telemetry is wanted. | Allows side-by-side image fixtures and independent UI/API releases. New maintainer can follow three direct calls from capture to output. |
| Selectively simplify services | Removing unused persistence and retiring uploads can eliminate DB setup, file retention burden and disk affinity. A static-only edition is feasible if counters and other API clients are retired. | Small to moderate for removal. Retaining private photo sharing would require separate storage, authorization, support and retention costs. | Medium to high if external clients, saved links or data are missed. Inventory, compatibility window and owner approval first. |
| Full rewrite or platform switch | Could serve a separately funded native/offline kiosk or cloud gallery. Neither is an established requirement. | Highest effort. Two implementations to validate, device testing and training to repeat. No evidence for a financial return. | Highest feature-parity and cutover risk. Reconsider only for an approved capability the existing browser platform cannot deliver. |

## Component dispositions

| Decision | Technology/component | Reason, dependency and verification |
|---|---|---|
| KEEP | React 19, JSX, local state, native browser media/Canvas, Vite, Tailwind 4 | Fit one interactive page with no server-rendered routes. Build succeeded. Browser permission and rendering behavior need direct tests. Retain utility styling and current output format. |
| KEEP | react-rnd 10.5.3, conditional on input accessibility | Already supports controlled position/size. Add equivalent keyboard controls. Replace only if the browser/accessibility matrix fails. |
| REFACTOR | App, useCamera, useCountdown, editor, renderer | Separate lifetime of the device, one session and one render. Keep camera device calls in the hook. Separate draggable controls from export pixels. Document input/return shapes in JSDoc at those boundaries. |
| REPLACE | Render-triggered POST and fixed localhost integration | Use a distinct session completion event and a relative API client. Counts can fail independently. Keep native fetch. |
| KEEP / UPGRADE | Java 21 and Maven wrapper / Spring Boot dependency baseline | Small Spring MVC controllers are readable. Java migration has no demonstrated business benefit. Move the parent/BOM to an owner-supported line after tests. Select a vendor-supported JDK build, verify distribution digest and update wrapper as required. |
| REFACTOR | SessionController and HealthController | Keep small endpoints and established JSON fields. Explicitly label the counter lifetime. Keep liveness cheap. Add readiness only for real required dependencies. |
| REMOVE conditionally | PhotoController, WebConfig public mapping, JPA, JDBC driver, unused validation starter | Current UI has no photo upload client and code has no DB access. Retire only after inventory, approved data handling and client transition. Retain validation if a new request contract actually uses it. |
| REMOVE after use checks | axios, unused Countdown/App.css/template assets, redundant direct PostCSS/Autoprefixer declarations if build graph permits | Native fetch already serves two calls. Tailwind uses its Vite plugin. Distinguish direct declarations from build-tool transitive requirements. Check external public asset URLs. |
| INTRODUCE | Browser workflow and renderer tests, MVC contracts, CI, short release runbook | Targets demonstrable failure modes. Use one small unit runner for pure JS/fake timers, one browser runner for download and accessibility flows, Spring's current JUnit/MockMvc tools for HTTP. No project-wide state store or mandatory TypeScript migration needed. |

The lockfile declares MIT for each direct frontend package checked. Transitives include MPL-2.0, Apache-2.0, CC-BY-4.0 and others. Before distribution, inventory delivered assets and runtime dependencies, preserve applicable notices and confirm first-party licensing with the owner. No root LICENSE file was tracked. Full transitive license/legal review, Maven licensing, commercial support cost and infrastructure prices remain unverified. Hosting cost should be compared using one static deployment plus optional JVM versus the current DB/JVM footprint after operators supply actual bills.

## Proposed request and data flow

```mermaid
flowchart LR
  Person[Visitor] --> Screen[App and editor controls]
  Screen --> Session[usePhotoSession]
  Session --> Camera[useCamera / countdown]
  Camera -->|four valid frames| Session
  Session -->|session and frames| Screen
  Screen -->|frames and editor settings| Renderer[PhotoStripCanvas / renderStrip]
  Renderer -->|ready revision| Screen
  Screen -->|explicit download| Png[Local PNG]
  Screen -->|first ready revision for session| API[sessionApi]
  API -->|same-origin /api via routing| MVC[Spring MVC telemetry]
  MVC --> Count[One process counter if approved]
```

One HTTPS origin serves Vite's built assets and routes /api to Spring. For local development use a Vite proxy. Capture and edit state stay in the browser. The session hook assigns a session identity, owns cancellation and accepts exactly four valid frames. Camera code returns raw frames or a documented mirrored frame according to the approved policy. The editor owns explicit options and sticker boxes normalized to the drawable image, excluding padding from the DOM container and excluding edit handles.

The renderer receives frames, options and a stable session date. Decode in order, draw one consistent revision, ignore superseded callbacks and identify the first failure. Keep a single visible sticker layer while editing. Compose that same sticker state exactly once into the PNG. The download action uses only the latest successful revision. Cache decoded frames or encode on demand if measurements justify the extra state. Empty edits, device loss and offline telemetry have distinct outcomes. Explicit teardown releases tracks, timers, audio resources and any object URLs introduced later.

```text
frontend/src/
  App.jsx                         assembles booth and editor, owns current session UI
  hooks/useCamera.js              device and frame lifetime
  hooks/useCountdown.js           cancellable tick/finish contract
  hooks/usePhotoSession.js        four-shot sequence and recovery
  components/CameraPreview.jsx    camera controls and countdown
  components/StripEditor.jsx      editor controls and sticker state presentation
  components/InteractiveSticker.jsx   pointer and keyboard manipulation
  components/PhotoStripCanvas.jsx     React canvas lifecycle and render revision
  strip/renderStrip.js            geometry, drawing and export inputs
  strip/presets.js                canonical filter values, themes and tray
  api/sessionApi.js               two HTTP operations and safe failures
  tests/                          workflow fixtures and browser scenarios
backend/src/main/java/com/picpod/backend/
  BackendApplication.java
  controller/{HealthController,SessionController}.java
backend/src/test/                 HTTP contracts and isolated context
docs/                             system map, diagnostics, decisions and roadmap
```

Keep the renderer independent of React, fetch and the DOM overlay's component state. Accept an explicit drawing surface and frame dimensions. The API module depends only on fetch and its request contract. Controllers can return small records if that clarifies the JSON shape. A repository/service interface earns its place when storage or business rules exist. A new preset belongs in the preset catalog and its fixture. A new sharing feature would cross a privacy boundary and needs its own decision.

## Decision records

### ADR-001 · Browser-owned capture and incremental repair · proposed

**Context.** Four valid frames already reach the browser renderer. The demonstrated failure is an input-contract error. **Decision.** Keep React/Canvas and local downloads. Repair the contract, then extract render and session responsibilities under observable tests. **Alternatives.** Server compositing would transfer personal media and introduce latency and retention obligations. A full UI rewrite still needs the same device/accessibility fixtures. **Cost and consequence.** Browser differences remain the team's responsibility, and pixel tests need tolerances for fonts and emoji. **Reconsider when** a named device consistently misses an agreed budget after profiling or an approved product needs server-generated media. Owner: product and frontend maintainer.

### ADR-002 · Retire dormant photo hosting · proposed, conditional

**Context.** Git removed the button in e33d769. Independent server clients may still depend on POST /api/photos/upload or /uploads/**. **Decision.** Verify actual consumers, contain unapproved exposure and seek approval to retire both routes. Keep existing files private and accounted for throughout. **Alternatives.** Keep a private, authenticated photo service only with an owner, storage limits, retention, deletion, audit and restore obligations. **Cost and consequence.** Retirement simplifies operations and can break saved URLs. A security incident may require immediate restriction ahead of normal deprecation. **Reconsider when** an authorized consumer demonstrates a sharing requirement and commits to lifecycle ownership. Owner: product, security and operations.

### ADR-003 · Give a count one explicit meaning · proposed

**Context.** Canvas revisions are more frequent than sessions. Current POST is non-idempotent and the integer lives for one process. **Decision.** Propose counting the first successful composition after four valid frames once per session in the current UI. Keep it best-effort and process-local only if the badge wording and topology make this honest. No automatic POST retry on ambiguous failures under the current contract. **Alternatives.** Count downloads, remove the badge, or support durable global sessions with idempotency. **Cost and consequence.** An approximate total can miss an offline completion and reset on restart. **Reconsider when** analytics, billing or replicas require global consistency. Owner: product and API maintainer.

### ADR-004 · Remove unused database integration · proposed, conditional

**Context.** The project configures a database with automatic DDL, but all counter accesses are to an AtomicInteger and uploads use files. **Decision.** After verifying external use, remove unused starters/driver and datasource settings from this app. Preserve any existing DB and data. **Alternatives.** Keep an isolated opt-in profile for a verified integration, or introduce explicit migrations when durable counts are approved. **Cost and consequence.** Clean boot becomes simpler. A future durable feature must define its schema and recovery. **Reconsider when** an active code path or external deployment demonstrates a data dependency. Owner: API and data owners.

### ADR-005 · Same-origin API and artifact-based releases · proposed

**Context.** The browser currently calls the visitor's localhost. No deployment definition is tracked. **Decision.** Prefer relative /api paths, Vite development proxy and HTTPS same-origin routing in staging/production. Build once, identify both artifacts and allow independent rollback under compatible contracts. **Alternatives.** A configured separate API origin requires per-environment CORS and end-to-end tests. A single Spring-served static bundle is viable for a one-process kiosk. **Cost and consequence.** Someone must own ingress, immutable asset caching and HTML refresh behavior. **Reconsider when** hosting constraints or a confirmed independent API consumer require separate origins. Owner: operations.
