# DEAD LOAD — touch build

A phone build of **DEAD LOAD**, Light Velox's 3D demolition sandbox: on-screen
stick, look area and buttons layered over the game's own input, so it plays
without a keyboard or pointer lock.

**Play → https://adrbn.github.io/dead-load/**

Open it on a phone or a tablet. On a desktop the overlay stays out of the way
and the game falls back to its keyboard and mouse controls.

## What is in here

Two files, no build step, no dependencies:

- `index.html` — the game, unchanged from the original pen (WebGL 2 renderer,
  WebAssembly rigid-body solver, one worker).
- `touch.js` — the touch layer: a floating movement stick, a look area, the
  action buttons, and the HUD rescaled for a 390 pt screen.

## Credit

The game is by **Light Velox** — original pen:
<https://codepen.io/editor/Light-Velox/pen/01a21a85-f243-7b3d-9a1e-8dbfb6f740cd?show=preview&panel=false>

Public pens on CodePen are MIT licensed by default. Only `touch.js` and the
layout changes are mine.

## Known issue

Long demolition runs crash the page on iOS. WebKit caps a web content process
at a 2 GiB memory footprint, and the driver charges the process for every
duplicate of the 9.4 MB index buffer the renderer uploads each frame — about
138 copies by the time the tab dies. The page reloads, the debris are lost and
the progression is kept. Not fixed yet.
