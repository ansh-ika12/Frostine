# Frostine Project Documentation

## 1. Project Overview

Frostine is a browser-based, gesture-controlled Christmas visual experience. It first shows a full-screen landing page with a reddish-pink festive theme. Activating the app opens the user's camera and begins real-time hand tracking. Hand gestures control holographic snowflakes, snowfall, particle effects, and a persistent animated "Merry Christmas" message.

The project is an interactive frontend application; it does not use a backend or database. Camera processing happens locally in the browser.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure and page entry point |
| CSS3 | Responsive layout, landing page, HUD, transitions, colors, and animations |
| JavaScript ES Modules | Application logic and browser interaction |
| Vite | Development server and production bundler |
| Three.js | WebGL scenes, meshes, lines, particles, snowflakes, and animation |
| MediaPipe Tasks Vision | Hand landmark detection in the webcam video stream |
| MediaPipe Hand Landmarker | Detects 21 hand landmarks with the GPU delegate |
| Canvas 2D | Drawing hand connections, landmark points, and the Christmas text texture |
| WebRTC `getUserMedia` | Webcam access |
| Google Fonts | Loads the Inter font |

## 3. Main Features

### Landing Page

- Reddish-pink and dark Christmas-themed background
- Large animated snowflake symbol
- "MERRY CHRISTMAS" heading
- "Wanna see some Christmas magic?" message
- "ACTIVATE FROSTINE" button
- Camera, tracking, FPS, live status, footer, and effect HUD elements are hidden until the camera page becomes active

### Camera Page

- Live mirrored webcam feed
- Dark screen overlay
- Real-time hand landmark skeleton
- Tracking status
- Current gesture name
- Live FPS
- Live effect title and description
- Frostine footer

### Gesture Effects

| Gesture | Detection Condition | Result |
|---|---|---|
| Pinch | Thumb and index finger close while middle, ring, and pinky fingers are extended | Starts full-screen snowfall |
| Open palm | All four non-thumb fingers are extended | Creates a large animated crystal snowflake at the palm |
| Fist | No non-thumb fingers are extended | Shatters the large snowflake into particles |
| Index | Only the index finger is extended | Reveals and keeps the animated "Merry Christmas" message on screen |
| Hand detected | A hand is present but it does not match the defined gestures | No special effect |
| None | No hand is visible | Searching state; snowfall stops |

The "Merry Christmas" writing effect remains visible after switching away from the index gesture. It is no longer automatically removed when the hand state changes.

## 4. Application Workflow

```text
Page loads
  -> main.js creates the landing-page HTML
  -> User clicks "ACTIVATE FROSTINE"
  -> Browser requests webcam permission
  -> getUserMedia starts the video stream
  -> Hologram and ChristmasWriting Three.js renderers are initialized
  -> The landing screen fades out and camera mode activates
  -> HandLandmarker downloads/loads the MediaPipe model and WASM runtime
  -> A continuous requestAnimationFrame loop processes webcam frames
  -> Hand landmarks are detected
  -> recognizeGesture evaluates the hand shape
  -> hologram.update sends the gesture to the visual effects system
  -> The HUD and FPS display receive tracking updates
  -> Effects animate continuously until the page is closed
```

## 5. Main Source Files

### `index.html`

Defines the HTML entry point and mounts the application inside `#app`. It sets the browser title to "FROSTINE | Christmas Gesture Experience".

### `src/main.js`

The central application controller.

Main responsibilities:

- Creates the landing-page and camera-page HTML
- Imports the hand-tracking and hologram modules
- Requests webcam access through `navigator.mediaDevices.getUserMedia`
- Starts MediaPipe tracking after the camera is ready
- Switches from landing state to camera state
- Updates tracking status, gesture name, FPS, effect title, and effect description
- Stops webcam tracks when the page is unloaded

### `src/vision/handTracking.js`

Loads and runs MediaPipe hand tracking.

Main responsibilities:

