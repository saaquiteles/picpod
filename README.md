# PicPod

PicPod is a browser photo booth. Turn on a webcam, take four pictures on three-second countdowns, choose a vertical strip or 2×2 grid, and decorate the result with themes, filters, borders, a caption and movable stickers. Capture, editing and PNG export run locally in your browser. Reloading clears the session.

**Using the booth.** Choose a filter and mirror setting, then start a photo session. After four shots, choose a strip or grid and a frame color, add a caption or stickers, and select **Download PNG**. Download before starting a new session. The power button stops the camera. [Current implementation and handoff](docs/changes.md)

## Run the browser app

The assessment used Node **24.24.0** and npm **11.21.3**. The lockfile specifies React 19.2.8, Vite 8.2.2 and Tailwind 4.3.3. From the repository root run:

```sh
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`), select **Turn on camera**, grant video permission and select **Start photo session**. Use localhost or HTTPS for camera access.

## Test the installable build locally

From `frontend`, run `npm run typecheck`, `npm run lint`, and `npm run build`. Start `npm run preview` and open the printed localhost URL while online. Wait for the service worker to finish caching assets. The browser can then install PicPod or reopen the same URL offline. Use the production preview to test offline behavior. Vite development mode serves the editing workflow.

PicPod saves mirror, shutter sound and layout preferences in localStorage. Photos, captions and stickers remain in memory until you download the PNG or leave the page.

## Find your way around

| If you need to… | Start here |
|---|---|
| Understand the system, read source in order or locate a feature | [System, source and feature guide](docs/system-guide.md) |
| Diagnose camera, PNG, sticker or release symptoms | [Troubleshooting guide](docs/troubleshooting.md) |
| See verified findings, review coverage, health metrics and open questions | [Engineering assessment](docs/modernization/assessment.md) |
| Choose the next issue by impact, confidence and acceptance criteria | [Prioritized issue register](docs/modernization/issues.md) |
| Compare alternatives or review proposed architecture and ADRs | [Architecture and decisions](docs/modernization/design.md) |
| Estimate, sequence, verify and roll back improvements | [Implementation roadmap and delivery risks](docs/modernization/roadmap.md) |
| Locate previous functionality, document a change or conduct a handoff | [Change register, migration map and exercises](docs/changes.md) |

The assessment and original issue register describe revision `90b8844`. The frontend-only decision in the change register supersedes the original server roadmap.
