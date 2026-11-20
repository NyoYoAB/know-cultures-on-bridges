# ADR-0002: PixiJS scene with a DOM puzzle layer

Status: proposed (gate 2) · Date: 2026-11-20

## Context

The user wants a "stunning, state of the art" 2.5D world: parallax, animated water and weather, a character that walks the bridge, and satisfying crossing moments. The puzzle must also work with a keyboard and a screen reader, scale text to 200 %, and run at about 60 fps on mid-range phones.

## Decision

- The scene is drawn by **PixiJS v8** on one canvas (WebGL 2, WebGPU when the browser supports it). It owns layers, camera, shaders (water, sky), particles (weather), bridges, and a code-driven character rig. The canvas is decorative (`aria-hidden`).
- The puzzle (sentences, blanks, choices, crossing map, HUD, dialogs) is **DOM** in React, positioned over the scene. The scene publishes plank anchor positions; the DOM layer follows them with CSS transforms.
- A **quality tier** (high, medium, low) is chosen by a short frame-time probe and can be changed in settings. **Reduced motion** turns off parallax motion, camera moves, particles and walks.
- The scene is wrapped in one imperative module (`scene/engine`) with a small API: `loadWorld`, `showBridge`, `walkTo`, `stumble`, `celebrate`, `setQuality`, `setReducedMotion`, `onAnchors`. React never touches Pixi objects directly.

## Options rejected

| Option | Why not |
| :--- | :--- |
| Three.js (true 3D) | Full 3D is out of scope; heavier assets and art pipeline; 2.5D gives the look at lower cost. |
| SVG + CSS animation only | Accessible and simple, but water shaders, many particles, and smooth camera moves drop frames on mid-range phones. |
| Phaser | A full game framework; its scene and input model fights a DOM-first UI. |
| Puzzle text drawn in the canvas | Not accessible, blurry when scaled, hard to localise. |
| Spine for the character | Excellent, but a paid editor licence; a code rig with layered vector parts gives enough life for one character. |

## Consequences

- Two layers must stay in sync; the anchor API is the contract and has its own tests.
- The scene can be built and tested alone on a development-only "scene playground" route.
