/* ============================================================
 * Space War — db.js
 * Persistent data stored in REAL SQLite (sql.js: SQLite compiled
 * to WebAssembly). sql.js keeps the DB in memory, so writes are
 * flushed via db.export() into localStorage; on boot it is
 * re-imported automatically.
 *
 * If the sql.js CDN can't be reached (offline), an adapter with
 * the SAME public API backed by localStorage takes over.
 * ============================================================ */
(function () {
  'use strict';

  const SQLJS_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.14.2/';
  const LS_SQLITE_BLOB = 'spacewar.db.sqlite.v1';
  const LS_LOCAL_STORE  = 'spacewar.db.local.v1';

  const state = {
    ready: false, mode: '?', db: null,
    mem: { scores: [], nextPlayer: 1, nextScore: 1, settings: {} }
  };

  const SCHEMA = `
    CREATE TABLE IF NOT EXISTS players(
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL UNIQUE COLLATE NOCASE,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS scores(
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id   INTEGER NOT NULL,
      score       INTEGER NOT NULL,
      wave        INTEGER NOT NULL,
      kills      INTEGER NOT NULL DEFAULT 0,
      best_combo  INTEGER NOT NULL DEFAULT 0,
      duration_ms INTEGER NOT NULL DEFAULT 0,
      difficulty  TEXT DEFAULT 'normal',
      character   TEXT DEFAULT '',
      theme       TEXT DEFAULT '',
      played_at   TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS meta(
      key   TEXT PRIMARY KEY,
      value TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_scores_score  ON scores(score DESC);
    CREATE INDEX IF NOT EXISTS idx_scores_player ON scores(player_id);
  `;

  /* ---------------- low-level helpers ---------------- */

  function bytesToB64(u8) {
    let s = ''; const CH = 0x8000;
    for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return btoa(s);
  }
  function b64ToBytes(b64) {
    const bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  function sqliteFlush() {
    if (!state.db) return;
    try { localStorage.setItem(LS_SQLITE_BLOB, bytesToB64(state.db.export())); } catch (e) {}
  }
  function localFlush() { try { localStorage.setItem(LS_LOCAL_STORE, JSON.stringify(state.mem)); } catch (e) {} }

  function sqRun(sql, params) { state.db.run(sql, params || []); }
  function sqAll(sql, params) {
    params = params || [];
    const stmt = state.db.prepare(sql), rows = [];
    stmt.bind(params);
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
  }

  /* ---------------- backends ---------------- */

  async function initSqlite() {
    if (typeof window.initSqlJs !== 'function') throw new Error('sql.js script missing');
    const SQL = await window.initSqlJs({ locateFile: f => SQLJS_BASE + f });
    let db = null;
    try {
      const b64 = localStorage.getItem(LS_SQLITE_BLOB);
      if (b64) db = new SQL.Database(b64ToBytes(b64));
    } catch (e) { db = null; }
    if (!db) db = new SQL.Database();
    db.run('PRAGMA foreign_keys = ON;');
    db.run(SCHEMA);
    state.db = db; state.mode = 'sqlite';
  }

  function initLocal() {
    try {
      const raw = localStorage.getItem(LS_LOCAL_STORE);
      if (raw) state.mem = Object.assign(state.mem, JSON.parse(raw));
    } catch (e) {}
    state.mode = 'local';
  }

  /* ---------------- SQL API (used only in sqlite mode) ---------------- */

  function sql_saveScore(r) {
    sqRun('INSERT OR IGNORE INTO players(name) VALUES(?);', [r.name]);
    const pid = sqAll('SELECT id FROM players WHERE name=?;', [r.name])[0].id;
    sqRun(`INSERT INTO scores(player_id,score,wave,kills,best_combo,duration_ms,difficulty,character,theme)
            VALUES(?,?,?,?,?,?,?,?,?)`,
      [pid, r.score, r.wave, r.kills, r.best_combo, r.duration_ms, r.difficulty, r.character, r.theme]);
    sqliteFlush();
    return { rank: 1 + sqAll('SELECT COUNT(*) AS c FROM scores WHERE score>?;', [r.score])[0].c };
  }
  function sql_topScores(n) {
    return sqAll(`SELECT p.name AS name, s.score, s.wave, s.kills, s.best_combo,
                         s.duration_ms, s.difficulty, s.character, s.played_at
                  FROM scores s JOIN players p ON p.id = s.player_id
                  ORDER BY s.score DESC, s.id ASC LIMIT ?;`, [n]);
  }
  function sql_lifetime() {
    const a = sqAll(`SELECT COUNT(*) games, COALESCE(SUM(kills),0) kills,
                            COALESCE(MAX(score),0)  best,
                            COALESCE(MAX(wave),0)   best_wave,
                            COALESCE(SUM(duration_ms),0) time_ms
                     FROM scores;`)[0];
    a.players = sqAll('SELECT COUNT(*) c FROM players;')[0].c;
    return a;
  }
  function sql_getSettingKeys() { const o = {}; sqAll('SELECT key,value FROM meta;').forEach(r => o[r.key] = r.value); return o; }
  function sql_putSetting(k, v) {
    sqRun('INSERT INTO meta(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value;', [k, String(v)]);
    sqliteFlush();
  }

  /* ---------------- Local fallback API (same semantics) ---------------- */

  function local_saveScore(r) {
    const row = Object.assign({ id: state.mem.nextScore++ }, r);
    state.mem.scores.push(row);
    localFlush();
    const sorted = [...state.mem.scores].sort((a, b) => b.score - a.score || a.id - b.id);
    return { rank: sorted.findIndex(x => x.id === row.id) + 1 };
  }
  function local_topScores(n) {
    return [...state.mem.scores].sort((a, b) => b.score - a.score || a.id - b.id).slice(0, n);
  }
  function local_lifetime() {
    const s = state.mem.scores;
    return {
      games: s.length,
      kills: s.reduce((a, r) => a + r.kills, 0),
      best: s.reduce((a, r) => Math.max(a, r.score), 0),
      best_wave: s.reduce((a, r) => Math.max(a, r.wave), 0),
      time_ms: s.reduce((a, r) => a + r.duration_ms, 0),
      players: new Set(s.map(r => r.name.toLowerCase())).size
    };
  }
  function local_putSetting(k, v) { state.mem.settings[k] = String(v); localFlush(); }

  /* ---------------- public API ---------------- */

  async function init() {
    if (state.ready) return state;
    try { await initSqlite(); } catch (e) { initLocal(); }
    state.ready = true;
    console.log('[SpaceWar] DB backend:', state.mode === 'sqlite' ? 'SQLite (sql.js)' : 'localStorage fallback');
    if (state.mode === 'sqlite') {
      console.log('[SpaceWar] sanity query:', sqAll('SELECT COUNT(*) AS rows FROM scores;'));
    }
    return state;
  }
  const backendName = () => state.mode === 'sqlite' ? 'SQLITE · sql.js' : 'LOCAL FALLBACK';

  async function saveScore(r) {
    await init();
    return state.mode === 'sqlite' ? sql_saveScore(r) : local_saveScore(r);
  }
  async function topScores(n = 10) {
    await init();
    return state.mode === 'sqlite' ? sql_topScores(n) : local_topScores(n);
  }
  async function lifetime() {
    await init();
    return state.mode === 'sqlite' ? sql_lifetime() : local_lifetime();
  }
  async function loadSettings() {
    await init();
    return state.mode === 'sqlite' ? sql_getSettingKeys() : Object.assign({}, state.mem.settings);
  }
  async function saveSetting(k, v) {
    await init();
    state.mode === 'sqlite' ? sql_putSetting(k, v) : local_putSetting(k, v);
  }
  async function saveSettings(obj) { for (const k in obj) await saveSetting(k, obj[k]); }
  async function wipeAll() {
    await init();
    if (state.mode === 'sqlite') {
      state.db.run('BEGIN; DELETE FROM scores; DELETE FROM players; COMMIT;');
      sqliteFlush();
    } else {
      state.mem = { scores: [], nextPlayer: 1, nextScore: 1, settings: {} };
      localFlush();
    }
  }

  window.SpaceWarDB = { init, saveScore, topScores, lifetime, loadSettings, saveSetting, saveSettings, wipeAll, backendName };
})();

