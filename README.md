# PicPod 📸

PicPod is a full-stack, web-based interactive photo booth application. Users can run automated 3-photo camera sessions, apply custom visual themes, and generate compiled vertical photo strips directly within the browser using modern HTML5 Canvas APIs.

---

## 🛠️ Tech Stack

### Frontend

* **Framework:** React 18 (Vite)
* **Styling:** Tailwind CSS
* **APIs:** HTML5 MediaDevices (`getUserMedia`), HTML5 Canvas API

### Backend

* **Framework:** Java 21 (Spring Boot 3)
* **Build Tool:** Apache Maven (`mvnw`)
* **REST APIs:** Spring Web (`@RestController`)

---

## ✨ Features Implemented

* **Phase 1 — Project Architecture & Health Check:** Spring Boot REST backend configured on Java 21 with live `/api/health` monitoring endpoint.
* **Phase 2 — Web Camera Integration:** Real-time webcam streaming with clean lifecycle hook cleanup, device permission error handling, and mirrored live preview.
* **Phase 3 — Automated Session & Countdown:** 3-second visual countdown overlay preceding an automated 3-shot photo capture loop.
* **Phase 4 — Photo Strip Generation:** Dynamic HTML5 Canvas rendering engine that stitches individual snapshots into vertical photo strips with dynamic theme toggling (`dark`, `classic`, `retro`) and date branding.

---

## 🚀 Getting Started

### Prerequisites

* **Java 21 JDK**
* **Node.js** (v18+)

---

### Running the Backend

1. Navigate to the backend directory:
```bash
cd backend

```


2. Run the Spring Boot application wrapper:
```cmd
.\mvnw.cmd spring-boot:run

```


3. Verify backend health by visiting `http://localhost:8080/api/health`.

---

### Running the Frontend

1. Navigate to the frontend directory:
```bash
cd frontend

```


2. Install dependencies:
```bash
npm install

```


3. Start the Vite development server:
```bash
npm run dev

```


4. Open `http://localhost:5173` in your browser.

---

## 📁 Repository Structure

```text
picpod/
├── backend/
│   ├── src/main/java/com/picpod/backend/
│   │   ├── BackendApplication.java
│   │   └── controller/
│   │       └── HealthController.java
│   └── pom.xml
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── CameraPreview.jsx
    │   │   ├── Countdown.jsx
    │   │   └── PhotoStripCanvas.jsx
    │   ├── hooks/
    │   │   ├── useCamera.js
    │   │   └── useCountdown.js
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json

```

---

**Atomic Commit**

```bash
git add README.md
git commit -m "docs: update README with copy-paste clean formatting"

```
