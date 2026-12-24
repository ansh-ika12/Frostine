# Frostine

Frostine is a browser-based Christmas gesture experience that transforms real-time hand movements into magical visual effects using a webcam, MediaPipe hand tracking, and Three.js.

The landing page displays a reddish-pink Christmas theme. After activating the camera, supported hand gestures create snowfall, holographic snowflakes, particle bursts, and an animated "Merry Christmas" message.

## Features

- Live webcam and hand-landmark tracking
- Gesture recognition for one hand
- Full-screen snowfall with a pinch gesture
- Large animated holographic snowflake with an open palm
- Particle shatter effect with a fist
- Persistent animated "Merry Christmas" message and sparkles with an index finger
- Mirrored hand overlay and live FPS display
- Responsive landing page and camera interface

## Gestures

| Gesture | Effect |
|---|---|
| Pinch | Starts full-screen snowfall |
| Open palm | Creates a large crystal snowflake at the palm |
| Fist | Shatters the snowflake into particles |
| Index finger | Shows and keeps "Merry Christmas" on screen |
| No hand | Stops snowfall |

## Technology

- JavaScript ES modules
- HTML5 and CSS3
- Vite
- Three.js
- MediaPipe Tasks Vision
- MediaPipe Hand Landmarker
- WebRTC `getUserMedia`
- Canvas 2D

## Project Structure

```text
index.html
package.json
vite.config.js
src/
  main.js
  style.css
  effects/
    hologram.js
    christmasWriting.js
  vision/
    handTracking.js
    gestures.js
public/
PROJECT_DOCUMENTATION.md
```

See [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) for the complete architecture, workflow, functions, setup, and troubleshooting information.

## Requirements

- Node.js and npm
- A webcam
- A modern browser with WebGL support
- Camera permission
- HTTPS or `localhost`
- Internet access for MediaPipe runtime/model resources

## Setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the URL shown by Vite, usually `http://localhost:5173`.

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Usage

1. Open Frostine.
2. Click **ACTIVATE FROSTINE**.
3. Allow browser webcam access.
4. Hold one hand in front of the camera.
5. Use the supported gestures to activate effects.

For the best tracking results, use a bright environment and keep the full hand in frame.

## Privacy

Frostine processes webcam frames locally in the browser through MediaPipe. The current application code does not upload camera frames or gesture results to an application backend. Video and landmark processing stop when the page is closed.