- Resolves the MediaPipe WASM runtime
- Downloads and creates the Hand Landmarker model
- Uses the GPU delegate and `VIDEO` running mode
- Processes new video frames
- Matches webcam cropping to the full-screen canvas
- Draws 21 hand landmarks and their connections
- Calculates a simple FPS estimate
- Calls `onUpdate` for detected or missing hands

### `src/vision/gestures.js`

Converts hand landmarks into gesture names.

Main functions:

- `distance(a, b)`: Calculates 3D distance between two landmarks
- `isFingerExtended(hand, tip, pip)`: Compares wrist-to-tip and wrist-to-PIP distances
- `recognizeGesture(hand)`: Detects `FIST`, `PINCH`, `INDEX`, `OPEN_PALM`, or `HAND_DETECTED`
- `getHandPosition(hand)`: Returns the palm-center landmark position

Detection priority is:

1. Fist
2. Pinch
3. Index
4. Open palm
5. Other hand detected

### `src/effects/hologram.js`

The main Three.js holographic scene.

Main functions:

- `createCrystalLine`: Creates glowing three-dimensional tube lines
- `createSnowflakeShape`: Builds a large six-arm holographic snowflake
- `createSnowflake`: Places and scales in the large snowflake
- `createParticle`: Creates one circular additive-blended particle
- `shatter`: Removes the large snowflake and creates 220 particles
- `showChristmasMessage`: Starts the Christmas writing effect
- `removeChristmasMessage`: Stops/hides the Christmas writing effect
- `createFallingSnowflake`: Creates a lightweight line-based falling snowflake
- `startSnowfall`: Creates 220 falling snowflakes
- `stopSnowfall`: Removes and disposes snowfall objects
- `update`: Maps gesture names to visual effects
- `animate`: Runs every-frame position, scale, life, and rotation updates
- `resize`: Updates the orthographic camera and renderer for screen changes

### `src/effects/christmasWriting.js`

Owns a separate full-screen Three.js scene for the text and sparkles.

Main functions:

- `createText`: Creates a 2D canvas texture and applies it to a transparent plane
- `trigger`: Starts the reveal animation once
- `hide`: Clears active text and sparkle state
- `drawText`: Draws "Merry Christmas" with a curved clipping reveal
- `createSparkle`: Creates a four-point glowing gold or white star
- `createRevealSparkles`: Emits sparkles at the moving reveal edge
- `createSurroundingSparkles`: Emits sparkles around the message
- `createInnerSparkles`: Emits smaller sparkles near the text
- `updateSparkles`: Handles movement, twinkle, fading, and cleanup
- `animate`: Advances reveal progress and spawns/updates sparkles
- `resize`: Keeps the orthographic camera and canvas renderer correct

### `src/style.css`

Contains all page styling and visual state changes.

Important states:

- `.aether-screen`: Default reddish-pink landing page
- `.aether-screen.camera-active`: Dark camera experience background
- `.camera-active #webcam`: Reveals the live camera feed
- `.camera-active .tracking-hud`: Shows the tracking HUD
- `.camera-active .bottom-info`: Shows the live effect information
- `.camera-active .performance-hud`: Shows FPS
- `.camera-active footer`: Shows the Frostine footer
- `.center-content.hidden`: Hides the landing content after activation

The CSS is responsive and changes HUD widths, positioning, branding, and footer layout on screens below 700 pixels.

## 6. Rendering and Coordinate Systems

The project uses Three.js orthographic cameras, which makes pixels map directly to screen space.

The Hologram scene uses:

- Horizontal center: `0`
- Right side: positive X
- Left side: negative X
- Upper screen: positive Y
- Lower screen: negative Y

The hand landmark palm position is converted from normalized webcam coordinates:

```text
x = (0.5 - palm.x) * window.innerWidth
y = (palm.y - 0.5) * window.innerHeight
```

This maps MediaPipe's normalized coordinates into the Three.js scene and mirrors the hand horizontally to match the mirrored webcam feed.

## 7. Data and State

The application uses browser memory rather than persistent storage.

Important runtime state includes:

