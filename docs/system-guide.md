# PicPod system guide

PicPod ships as static HTML, CSS, JavaScript, images and fonts. The browser owns the camera stream, four frames, editor state and final download. The session ends when the page reloads or a new capture begins.

```mermaid
flowchart LR
  Camera[Webcam] --> Hook[useCamera]
  Hook --> App[App and useCountdown]
  App --> Canvas[PhotoStripCanvas]
  App --> Overlay[InteractiveSticker]
  Canvas --> Export[App.download]
  Overlay -->|position and size| Export
  Export --> File[Local PNG]
```

1. Start in [App.jsx](../frontend/src/App.jsx). Follow start through useCountdown and useCamera.capturePhoto. Four frames mount the editor.
2. Choose filters and colors in [presets.js](../frontend/src/presets.js). Check the camera preview and exported image when changing a filter.
3. [PhotoStripCanvas](../frontend/src/components/PhotoStripCanvas.jsx) decodes the frames and redraws when settings change. App.finish enables download and brings the mobile editor into view once the frames are ready.
4. [InteractiveSticker](../frontend/src/components/InteractiveSticker.jsx) updates relative position and size. App.download draws the selected stickers onto a copy of the bitmap and creates a PNG download.

## Historical assessment at 90b8844

Read this against revision `90b8844`. The [assessment](modernization/assessment.md) records which paths were exercised. The [target design](modernization/design.md) describes proposed changes.

## Runtime and data ownership

A visitor opens a single React page and grants access to a webcam. The browser owns the live stream, captured PNG data URLs, editor settings, sticker positions, preview and intended download. Reloading the page loses its in-memory session. The user's downloaded file would survive a reload. There is no sign-in, account, gallery or router in the source.

```mermaid
flowchart LR
  Camera[Webcam] -->|video only| Hook[useCamera]
  Hook -->|four frame data URLs| App[App and countdown]
  App -->|photos and settings| Canvas[PhotoStripCanvas]
  App -->|positions in preview pixels| Rnd[InteractiveSticker DOM overlay]
  Canvas -. completion currently fails .-> App
  App -. local PNG .-> Disk[Visitor downloads]
  App -->|stats on mount / log on completion| Sessions[SessionController]
  Sessions --> Count[AtomicInteger in one JVM]
  Other[Independent HTTP client] --> Upload[PhotoController]
  Upload --> Files[Server working directory uploads/]
  Files --> Public[WebConfig /uploads/**]
  Probe[Health client] --> Health[HealthController]
  Boot[Spring startup and JPA configuration] -. configured .-> DB[(PostgreSQL)]
```

