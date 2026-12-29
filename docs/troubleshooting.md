# Troubleshooting the booth

Start with the last successful boundary. In the browser, keep DevTools Console, Network and Sources open. Record the revision, origin, browser/device, action and first error. Use synthetic frames for reproduction. In the backend, record the handler, HTTP status and request time. Keep photos, captions, raw request bodies, full configuration dumps and credentials out of tickets.

## Current booth checks after UI-001

For camera trouble, inspect useCamera.startCamera, the video play promise and the active track. The power button cancels the timer and stops capture. Set Mirror before starting a sequence. For PNG trouble, check App.start collected four frames, PhotoStripCanvas decoded them, drawStrip completed and App.finish enabled **Download PNG**. Break at App.download to check the bitmap and normalized sticker coordinates. The filter values now live in frontend/src/presets.js. See the [current handoff](changes.md) for verification and rollback.

To diagnose a static deployment, inspect Network for missing scripts, fonts or CSS, verify HTTPS and check the host serves the contents of frontend/dist at the origin root. PicPod makes no session or upload requests. If you see localhost:8080 requests, check for a cached older build.

## Historical troubleshooting archive

The remaining sections describe the original assessment at 90b8844. The historical export exception, unconditional mirroring, unused stop button and lint failures were addressed in UI-001.

## Four shots appear but Download stays disabled

1. Confirm the editor mounted after four frames. In the console evaluate `document.querySelector('canvas')?.width`. A width of 448 for strip or 584 for grid means that layout sizing executed. It says nothing about completion.
2. Open `frontend/src/components/PhotoStripCanvas.jsx`, break at lines 116, 138 and 158, then inspect the first exception. The assessed revision reads `placedStickers` at line 138 without declaring it. `containerWidth` and `containerHeight` are also undeclared. Check the input signature against `App.jsx:359–370`.
3. Break at `App.handleCanvasGenerated` and `handleDownloadStrip`. If the callback never runs, changing the download link or starting the API cannot recover this output. If it does run, verify the latest revision owns the URL and that the anchor downloads PNG bytes.
4. Run `npm run lint` from frontend. The baseline has seven undefined-name diagnostics. T02 resolves the input contract; T05 handles superseded work and failed decodes. Verify with empty tray and one moved sticker, both layouts, actual saved PNG, then an offline API. The baseline synthetic Edge check stopped at line 138.

## No video or a session never finishes