| Variable | Location | Purpose |
|---|---|---|
| `cameraStream` | `main.js` | Active webcam stream |
| `hologram` | `main.js` | Main Three.js effects instance |
| `trackingStarted` | `main.js` | Prevents multiple tracking initializations |
| `snowfallActive` | `hologram.js` | Enables/disables snowfall |
| `snowflake` | `hologram.js` | Stores the large snowflake object |
| `particles` | `hologram.js` | Stores active shatter particles |
| `snowflakes` | `hologram.js` | Stores active falling snowflakes |
| `message` | `hologram.js` | Tracks whether the Christmas writing effect is active |
| `active`, `completed`, `progress` | `christmasWriting.js` | Controls the text reveal |
| `sparkles` | `christmasWriting.js` | Stores active sparkle objects |

## 8. Resource Management

Three.js geometries and materials are disposed when objects are removed.

Examples:

- Falling snowflakes dispose geometry and line material
- Shattered particles dispose circle geometry and material after their life ends
- The large snowflake traverses and disposes child geometries and materials
- Christmas sparkles dispose line geometry and material after fading

This is important because the app runs continuous animation loops and can otherwise accumulate GPU resources.

## 9. Setup and Running

### Requirements

- Node.js
- npm
- A browser with WebGL support
- Webcam access
- Internet access for MediaPipe model/WASM resources and Google Fonts
- A secure context or `localhost`

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### Production Build

```bash
npm run build
```

The generated production files are placed in `dist/`.

### Preview the Build

```bash
npm run preview
```

## 10. Deployment Notes

- The webcam API commonly requires HTTPS or `localhost`
- The deployed site should allow MediaPipe model and WASM CDN requests
- If hosting in a restricted network, the Hand Landmarker model URL and WASM URL may need to be made available locally
- WebGL and GPU acceleration improve rendering performance
- The Three.js pixel ratio is limited to 2 for device-performance balance
- Vite's production bundle currently produces a large JavaScript chunk because MediaPipe and Three.js are included

## 11. Project Structure

```text
index.html
package.json
vite.config.js
public/
  favicon.svg
  icons.svg
src/
  main.js
  style.css
  counter.js
  assets/
  effects/
    hologram.js
    christmasWriting.js
  graphics/
    particles.js
    scene.js
    snowflake.js
  vision/
    handTracking.js
    gestures.js
dist/
```

Some files, including `src/counter.js` and the files in `src/graphics/`, are starter or legacy modules and are not imported by the current application entry point. The active application logic is centered in `main.js`, `vision/`, and `effects/`.

## 12. Privacy and Browser Permissions

Frostine requests webcam access only after the user clicks the activation button. Video frames are processed by MediaPipe in the browser. The current code does not explicitly upload camera frames or hand results to an application server.

MediaPipe loads external runtime/model resources from Google and jsDelivr. Browser and device privacy controls should still be respected.

## 13. Known Limitations

- Gesture recognition depends on camera quality, lighting, hand angle, and distance
- Only one hand is detected and processed
- FPS is calculated as frame-processing time and may vary significantly
- Gesture detection is rule-based rather than trained for every hand position
- The app is mainly visually optimized for desktop, although responsive CSS covers mobile screens
- Camera and MediaPipe startup require network access for external model/runtime resources
- The package name in `package.json` is still `aether`, even though the visible product name is Frostine
- Some starter modules are unused and may be cleaned later

## 14. Troubleshooting

| Problem | Likely Cause | Solution |
|---|---|---|
| Camera remains offline | Permission denied or insecure context | Allow camera access and use HTTPS or localhost |
| MediaPipe does not start | CDN/network blocked | Check network and browser console for model/WASM load errors |
| Hand is not detected | Poor lighting, hand too close/far, or occlusion | Improve lighting and keep the full hand in frame |
| Gesture is wrong | Fingers are not clearly extended | Hold the gesture farther from the camera and wait briefly |
| Effects do not render | WebGL unavailable or disabled | Enable hardware acceleration and use a WebGL-capable browser |
| Camera display is mirrored | This is intentional | The CSS and hand-coordinate conversion account for mirroring |
| Tracking starts slowly | Model and WASM resources are downloading | Wait for initialization and verify network performance |
