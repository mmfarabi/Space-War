# 🚀 SPACE WAR — Emoji Arcade Shooter

A neon, browser-native vertical space shooter built with plain **HTML + CSS + JavaScript + JSON**.
Clear **100 levels**, and every level contains exactly **one unique Boss**. No server, framework, package manager, or network required.

---

## 1. How to run

You have two easy options:

### Option A — Just open it
1. Save the four files in one folder:
   ```
   space-war/
   ├── index.html
   ├── style.css
   ├── game.js
   └── README.md
   ```
2. Double-click **`index.html`** (or drag it into any modern browser).

That’s it. The game runs entirely offline.

### Option B — Local static server (recommended on mobile testing)
```bash
cd space-war
python3 -m http.server 8080
# or:  npx serve .
```
Then open `http://localhost:8080` (or your LAN IP from your phone).

**Supported:** Chrome / Edge / Firefox / Safari (last 2 versions), Windows, macOS, Android, iOS.

---

## 2. Controls

| Platform | Move | Fire | Pause | Mute |
|---|---|---|---|---|
| Keyboard | Arrows / WASD | Space bar (or AUTO-FIRE) | `P` or `Esc` | `M` |
| Touch | Drag anywhere on the screen | Auto-fire (configurable) | ⏸ button | 🔊 button |

---

## 3. Goal & levels

- There are **100 levels**. Each level has **one Boss**.
- Waves of smaller enemies escort the Boss.
- Defeat the level’s Boss to advance.
- Every Boss is **unique**: generated name (`20 titles × 5 classes = 100` combinations), deterministic colour, tier (1–5), size, and attack rotation.
- Boss attack patterns include: radial bursts, aimed spreads, spirals, bullet “walls” with a safe gap, reinforcement summons, and orange blossom flowers.
- Bosses become **enraged below 35% HP**, attacking faster.
- Die and the mission ends; beat level 100 and the galaxy is saved. 🏆

**Character roster**

| Emoji | Pilot | Role |
|---|---|---|
| 🚀 | ROCKETEER | Balanced all-rounder |
| 🛸 | DISC RACER | Very fast, delicate |
| ✈️ | SKY ACE | Steady rhythm gunner |
| 🦅 | NEON FALCON | Slow, heavy damage |
| 👨‍🚀 | COMMANDER | Calm and forgiving |
| 🤖 | CHROME BOT | Hyper-rapid swarm shots |

**Power-ups**

| Emoji | Effect |
|---|---|
| ⚡ | Rapid Fire (8 s) |
| 🔱 | Triple Shot (8 s) |
| 🎯 | Piercing Rounds (8 s) |
| 🛡️ | Shield (absorbs one hit, 12 s) |
| ❤️ | Hull Repair (+1 life, max 5) |
| 💣 | Nova Bomb (clears the screen, damages Boss) |
| ⭐ | Double Score (8 s) |

**Combo:** consecutive kills build a multiplier up to **×9**. It decays after ~3 s without a kill.

**Themes:** CYBER CYAN, SOLAR FLARE, TOXIC BLOOM, ULTRAVIOLET, CRIMSON NOVA. *(Spectrum removed.)*

**Difficulties:** LITE, CADET, ACE, NIGHTMARE — they change enemy HP / speed / fire rate and score bonus.

---

## 4. About `db.json` — local JSON storage

Because browsers cannot write arbitrary files to disk, the game keeps its complete database as a JSON document in the **`localStorage` key literally named `db.json`**. It is created automatically the first time you launch `index.html`.

Structure:

```json
{
  "app": "Space War",
  "format": "space-war/db-json",
  "version": 1,
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z",
  "settings": { "name": "ACE", "char": 0, "theme": 0, "diff": 1,
                "sound": true, "autoFire": true, "shake": true },
  "scores":   [ { "name":"ACE", "score":12345, "level":7, "kills":81,
                  "combo":26, "diff":1, "duration":212, "date":"..." } ],
  "lifetime": { "games":17, "kills":1320, "best":98765, "wins":2, "lastLevel":64 }
}
```

Use the buttons on the main menu to manage it:

- **⬇ EXPORT** → downloads a real file named `db.json`.
- **⬆ IMPORT** → choose a previously exported `db.json` to restore settings, leaderboard and lifetime stats.
- **🗑 WIPE** → deletes everything (with confirmation).

Everything stays on your device. No ads, no tracking, no uploads.

---

## 5. File map & how to tinker

| File | What it does |
|---|---|
| `index.html` | Layout: canvas, HUD, menu, overlays. |
| `style.css` | Neon UI, animations, responsive rules, safe-area handling. |
| `game.js` | All logic: JSON DB (`db.json`), audio, input, entities, 100-level director, rendering loop. |

Handy knobs near the top of `game.js`:

```js
CHARS        // pilots: speed / rate / dmg
THEMES       // palettes (five)
DIFFS        // hp / speed / fire / score multipliers
BOSS_TITLES, BOSS_NOUNS, BOSS_EMOJI   // used to generate 100 unique bosses
bossSpec(level)                       // HP, radius, tier, colour of the boss at that level
levelPlan(n)                          // trash quota, spawn interval, mix of enemy types
POWER_META                              // power-up emoji, label, duration
```

---

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| Nothing moves | Make sure `game.js` sits next to `index.html`. |
| Touch feels “sticky” | Use drag-to-steer (do not tap); ensure the page isn’t zoomed. |
| No sound | Audio starts after your first click/keypress (browser autoplay policy); check the 🔊 button and `M`. |
| Data lost after “clear site data” | Export `db.json` from the menu to keep a backup. |
| High-DPI blur | The engine already clamps `devicePixelRatio`; resize once after rotating the device. |

---

**Fly safe, pilot.** 🌌

