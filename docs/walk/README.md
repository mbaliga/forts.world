# First-person walks (prototype: Murud-Janjira)

A ground-level, first-person walk through one fort, built from the same traced plan the game uses
(`data/plans/murud-janjira`) and run in the browser on desktop and phones.

## Build and run

    node build-walk.mjs          # writes dist/walk-murud-janjira.html (one self-contained file)
    node tools/walk/probe.mjs    # headless check: geometry builds, places land, gate and wall stairs are walkable

Open the HTML file directly. `?fixed=1` turns off adaptive resolution, `?ao=0` turns off ambient occlusion.

Controls: desktop WASD or arrows, mouse to look (click to lock the pointer), Shift to run, Space to jump,
Q/E to turn, L light, V evidence, M or 1-9 places. Phones: left thumb moves, right side drags to look, Run toggle.

## What is documented and what is assumed

- Documented (from the plan trace): the island outline, the curtain wall and its bastions, the main gate's position,
  the palace, mosque, tanks and magazine footprints.
- Assumed (shown amber when Evidence is on, and named in the look-at caption): wall height and thickness, stair
  positions, palace floor heights, rooms and galleries, roof parapets, the torches on posts at night.
- The walk looks photoreal by default (Madhav, 25 Dec 2026: "Walks should look fully photoreal"); assumed parts are
  tinted only with Evidence on, which is this folder's exception to the schematic rule in CLAUDE.md.
- Textures are painted procedurally in the browser as stand-ins. CC0 photo-scanned sets drop in without a code change:
  put `materials/manifest.json` and `materials/<dir>/{albedo,normal,rough}.jpg` next to the HTML (or pass
  `?assets=<base>`); see `src/walk/scans.js`. Any set that is missing keeps its stand-in.

## Layout

- `src/walk/janjira.js` builds the fort from the trace into merged meshes plus one labelled collider.
- `src/walk/kit.js` holds the shape helpers (walls, stairs, domes) and the label table.
- `src/walk/tex.js` paints the materials; `src/walk/triplanar.js` maps them in world space with tide wetness and the evidence tint.
- `src/walk/player.js` is the capsule walker (three-mesh-bvh), with step-up and step-down so stairs climb smoothly.
- `src/walk/grass.js` scatters instanced grass; `src/walk/main.js` wires sky, sea, lights, places and the HUD.

Quality drops on phones (lower resolution, smaller shadow and reflection maps, no ambient occlusion) and adapts to frame rate.