The enclosing origin is a trust boundary. The camera requires consent and a secure context such as localhost or HTTPS. CSS transforms the preview element. The capture canvas reads native video pixels. CSS preview changes therefore need an explicit counterpart on the bitmap if both should match. Counts cross the HTTP boundary. Stored upload bytes cross a separate boundary even though this UI no longer calls that route. [MDN camera requirements](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

## Directory, dependencies and reading order

Paths below are relative to the repository root. In this guide `controller/` is under `backend/src/main/java/com/picpod/backend/`.

```text
frontend/
  index.html → src/main.jsx       DOM root, module entry and React StrictMode
  src/App.jsx                    screen, controls, session owner and HTTP calls
  src/hooks/useCamera.js         stream acquisition, stop and frame encoding
  src/hooks/useCountdown.js      one promise-backed countdown per shot
  src/components/CameraPreview.jsx      video, retry UI and actual countdown overlay
  src/components/PhotoStripCanvas.jsx   image loading, geometry, drawing and export callback
  src/components/InteractiveSticker.jsx drag, resize and delete with react-rnd
  src/components/Countdown.jsx   separate overlay with no import in the current app
  src/index.css                  Tailwind import and drawer scrollbar
  src/App.css, src/assets/       scaffold stylesheet and artwork with no app import found
  public/                        favicon referenced by HTML, icons sprite
  package.json, package-lock.json, vite.config.js, eslint.config.js
backend/
  pom.xml, mvnw, mvnw.cmd, .mvn/wrapper/   Java 21 build and tool bootstrap
  src/main/java/com/picpod/backend/
    BackendApplication.java      launches Spring and scans this package tree
    controller/                  health, counter and multipart upload HTTP handlers
    config/WebConfig.java        maps stored files to public URLs
  src/main/resources/application.properties  port and datasource/JPA configuration
  src/test/java/com/picpod/backend/BackendApplicationTests.java  startup smoke test
```

1. Read `main.jsx:6–10` and `App.jsx:25–46,228–234,356–390`. Follow which state enables each user action.
2. Read `handleStartSession`, then `useCountdown.startCountdown` and `useCamera.capturePhoto`. Follow one frame before reasoning about all four.
3. Read `PhotoStripCanvas.jsx:26–51,77–105,115–164` alongside `InteractiveSticker.jsx:13–27`. Distinguish CSS display pixels, native canvas pixels and image pixels.
4. Read `App.jsx:60–69,99–117`, then `SessionController.java:14–31`. Walk from a redraw to a network side effect. Read `PhotoController` and `WebConfig` together to see the independent storage boundary.
5. Read the manifests, properties and the only Java test before trying the server. Compare each dependency to an actual import or Spring auto-configuration. Running the web app locally does not require the Java service to capture frames.

## Feature-to-code registry

Open the capture path in order — [screen and session entry](../frontend/src/App.jsx), [camera controls](../frontend/src/components/CameraPreview.jsx), [countdown](../frontend/src/hooks/useCountdown.js), [camera and frame capture](../frontend/src/hooks/useCamera.js), [canvas composition](../frontend/src/components/PhotoStripCanvas.jsx), [interactive sticker](../frontend/src/components/InteractiveSticker.jsx).

Use Git revision 90b8844 for the historical Java sources.

| Feature and entry | Validation, state and integrations | Result, failure boundary and test to find |
|---|---|---|
| Start or retry camera — `CameraPreview.jsx:4–33` | `useCamera.startCamera:11–39` requests video, stores stream in a ref, attaches video, calls play on metadata. Permission rejection gets a dedicated message. | React readiness enables Start. Unhandled playback rejection, competing starts and absent media are different causes. `stopCamera:42–51` exists but the preview never calls its onStop prop. Planned T04 permission/cleanup tests. |
| Automated session — `App.handleStartSession:71–97` | Button disabled until ready and during capture. Clears old photos, output and stickers. Four iterations each await `useCountdown.js:7–23`, sound/flash, take a frame, wait 800 ms. Capture skips null frames. | At exactly four photos the editor mounts. A short session can leave only the placeholder. Exceptions can strand active state. Other settings persist between sessions. Planned T02/T04 synthetic capture and interruption tests. |
| Mirror and filters — `App.jsx:47–57,185–224` | `CameraPreview.jsx:17–23` uses CSS filter classes and optional reflection. `useCamera.js:59–71` always reflects native frame pixels. `PhotoStripCanvas.jsx:62–70,96–99` applies the current filter to all frames at render time. | Preview crops with object-cover in 4:3 while export uses native aspect. Off-mirror and some filter strengths differ. Planned T05 asymmetric-frame, filter and crop fixtures. |
| Theme, layout, border and caption — `App.jsx:243–301,340–351` | Dark/classic/retro, strip/grid, three border selections and 25-character input. Renderer picks dimensions from frame 1 and uses caption or PicPod, then a local en-US date. | Canvas repaints on a setting change. “Double” currently draws one thicker rectangle. Image loads lack error handlers. Planned T02/T05 layout, content and current-revision tests. |
| Add/move/resize/delete/clear stickers — `App.jsx:121–164,303–337,372–381` | Preset emoji gets timestamp ID, 48×48 size, initial (30,30). Controlled Rnd sends position/size on stop, constrains aspect and minimum size. State lives in App. Clear resets the list. | DOM overlay updates. Canvas props/destructuring and effect inputs diverge, blocking PNG creation. Planned T02/T05 test checks moved sticker pixels in the file and excludes edit handles. |
| Download — `App.handleDownloadStrip:112–118,384–390` | Requires `stripDataUrl`. Renderer encodes PNG and is supposed to call `handleCanvasGenerated`, which also posts telemetry. | Synthetic Edge session reached ReferenceError before the callback. Intended filename is `picpod-<layout>-<timestamp>.png`. Planned T02 downloads and decodes actual bytes. |
| Stats and completion — `App.jsx:60–69,99–110,175–179` | GET on mount, POST with empty body on generated callback. Both parse JSON, check field presence and update state. `controller/SessionController.java:14–31` holds one atomic integer per JVM. | Both responses carry totalSessions, POST also a message. Badge appears above zero. Log-only fetch catches, no timeout/status validation. Restart resets and overlapping replies can regress UI. Planned T06 contracts and offline test. |
| Health — `controller/HealthController.java:14–20` | GET /api/health returns a fixed status and message. No data access. | Confirms the handler answers once the application starts. It does not exercise camera, storage or exports. Planned T03 contract test. |
| Legacy upload/read — `controller/PhotoController.java:23–52`, `config/WebConfig.java:10–14` | POST /api/photos/upload expects multipart field file. Empty input gets HTTP 400. Other bytes are read into memory and written under generated UUID.png relative to working directory. | HTTP 200 includes message and a localhost fileUrl. I/O failure produces 500 with exception text. Static GET /uploads/{name} serves from that directory. No UI caller or route-specific tests found. Planned T01 boundary and retirement tests. |

Existing test coverage for all rows is limited to `BackendApplicationTests.contextLoads`, which starts a Spring context and contains no feature assertions. T-numbers refer to future work in the [backlog](modernization/roadmap.md).

## One session in execution order

```mermaid
sequenceDiagram
  actor User
  participant A as App
  participant C as Countdown and camera
  participant R as PhotoStripCanvas
  participant S as SessionController
  A->>S: GET /api/sessions/stats on mount
  User->>C: Turn On Camera and grant permission
  User->>A: Start 4-Photo Session
  loop Four times
    A->>C: Await 3-second countdown then capture
    C-->>A: Mirrored PNG data URL
  end
  A->>R: Mount with four frames and editor state
  R->>R: Load images and draw pictures and footer
  Note over R: At baseline the sticker lookup throws here
  opt Intended completion path
    R-->>A: Encoded PNG
    A->>S: POST /api/sessions/log
    User->>A: Download local PNG
  end
```

## Learn the code by making a prediction

- **React state vs refs.** Predict whether changing a sticker or assigning a new MediaStream will rerender the editor. Check `App.updateSticker` and `useCamera.startCamera`. A ref can own a device while state owns what the visitor sees.
- **Timer and device lifetime.** Trace a permission request that resolves after leaving the page. Find who should stop the returned tracks. Trace what would resolve a cancelled countdown promise.
- **Canvas coordinates.** With a 1280×720 fixture, compute a 400×225 strip tile. Scale a point halfway across the displayed canvas to halfway across its backing bitmap. Use a marked left/right fixture to check mirroring.
- **Spring MVC and storage.** Follow `@RequestMapping` plus method mapping to a response. Restarting a process loses the counter, while files may survive if the working directory survives. The JDBC settings alone do not make the counter durable.
- **Build versus execution.** Compare `npm run build` to `npm run lint` and a browser download check. Only the last exercise verifies that the visitor receives an image.
