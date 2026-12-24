# Mandala 1100 — Crowns of Bharatavarsha

A turn-based medieval Indian 4X grand strategy game (1100–1200 CE) combining EU4-style realm management and diplomacy with Total War-style turn-based tactical battles across a 500-province map of the Indian subcontinent.

## Structure
- `tools/build-map.mjs` — Deterministic 500-province Lloyd-relaxed Voronoi generator covering mainland India & Sri Lanka (`data/india_map.json`).
- `src/engine/constants.js` — Terrain, trade goods/nodes, buildings, 6 unit types, 3×6 tech tree, crests, and 1100–1200 historical/dynamic events.
- `src/engine/state.js` — Campaign state, custom multi-province kingdom carve-out builder, economy, trade nodes, and victory rules.
- `src/engine/simulation.js` — Seasonal turn tick, coring, development, diplomacy, peace treaties, sieges, rebellions, events, and AI.
- `src/engine/battle.js` — 9×6 turn-based tactical grid battle engine + auto-resolve.
- `src/ui/renderer.js` — High-FPS Canvas 2D illuminated atlas renderer with 7 mapmodes and pan/zoom/touch controls.
- `src/ui/battle_view.js` — Interactive tactical battle Canvas view.
- `src/ui/audio.js` — Procedural Web Audio SFX.
- `src/ui/app.js` — Main UI controller, modals, and custom kingdom painter.
- `tools/bundle.mjs` — Zero-dependency bundler outputting `dist/mandala_1100.html`.

## Rebuild
```bash
node tools/build-map.mjs
node tools/bundle.mjs
```
