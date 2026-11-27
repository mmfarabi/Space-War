# 🚀 Space War

A fast-paced, device-responsive browser space shooter built exclusively with **HTML5**, **CSS3**, **JavaScript**, and **JSON** (`db.json` data storage)—no frameworks, external images, or audio files required.

Battle through **100 Cosmic Waves** across **10 color-themed sectors**, unlock **6 emoji starfighters**, upgrade your ship systems, and defeat **100 unique emoji bosses**.

---

## ✨ Features

- **100 Waves & 100 Unique Bosses:** Every single wave (1–100) ends with a unique named boss featuring its own emoji avatar, neon color palette, movement behavior, attack pattern, lore entry, and enraged phase below 45% HP.
- **10 Cosmic Sectors:** Dynamic space gradients, nebula atmospheres, and color themes shift every 10 waves.
- **6 Playable Starfighter Characters:**
  - 🚀 **Nova Striker** — Balanced twin-laser fighter
  - 🌠 **Solar Comet** — Wide 3–5 way plasma spread
  - 🦋 **Cyber Morpho** — High-speed interceptor with piercing bolts
  - 🐬 **Aqua Viper** — Dual blasters + homing bio-torpedoes
  - 🛡️ **Aegis Titan** — Heavy armor + cryo-slowing shells
  - 🦚 **Cosmic Phoenix** — Prismatic multi-beam storm
- **Galactic Hangar & Upgrades:** Spend earned `💎` Star Credits to upgrade Weapon Power, Fire Rate, Hull Armor, Shield Core, Credit Magnet, and Mega Bomb capacity.
- **100-Wave Sector Map & Boss Codex:** Replay any unlocked wave and track defeated bosses (`0/100` to `100/100`) with full color swatches and lore.
- **Pure Web Audio Synthesizer:** Built-in procedural sound effects for lasers, hits, explosions, power-ups, boss sirens, and victory fanfares.
- **Device Responsive Design:**
  - **Desktop:** 3-column arcade layout with live telemetry sidebars, Top 5 Leaderboard, and keyboard/mouse controls.
  - **Mobile & Tablet:** Full-viewport adaptive `3:4` canvas, 1:1 relative touch-drag steering (your finger never obscures the ship), bottom thumb controls (`💣 BOMB`, `⚡ AUTO-FIRE`, `🔥 FIRE`), and a slide-out command drawer.

---

## 📁 Project Structure

```text
space-war/
├── index.html   # Semantic HTML5 layout, HUD, overlays, and modals
├── style.css    # Responsive neon glassmorphism UI and mobile styles
├── game.js      # Canvas game engine, 100 bosses, Web Audio SFX, and db.json store
└── README.md    # Documentation

*(You do **not** need to create a `db.json` file manually—the game initializes its JSON database automatically on launch.)*

---

## ▶️ How to Run

### Option 1: Open Directly in Browser
Double-click `index.html` (or open it via `File -> Open File...`) in any modern browser (Chrome, Edge, Firefox, Safari, mobile browsers).

### Option 2: Run with a Local Static Server (Recommended)
Serving over `http://localhost` enables full browser file APIs (Origin Private File System `db.json` and direct physical `db.json` disk linking in Chromium browsers):

```bash
# Using Python 3
python3 -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

---

## 🎮 Controls

| Action | Desktop (Keyboard / Mouse) | Mobile / Tablet (Touch) |
| :--- | :--- | :--- |
| **Move Ship** | `W A S D` or `Arrow Keys` or Click + Drag on Canvas | Drag anywhere on the game canvas |
| **Fire Weapons** | Auto-Fire (`ON` by default) or hold `Space` / `Z` | Auto-Fire (`ON` by default) or hold `🔥 FIRE` |
| **Mega Bomb** | `B`, `X`, or `Shift` | Tap `💣 BOMB` button |
| **Pause / Resume** | `P` or `Esc` | Tap `⏸️` in Top HUD |

---

## 🌌 10 Cosmic Sectors (Waves 1–100)

| Sector | Waves | Theme | Sector Titan Boss |
| :--- | :--- | :--- | :--- |
| **Sector 1** | 1–10 | Neon Orbit | 👾 Pixel Overlord |
| **Sector 2** | 11–20 | Crimson Asteroid Belt | 👹 Oni Warlord |
| **Sector 3** | 21–30 | Toxic Nebula | 👺 Goblin Mech-Duke |
| **Sector 4** | 31–40 | Abyssal Deep Space | 🐲 Abyssal Sea-Wyrm |
| **Sector 5** | 41–50 | Frozen Void | 👸 Ice Queen Astra |
| **Sector 6** | 51–60 | Cyber-Grid Matrix | 🧠 Omega Cortex |
| **Sector 7** | 61–70 | Phantom Rift | 🧛 Baron Nocturne |
| **Sector 8** | 71–80 | Solar Pantheon | 🐉 Aurelius Sun-Dragon |
| **Sector 9** | 81–90 | Nuclear Chaos | 👽 Xeno Imperator |
| **Sector 10** | 91–100 | Cosmic Singularity | 👑 Omega Singularity *(Final Boss)* |

---

## 💾 `db.json` Data Persistence

Because **Space War** runs strictly client-side with no backend server, browser security sandboxes prevent web pages from silently writing visible files into your local project folder on page load. Instead, `SpaceWarDB` handles `db.json` across three layers:

1. **Automatic Browser JSON Store (`localStorage`):** Created automatically on launch under the key `space_war_db_json`, preserving credits, unlocked waves, ships, upgrades, settings, Boss Codex entries, and leaderboard scores across refreshes.
2. **Automatic OPFS `db.json` (on `localhost` / HTTPS):** Automatically creates and writes a real `db.json` file inside the browser's Origin Private File System (`navigator.storage.getDirectory()`).
3. **Physical `db.json` File Sync / Export / Import:** Inside **💾 `db.json` Storage**:
   - **Save / Link `db.json` on Disk:** Uses the File System Access API (`showSaveFilePicker`) in supported browsers so all subsequent auto-saves write directly to a physical `db.json` file on your drive.
   - **Download `db.json`:** Exports your live JSON database as `db.json`.
   - **Import `db.json`:** Restores progress from any saved `db.json` file.

### `db.json` Schema

```json
{
  "meta": {
    "gameName": "Space War",
    "version": "1.0.0",
    "storageFile": "db.json",
    "createdAt": "2026-11-28T00:00:00.000Z",
    "updatedAt": "2026-11-28T00:00:00.000Z"
  },
  "player": {
    "pilotName": "Commander",
    "credits": 150,
    "highScore": 0,
    "totalScore": 0,
    "totalKills": 0,
    "totalBossesDefeated": 0,
    "highestLevelUnlocked": 1,
    "completedLevels": [],
    "selectedShip": "nova",
    "unlockedShips": ["nova", "solar"]
  },
  "upgrades": {
    "weapon": 1,
    "fireRate": 1,
    "hull": 1,
    "shield": 1,
    "magnet": 1,
    "bombs": 2
  },
  "bossCodex": {
    "defeatedIds": []
  },
  "settings": {
    "sound": true,
    "autoFire": true,
    "screenShake": true,
    "particles": "high"
  },
  "leaderboard": []
}
```
```