1. Check the site origin, camera permission and device selection. In console inspect `window.isSecureContext`, `typeof navigator.mediaDevices?.getUserMedia` and `document.querySelector('video')?.readyState`. A permission-denied message comes from `useCamera.js:30–37`. The generic hardware message groups several failure causes. Secure-context and user-consent requirements apply to the browser capture call. [MDN getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
2. Break at `startCamera` after getUserMedia, then at onloadedmetadata and play. Inspect track readyState and videoWidth/videoHeight. If access succeeded but the page stayed offline, verify that the video element existed when the stream was assigned and that playback started.
3. If countdown starts, break at `useCountdown.js:12–20` and `App.jsx:81–96`. Check whether a tick resolves, a frame returns null, drawing throws or the loop finishes with fewer than four valid frames. Look for lost-device or duplicate-start paths before changing the timer duration.
4. For a stuck camera indicator, inspect `useCamera.stopCamera:42–51`, its unused onStop prop in CameraPreview and unmount behavior. Close the affected capture page to release the current session, then retry on a permitted camera. T04 adds cancellable waits, explicit stop and recovery. Validate denial/retry, track loss, rapid start/stop, unmount and a second successful session.

## Saved output differs from the preview

1. Use a synthetic frame with different marks on left and right. Record mirror setting, native aspect, layout, preview drawable dimensions and sticker location as a fraction of drawable width/height.
2. Inspect `CameraPreview.jsx:3,22` (4:3 object-cover and CSS mirror), `useCamera.js:64–68` (unconditional reflection) and `PhotoStripCanvas.jsx:26–51,96–105` (native aspect, filter and border). Compare one filter ID in both catalogs. Inspect a PNG only after render completion.
3. For missing, offset or duplicate stickers, break at `InteractiveSticker.jsx:17–23` and the canvas sticker pass. Distinguish DOM overlay coordinates from bitmap coordinates and watch for an older onload callback modifying the canvas after a new edit.
4. T02/T05 acceptance uses a central and edge sticker before/after viewport resize and layout change, asymmetric mirror-off input, quick caption changes and an empty caption. Include a keyboard-only run. Agreement on crop and filter semantics is required to decide whether a visual difference is a defect.

## Counter absent, jumps or resets

1. The badge is hidden at zero (`App.jsx:175–179`). In Network inspect the stats request URL, status and JSON. A remote browser currently targets its own localhost. From the backend host, a read-only local check is `Invoke-RestMethod http://localhost:8080/api/sessions/stats`. Compare its totalSessions field with the browser response.
2. Follow `App.jsx:60–69,99–110` to `SessionController.java:14–31`. A missing completion callback from the export bug prevents the POST entirely. Once export succeeds, coupling the POST to redraws can overcount. An older GET or POST response can also arrive late.
3. Check server restart/replica history before diagnosing lost rows. This counter lives in an AtomicInteger. SQL queries cannot recover earlier totals. A timed-out POST has unknown outcome; replaying it changes the count.
4. T06 tests a single successful session, ten edits, repeat download, a stale GET and an unavailable API. Check the observed request count against the approved metric and confirm local files can still be downloaded.

## API will not start, or health succeeds while the booth fails

**Windows wrapper error — “The JAVA_HOME environment variable is not defined correctly.”** Maven needs the JDK installation directory containing `bin\java.exe` and `bin\javac.exe`. After installing a JDK or changing the Windows user variable, an open IDE can still pass its old environment to new terminals. To pick up a saved user setting immediately, run the following in the affected PowerShell terminal from `picpod/backend`:

```powershell
$env:JAVA_HOME = [Environment]::GetEnvironmentVariable('JAVA_HOME', 'User')
if (!$env:JAVA_HOME) { $env:JAVA_HOME = [Environment]::GetEnvironmentVariable('JAVA_HOME', 'Machine') }
if (!$env:JAVA_HOME) { throw 'Set JAVA_HOME to the installation directory of a Java 21 JDK.' }
& "$env:JAVA_HOME\bin\javac.exe" -version
.\mvnw.cmd -v
```

Expect javac 21 and Maven reporting Java 21. If the compiler cannot be found at that path, check for a trailing `\bin`, embedded quotation marks or a moved installation. Fully reopen the IDE to inherit future environment changes.

1. From backend run `java -version`, `javac -version` and `.\mvnw.cmd -v` on Windows or `sh mvnw -v` on POSIX. Distinguish Java discovery, wrapper download and application startup. Baseline tracks the shell wrapper without its executable bit.
2. On an isolated local profile, inspect the earliest underlying exception in the startup log. Compare datasource host/port/name with the disposable PostgreSQL instance. Check role permissions and connectivity privately. See `pom.xml:31–48` and `application.properties:4–14`. The baseline config enables automatic schema updates. Use only a disposable database for a startup experiment.
3. Once started, query `Invoke-RestMethod http://localhost:8080/api/health`. GET health should return status UP and a message. The fixed response in `HealthController.healthCheck` only confirms the HTTP handler. For browser failures return to the camera/export sections.
4. Current test is `BackendApplicationTests.contextLoads`. T03 adds endpoint contracts; T07 verifies the approved database configuration. If removing JPA, prove a clean boot without DB. If retaining it, prove startup against a freshly provisioned test DB and a compatible existing schema.

## Legacy upload clients report missing files or server errors

1. Establish whether the deployment intentionally retired the route. Ask for the route, time, status and release ID. Do not request the photo. After T01 a denied or removed route can be the intended result.
2. In baseline source an empty file produces 400. On I/O failure the controller emits 500. Compare the service working directory/private volume and permissions to `PhotoController.UPLOAD_DIR`, then compare the returned host to the actual client host. The response constructs a localhost URL. `WebConfig.addResourceHandlers` points at the relative uploads folder. Redeploy or replica change can select a different disk.
3. Use an authorized private inventory and sanitized operator logs. For a controlled local test only, break at `PhotoController.java:31,41,49` in a disposable fixture. Never replay customer uploads or publish files for diagnostic convenience.
4. T01 tests the approved read/write policy, including disabled routes, safe public errors and private handling of existing files. A retained service needs explicit storage ownership, limits, authorization and recovery checks.

## Bundle succeeds while CI or a release check fails

1. From frontend run `node --version`, `npm --version`, `npm ci`, `npm run lint`, `npm run build`. Use the lockfile, toolchain and platform recorded in the assessment. A Node 18 installation is below the locked Vite engine requirement.
2. Classify the failure by phase. Dependency resolution uses package-lock.json; ESLint uses eslint.config.js; Vite produces assets; the browser executes the asynchronous drawing callback. The baseline demonstrates a successful bundle alongside a broken callable path.
3. For advisory review use `npm audit --json` and `npm audit --omit=dev --json`, tracking date and dependency path. For Java, run the wrapper's `dependency:tree` and `verify` with an isolated test environment. Re-evaluate advisories when versions or registry data changes.
4. T03/T08 add a real browser download gate and deploy built assets to staging with API routing. Release verification includes decoded output, offline capture, hostname, health and a tested fallback artifact.

## Diagnostic contract to introduce

Today the API exposes basic HTTP statuses, while application-specific stable codes and correlated logs are absent. T04/T08 should distinguish `CAMERA_DENIED`, `CAMERA_LOST`, `FRAME_DECODE_FAILED`, `EXPORT_FAILED` and `STATS_UNAVAILABLE`. Surface a short recovery action alongside the code. Keep async causes when wrapping errors and attach the original exception to restricted server logs. Use a short-lived request ID for HTTP failures, independent of the visitor or image. Include operation, stage, status, duration and build revision. Record frame count/layout or boolean device readiness only when necessary. Send minimal sanitized aggregate diagnostics under an approved privacy policy.
