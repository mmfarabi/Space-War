# 🚀 SPACE WAR
Browser emoji space-shooter. HTML + CSS + vanilla JS, persisted in **SQLite**
running in-browser via sql.js (WebAssembly build).

## Run
1. Double-click `index.html`  (first run needs internet for the sql.js CDN), or
2. `python3 -m http.server 8080` → http://localhost:8080

## Play
| Action | Keys |
|---|---|
| Move | Arrow keys / WASD (touch: drag) |
| Fire | Space — or enable 🔥 AUTO-FIRE in the menu |
| Pause | P / ESC |

## Storage
- Scores, settings & stats live in a real SQLite DB in `SpaceWarDB`.
  The DB file is exported (sql.js) and restored automatically each launch.
- If the CDN is blocked, an identical localStorage-shaped API takes over
  (badge in the menu shows which backend is live).

## Features
6 playable ships · 5 enemy types · bosses every 5th wave · 7 power-ups ·
combo multiplier (×9) · 6 color themes that cycle per wave · particle FX ·
synthesized sound effects · top-10 leaderboard + lifetime stats.

# 🧩 Design Notes

| Aspect | Implementation |
| --- | --- |
| SQLite | sql.js v1.14.2 — real SQLite compiled to WASM; the DB resides in memory and is snapshotted with db.export() into localStorage so progress survives reloads 6. Since Chrome/WebView no longer offer WebSQL (removed from Chrome and Android WebView deprecated-no-op), sql.js is the standard browser-native SQLite route 13. |
| Fallback | Same public API (saveScore, topScores, lifetime, loadSettings, saveSettings, wipeAll) backed by localStorage; fully offline-proof. |
| Emoji + colors | Ships 🚀🛸🛰️✈️🦅👽, enemies 👾👽☄️🐙🛸, bosses 🐲👹, bullets drawn from colored glyphs (✦ ✸ ✺ •) plus per-wave palettes with box/nebula gradients, glow halos and particle bursts. |
| Performance | Fixed-dt clamp, object splicing only, single canvas context, DPR-capped rendering. |
