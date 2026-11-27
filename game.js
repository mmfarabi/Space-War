'use strict';
/* ==========================================================================
   SPACE WAR — game.js  (single-file engine)
   --------------------------------------------------------------------------
   · Pure HTML5 Canvas + vanilla JavaScript. No frameworks, no network.
   · Persistent pure-JSON database exposed under the localStorage key
     literally named  "db.json"  (created automatically on first launch).
     A real file named db.json can be exported / imported from the menu.
   · 100 levels, ONE unique boss per level (unique name + colour + behaviour).
   ========================================================================== */

(function () {

/* ============================ tiny helpers ============================ */
const $      = id => document.getElementById(id);
const clamp  = (v,a,b) => v < a ? a : v > b ? b : v;
const rnd    = (a=1,b) => b === undefined ? Math.random()*a : a + Math.random()*(b-a);
const irnd   = (a,b) => Math.floor(rnd(a,b+1));
const pick   = arr => arr[Math.floor(Math.random()*arr.length)];
const dist2  = (a,b) => { const dx=a.x-b.x, dy=a.y-b.y; return dx*dx+dy*dy; };
const TAU    = Math.PI*2;
const fmtInt = n => Number(n||0).toLocaleString('en-US');
const fmtTime = s => {
  s = Math.max(0, Math.floor(s));
  const m = Math.floor(s/60), r = s%60;
  return m + ':' + String(r).padStart(2,'0');
};

/* ============================ static content ============================ */

/* ----- playable characters (6) ----- */
const CHARS = [
  { e:'🚀', name:'ROCKETEER',   desc:'Balanced all-rounder',        speed:430, rate:150, dmg:1 },
  { e:'🛸', name:'DISC RACER',  desc:'Very fast · delicate',       speed:545, rate:175, dmg:1 },
  { e:'✈️', name:'SKY ACE',     desc:'Steady rhythm gunner',       speed:450, rate:115, dmg:1 },
  { e:'🦅', name:'NEON FALCON', desc:'Slow · heavy damage',        speed:385, rate:215, dmg:2 },
  { e:'👨‍🚀', name:'COMMANDER',   desc:'Calm · forgiving',           speed:365, rate:150, dmg:1 },
  { e:'🤖', name:'CHROME BOT',  desc:'Hyper rapid swarm shots',    speed:435, rate:78,  dmg:1 }
];

/* ----- colour themes (Spectrum removed on request) ----- */
const THEMES = [
  { name:'CYBER CYAN',   acc:'#22e6ff', acc2:'#ff2bd6', good:'#7bf1a8', bad:'#ff5d7a' },
  { name:'SOLAR FLARE',  acc:'#ffb300', acc2:'#ff4e3e', good:'#ffd166', bad:'#ff3d5e' },
  { name:'TOXIC BLOOM',  acc:'#7bf1a8', acc2:'#d4f73e', good:'#a7ffb0', bad:'#ff7ad9' },
  { name:'ULTRAVIOLET',  acc:'#a06bff', acc2:'#4e7bff', good:'#6bffc9', bad:'#ff5da8' },
  { name:'CRIMSON NOVA', acc:'#ff5d7a', acc2:'#ff9a3d', good:'#ffc46b', bad:'#ff4e6a' }
];

/* ----- difficulties ----- */
const DIFFS = [
  { n:'LITE',      icon:'🌗', hp:0.70, spd:0.85, fire:0.85, score:0.80 },
  { n:'CADET',     icon:'🚀', hp:1.00, spd:1.00, fire:1.00, score:1.00 },
  { n:'ACE',       icon:'🔥', hp:1.35, spd:1.15, fire:1.25, score:1.25 },
  { n:'NIGHTMARE', icon:'💀', hp:1.85, spd:1.30, fire:1.45, score:1.50 }
];

/* ----- normal enemy archetypes ----- */
const FOES = {
  grunt:{ e:'👾', r:22, score:100, hp:w=>2+Math.floor(w*0.55), spd:80,  fire:1.8, min:1 },
  diver:{ e:'👽', r:20, score:150, hp:w=>3+Math.floor(w*0.45), spd:70,  fire:0,   min:2 },
  comet:{ e:'☄️', r:18, score:80,  hp:w=>2+Math.floor(w*0.30), spd:130, fire:0,   min:3 },
  octo: { e:'🐙', r:28, score:300, hp:w=>8+Math.floor(w*1.20), spd:42,  fire:2.6, min:4 },
  ship: { e:'🛸', r:24, score:250, hp:w=>6+Math.floor(w*0.90), spd:95,  fire:2.2, min:6 },
  mini: { e:'🐙', r:12, score:50,  hp:()=>1,                    spd:215, fire:0,   min:0 }
};

/* ----- 100 UNIQUE bosses ----- */
/* 20 titles x 5 nouns  => 100 distinct combinations */
const BOSS_TITLES = [
  'VOID','CRIMSON','NEON','PLASMA','GRAVE','ASTRAL','FROZEN','IRON','PHANTOM','TURBO',
  'SHADOW','SOLAR','LUNAR','QUASAR','OMEGA','CHAOS','SPECTRE','TITANIC','COSMIC','DIVINE'
];
const BOSS_NOUNS = ['WYRM','REAPER','OVERLORD','SERAPH','DEVOURER'];
const BOSS_EMOJI  = [
  '🐲','👹','🛸','🦂','🕷️','🐙','🦑','🧟','🤖','💀',
  '🦈','🦖','🐍','🪲','🦠','👁️','🌋','⚡'
];
const BOSS_EXTRA  = ['☠️','🌀','💢','🔥','❄️','✨','🌩️','🔱'];

/** Unique, deterministic boss specification for a given level (1..100). */
function bossSpec(level){
  const i       = level - 1;
  const tier    = Math.ceil(level/20);                      // 1..5
  const title   = BOSS_TITLES[i % 20];
  const noun    = BOSS_NOUNS[Math.floor(i / 20)];
  const name    = title + ' ' + noun;
  const e1      = BOSS_EMOJI[i % BOSS_EMOJI.length];
  const e2      = BOSS_EXTRA[(i * 5 + 3) % BOSS_EXTRA.length];
  const hue     = (i * 37 + 20) % 360;
  const crc     = DIFFS[G.settings.diff];
  const hp      = Math.round((30 + level*8 + Math.pow(level,1.35) * 2.2) *
                             crc.hp * (1 + (tier-1)*0.18));
  return {
    level, i, tier, name, emoji:tier >= 3 ? (e1 + e2) : e1,
    hue, r:clamp(30 + tier*4 + level*0.08, 34, 54),
    hp, max:hp,
    score: 1500 + level*25
  };
}

const POWER_META = {
  rapid : { e:'⚡', name:'RAPID FIRE',   dur:8  },
  triple: { e:'🔱', name:'TRIPLE SHOT',  dur:8  },
  pierce: { e:'🎯', name:'PIERCING',     dur:8  },
  shield: { e:'🛡️', name:'SHIELD',       dur:12 },
  heart : { e:'❤️', name:'HULL REPAIR',  dur:0  },
  bomb  : { e:'💣', name:'NOVA BOMB',    dur:0  },
  star  : { e:'⭐', name:'DOUBLE SCORE', dur:8  }
};
const POWER_KEYS = Object.keys(POWER_META);

/* ============================ DOM refs ============================ */
const canvas = $('game');
const ctx    = canvas.getContext('2d');

const el = {};
[
  'hud','hudScore','hudBest','hudWave','hudCombo','comboN','hudLives',
  'btnSound','btnPause','bossWrap','bossName','bossFill','hudPowers','banner',
  'menu','pilotName','charGrid','themeRow','diffRow',
  'optSound','optAuto','optShake',
  'mStatGames','mStatKills','mStatBest','preview','prevChar','prevName','prevDesc',
  'btnStart','btnScores','btnHow','storageBadge','btnExport','btnImport','importFile','btnWipe',
  'scores','scoreTableWrap','scoreLifetime','btnScoresBack',
  'howto','btnHowBack',
  'pauseMenu','btnResume','btnRestart','btnQuit',
  'gameover','goTitle','goName','goScore','goRankLine',
  'goWave','goKills','goCombo','goTime','goDiff','goWins','btnRetry','btnMenu','toast'
].forEach(id => el[id.replace(/\./g,'')] = $(id));

const OVERLAYS = [el.menu, el.scores, el.howto, el.pauseMenu, el.gameover];

/* ============================ global state ============================ */
const G = {
  state:'menu',            // menu | playing | paused | gameover
  W:0, H:0, dpr:1,
  time:0, last:performance.now(),
  level:1, score:0, best:0, kills:0,
  combo:0, comboTimer:0, maxCombo:1,
  lives:3, alive:true,

  player:null,
  bullets:[], ebullets:[], enemies:[], powers:[], parts:[], texts:[],

  lv:null,                 // current level plan
  boss:null,
  clearT:0,
  victory:false,
  shake:0, flash:0, flashColor:'#ffffff',
  pausedFrom:'playing',

  settings:null,
  pal:THEMES[0],
  stars:[], blobs:[]
};

/* ============================ JSON DATABASE ============================
   Browser JS cannot write directly into the filesystem, so the local
   database is persisted under the localStorage key literally called
   "db.json". Its value IS the JSON document — export it from the menu to
   obtain an actual db.json file on disk, or import one back.
   --------------------------------------------------------------------- */
const DB_KEY = 'db.json';

function makeDB(){
  const now = new Date().toISOString();
  return {
    app:'Space War',
    format:'space-war/db-json',
    version:1,
    createdAt:now,
    updatedAt:now,
    settings:{ name:'ACE', char:0, theme:0, diff:1, sound:true, autoFire:true, shake:true },
    scores:[],
    lifetime:{ games:0, kills:0, best:0, wins:0, lastLevel:0 }
  };
}
let DB = null;

function sanitizeSettings(s){
  if (!s || typeof s !== 'object') s = {};
  const d = makeDB().settings;
  return {
    name:   typeof s.name === 'string' && s.name.trim()
              ? s.name.toUpperCase().replace(/[^A-Z0-9 _\-]/g,'').slice(0,12) || d.name
              : d.name,
    char:   clamp(parseInt(s.char,10)||0, 0, CHARS.length-1),
    theme:  clamp(parseInt(s.theme,10)||0, 0, THEMES.length-1),
    diff:   clamp(parseInt(s.diff,10)||0, 0, DIFFS.length-1),
    sound:  s.sound !== false,
    autoFire:s.autoFire !== false,
    shake:  s.shake !== false
  };
}
function loadDB(){
  let raw = null;
  try { raw = localStorage.getItem(DB_KEY); } catch(_) {}
  if (raw){
    try {
      const parsed = JSON.parse(raw);
      DB = Object.assign(makeDB(), parsed || {});
      DB.settings = sanitizeSettings(parsed.settings);
      DB.scores    = Array.isArray(parsed.scores) ? parsed.scores.slice(0,50) : [];
      DB.lifetime  = Object.assign(makeDB().lifetime, parsed.lifetime||{});
    } catch(_) { DB = makeDB(); }
  } else {
    DB = makeDB();
    persistDB(true);                       // <-- creates db.json on first launch
  }
  G.settings = sanitizeSettings(DB.settings);
  G.best     = DB.lifetime.best|0;
  applyTheme(G.settings.theme, false);
}

function persistDB(immediate){
  if (!DB) return;
  DB.updatedAt = new Date().toISOString();
  try { localStorage.setItem(DB_KEY, JSON.stringify(DB)); } catch(_) {}
  updateStorageBadge();
}

function updateStorageBadge(){
  const d = DIFFS[G.settings.diff];
  el.storageBadge.textContent =
    'DATA: db.json · saved ' + new Date(DB.updatedAt).toLocaleTimeString('en-GB') +
    ' · ' + d.n + ' · ' + DB.scores.length + ' records';
}

function toast(msg){
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(()=>el.toast.classList.add('hidden'), 1800);
}

function addScore(row){
  const entry = Object.assign({
    date:new Date().toISOString(),
    name:G.settings.name,
    score:Math.round(G.score),
    level:G.level,
    kills:G.kills,
    combo:G.maxCombo,
    diff:G.settings.diff,
    duration:Math.round(G.time)
  }, row || {});

  DB.scores.push(entry);
  DB.scores.sort((a,b)=> (b.score-a.score) || (new Date(a.date)-new Date(b.date)));
  DB.scores = DB.scores.slice(0,50);
  const rank = DB.scores.indexOf(entry) + 1;
  persistDB();
  return rank;
}

function updateLifetime(){
  DB.lifetime.games++;
  DB.lifetime.kills += G.kills;
  DB.lifetime.best   = Math.max(DB.lifetime.best|0, Math.round(G.score));
  DB.lifetime.lastLevel = Math.max(DB.lifetime.lastLevel|0, G.level);
  if (G.victory) DB.lifetime.wins++;
  G.best = Math.max(G.best, DB.lifetime.best|0);
  persistDB();
}

function renderMenuStats(){
  el.mStatGames.textContent = fmtInt(DB.lifetime.games);
  el.mStatKills.textContent = fmtInt(DB.lifetime.kills);
  el.mStatBest.textContent  = fmtInt(DB.lifetime.best);
}

function exportDB(){
  try {
    const blob = new Blob([JSON.stringify(DB,null,2)], {type:'application/json'});
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'db.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 800);
    toast('db.json exported.');
  } catch(_) { toast('Export failed — browser blocked the download.'); }
}

function importDB(file){
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      if (!data || typeof data !== 'object' ||
          !Array.isArray(data.scores)) throw new Error('bad format');
      DB = Object.assign(makeDB(), data);
      DB.settings = sanitizeSettings(data.settings);
      DB.scores   = data.scores.slice(0,50);
      DB.lifetime = Object.assign(makeDB().lifetime, data.lifetime||{});
      G.settings  = sanitizeSettings(DB.settings);
      G.best      = DB.lifetime.best|0;
      applyTheme(G.settings.theme,false);
      syncMenuFromSettings();
      renderMenuStats();
      updateStorageBadge();
      persistDB(true);
      toast('db.json imported successfully.');
    } catch(_) { toast('Import failed — not a valid db.json file.'); }
  };
  reader.onerror = () => toast('Could not read that file.');
  reader.readAsText(file);
}

function wipeDB(){
  const ok = window.confirm('Delete ALL local Space War data? This cannot be undone.');
  if (!ok) return;
  DB = makeDB();
  G.settings = sanitizeSettings(DB.settings);
  G.best = 0;
  persistDB(true);
  applyTheme(G.settings.theme,false);
  syncMenuFromSettings();
  renderMenuStats();
  toast('Local database wiped.');
}

/* ============================ procedural audio ============================ */
const SFX = (() => {
  let ac = null, master = null, enabled = true, lastShoot = 0;
  function ensure(){
    if (!ac){
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = 0.35;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume().catch(()=>{});
    return true;
  }
  function tone(freq, dur, type='square', vol=0.2, slideTo=null, delay=0){
    if (!enabled || !ensure()) return;
    const t0 = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq,t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo), t0+dur);
    g.gain.setValueAtTime(vol,t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0+dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0+dur+0.02);
  }
  function noise(dur=0.25, vol=0.25, freq=900){
    if (!enabled || !ensure()) return;
    const n = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1,n,ac.sampleRate);
    const ch  = buf.getChannelData(0);
    for (let i=0;i<n;i++) ch[i] = (Math.random()*2-1) * (1 - i/n);
    const src = ac.createBufferSource(); src.buffer = buf;
    const fl  = ac.createBiquadFilter(); fl.type='lowpass'; fl.frequency.value=freq;
    const g   = ac.createGain(); g.gain.value = vol;
    src.connect(fl); fl.connect(g); g.connect(master); src.start();
  }
  return {
    unlock(){ ensure(); },
    setEnabled(v){
      enabled = !!v;
      if (master) master.gain.value = enabled ? 0.35 : 0;
    },
    get enabled(){ return enabled; },
    shoot(){
      const now = performance.now();
      if (now - lastShoot < 42) return;         // rate-limit
      lastShoot = now;
      tone(irnd(660,880), 0.06, 'square', 0.055, 220);
    },
    boom(big=false){ noise(big?0.5:0.22, big?0.35:0.18, big?420:900); if(big) tone(90,0.35,'sine',0.3,40); },
    hit(){ tone(180,0.06,'triangle',0.12,80); },
    hurt(){ tone(220,0.35,'sawtooth',0.28,60); noise(0.2,0.2,600); },
    power(){ [523,659,784,1046].forEach((f,i)=>tone(f,0.08,'triangle',0.14,null,i*0.06)); },
    warn(){ for(let i=0;i<3;i++){ tone(110,0.16,'sawtooth',0.22); tone(165,0.16,'sawtooth',0.18,null,i*0.18);} },
    clear(){ [523,659,784,1046,1318].forEach((f,i)=>tone(f,0.1,'triangle',0.16,null,i*0.07)); },
    over(){ [392,330,262,196].forEach((f,i)=>tone(f,0.22,'sawtooth',0.18,null,i*0.16)); },
    ui(){ tone(440,0.05,'sine',0.1,660); }
  };
})();

/* ============================ visual setup ============================ */
function resize(){
  G.dpr = clamp(window.devicePixelRatio||1, 1, 2);
  G.W = window.innerWidth;
  G.H = window.innerHeight;
  canvas.width  = Math.floor(G.W * G.dpr);
  canvas.height = Math.floor(G.H * G.dpr);
  canvas.style.width  = G.W + 'px';
  canvas.style.height = G.H + 'px';
  genSky();
  if (G.player){
    G.player.x = clamp(G.player.x, 20, G.W-20);
    G.player.y = clamp(G.player.y, G.H*0.2, G.H-60);
  }
}

function genSky(){
  const density = clamp(G.W*G.H/(1280*720), 0.5, 2.2);
  const st      = clamp(Math.round(190 * density), 60, 420);
  const bl      = clamp(Math.round(5 * density), 3, 8);

  G.stars = Array.from({length:st}, () => ({
    x: Math.random()*G.W, y:Math.random()*G.H,
    z: rnd(0.35,1), r: rnd(0.6,2.2)*0.9, tw: rnd(TAU), ts:rnd(1.4,3.2)
  }));

  const hueA = THEMES[G.settings.theme].name === 'CYBER CYAN' ? 230 : null; // palette driven
  const base = G.pal ? 210 : 230;
  G.blobs = Array.from({length:bl}, (_,i)=>{
    const col = (i%2===0) ? (G.pal.acc||'#22e6ff') : (G.pal.acc2||'#ff2bd6');
    return {
      x: Math.random()*G.W, y: Math.random()*G.H,
      r: rnd(140, Math.max(220, Math.min(G.W,G.H)*0.42)),
      col, a: rnd(0.05,0.11), drift: rnd(0.05,0.16), ph: rnd(TAU)
    };
  });
  void hueA; void base;
}

function applyTheme(idx, persist=true){
  idx = clamp(idx,0,THEMES.length-1);
  const t = THEMES[idx];
  G.pal = t;
  G.settings.theme = idx;
  const rs = hexRGB(t.acc), rs2 = hexRGB(t.acc2);
  const root = document.documentElement.style;
  root.setProperty('--acc',  t.acc);
  root.setProperty('--acc2', t.acc2);
  root.setProperty('--good', t.good);
  root.setProperty('--bad',  t.bad);
  root.setProperty('--acc-R', rs.r); root.setProperty('--acc-G', rs.g); root.setProperty('--acc-B', rs.b);
  root.setProperty('--acc2-R', rs2.r); root.setProperty('--acc2-G', rs2.g); root.setProperty('--acc2-B', rs2.b);
  if (persist){
    DB.settings.theme = idx;
    persistDB();
  }
}
function hexRGB(h){
  h = h.replace('#','');
  if (h.length===3) h = h.split('').map(c=>c+c).join('');
  return { r:parseInt(h.slice(0,2),16)||0, g:parseInt(h.slice(2,4),16)||0, b:parseInt(h.slice(4,6),16)||0 };
}

/* ============================ menu building ============================ */
function buildMenu(){
  /* characters */
  el.charGrid.innerHTML = '';
  CHARS.forEach((c,i)=>{
    const b = document.createElement('button');
    b.type='button'; b.className='char-card'; b.dataset.i=i;
    b.setAttribute('aria-label', c.name + ' — ' + c.desc);
    const bars = [['SPD',c.speed/600],['ROF',1-c.rate/260+0.18],['DMG',c.dmg/2]]
      .map(([n,v])=>'<i title="'+n+'" style="width:'+Math.round(clamp(v,0.08,1)*100)+'%"></i>').join('');
    b.innerHTML = '<div class="char-sigil">'+c.e+'</div>'+
                  '<div class="char-name">'+c.name+'</div>'+
                  '<div class="char-bars">'+bars+'</div>';
    b.addEventListener('click', ()=>{ G.settings.char=i; DB.settings.char=i; persistDB(); syncMenuFromSettings(); SFX.ui(); });
    el.charGrid.appendChild(b);
  });

  /* themes */
  el.themeRow.innerHTML = '';
  THEMES.forEach((t,i)=>{
    const b=document.createElement('button');
    b.type='button'; b.className='theme-dot'; b.dataset.i=i;
    b.style.setProperty('--a', t.acc); b.style.setProperty('--b', t.acc); b.style.setProperty('--a2', t.acc2); b.style.setProperty('--g', t.good);
    b.title=t.name; b.setAttribute('aria-label','Theme '+t.name);
    b.innerHTML='<em>'+(i+1)+'</em>';
    b.addEventListener('click', ()=>{ applyTheme(i); syncMenuFromSettings(); genSky(); SFX.ui(); });
    el.themeRow.appendChild(b);
  });

  /* difficulty */
  el.diffRow.innerHTML='';
  DIFFS.forEach((d,i)=>{
    const b=document.createElement('button');
    b.type='button'; b.className='diff-btn'; b.dataset.i=i;
    b.innerHTML='<span style="font-size:20px">'+d.icon+'</span><b>'+d.n+'</b>';
    b.addEventListener('click', ()=>{ G.settings.diff=i; DB.settings.diff=i; persistDB(); syncMenuFromSettings(); SFX.ui(); });
    el.diffRow.appendChild(b);
  });

  /* toggles */
  bindToggle(el.optSound, 'sound',  v=>SFX.setEnabled(v));
  bindToggle(el.optAuto,  'autoFire');
  bindToggle(el.optShake, 'shake');

  el.pilotName.value = G.settings.name;
  el.hudBest.textContent = fmtInt(G.best);
  syncMenuFromSettings();
  renderMenuStats();
  updateStorageBadge();

  /* ambient css stars (menu backdrop) */
  const wrap=$('stars-css'); wrap.innerHTML='';
  for (let i=0;i<70;i++){
    const s=document.createElement('span');
    const sz=rnd(1,2.4);
    s.style.left = rnd(100)+'vw';
    s.style.top  = rnd(100)+'vh';
    s.style.width=s.style.height=sz+'px';
    s.style.animationDelay = rnd(3)+'s';
    wrap.appendChild(s);
  }
}
function bindToggle(btn,key,after){
  btn.addEventListener('click', ()=>{
    G.settings[key] = !G.settings[key];
    DB.settings[key] = G.settings[key];
    persistDB();
    syncMenuFromSettings();
    SFX.ui();
    if (after) after(G.settings[key]);
  });
}
function syncMenuFromSettings(){
  [...el.charGrid.children].forEach((b,i)=>b.classList.toggle('sel', i===G.settings.char));
  [...el.themeRow.children].forEach((b,i)=>b.classList.toggle('sel', i===G.settings.theme));
  [...el.diffRow.children].forEach((b,i)=>b.classList.toggle('sel', i===G.settings.diff));
  el.optSound.setAttribute('aria-pressed', G.settings.sound?'true':'false');
  el.optAuto.setAttribute('aria-pressed',  G.settings.autoFire?'true':'false');
  el.optShake.setAttribute('aria-pressed', G.settings.shake?'true':'false');
  el.btnSound.textContent = G.settings.sound ? '🔊' : '🔇';
  const c = CHARS[G.settings.char];
  el.prevChar.textContent = c.e;
  el.prevName.textContent = c.name;
  el.prevDesc.textContent = c.desc;
}

/* ============================ overlay helpers ============================ */
function showOverlay(name){
  OVERLAYS.forEach(o => o.classList.add('hidden'));
  if (name) $(name).classList.remove('hidden');
  el.hud.classList.toggle('hidden', !(name===null || name==='pauseMenu'));
}
function hideOverlays(){ showOverlay(null); }

let bannerTimer = null;
function showBanner(title, sub='', mode=''){
  el.banner.querySelector('b').textContent = title;
  el.banner.querySelectorAll('span')[0].textContent = sub;
  el.banner.className = mode;                        // '' | danger | good
  el.banner.classList.remove('hidden','out');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(()=>{
    el.banner.classList.add('out');
    setTimeout(()=>el.banner.classList.add('hidden'), 240);
  }, 1700);
}

/* ============================ input ============================ */
const keys = Object.create(null);
const pointer = { active:false, tx:0, ty:0 };

window.addEventListener('keydown', e=>{
  const k = (e.key||'').toLowerCase();
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  if (e.repeat) return;
  keys[k]=true;

  if (k==='m'){
    G.settings.sound = !G.settings.sound;
    DB.settings.sound = G.settings.sound;
    persistDB(); syncMenuFromSettings(); SFX.ui();
    toast(G.settings.sound ? 'Sound on.' : 'Sound off.');
    return;
  }
  if ((k==='p' || k==='escape')){
    if (G.state==='playing') pauseGame();
    else if (G.state==='paused') resumeGame();
    return;
  }
  if (k==='enter' && G.state==='menu'){ startGame(); }
});
window.addEventListener('keyup', e=>{ keys[(e.key||'').toLowerCase()] = false; });
window.addEventListener('blur', ()=>{ if (G.state==='playing') pauseGame(); });
document.addEventListener('visibilitychange', ()=>{ if (document.hidden && G.state==='playing') pauseGame(); });

canvas.addEventListener('pointerdown', e=>{
  if (G.state!=='playing') return;
  pointer.active=true; pointer.tx=e.clientX; pointer.ty=e.clientY;
  try{ canvas.setPointerCapture(e.pointerId); }catch(_){}
});
canvas.addEventListener('pointermove', e=>{
  if (!pointer.active) return;
  pointer.tx=eclientX; pointer.ty=e.clientY;
});
['pointerup','pointercancel'].forEach(ev => canvas.addEventListener(ev, ()=>{ pointer.active=false; }));
canvas.addEventListener('contextmenu', e=>e.preventDefault());

/* ============================ game lifecycle ============================ */
function freshArrays(){
  G.bullets=[]; G.ebullets=[]; G.enemies=[]; G.powers=[]; G.parts=[]; G.texts=[];
}
function newPlayer(){
  const c = CHARS[G.settings.char];
  return {
    x:G.W/2, y:G.H*0.78, r:22, vx:0, vy:0,
    def:c, cd:0,
    invuln:1.2,
    powers:{rapid:0, triple:0, pierce:0, star:0},
    shield:0, shieldTime:0,
    flame:0
  };
}

function startGame(){
  SFX.unlock();
  freshArrays();
  G.state='playing';
  G.time=0; G.score=0; G.kills=0;
  G.combo=0; G.comboTimer=0; G.maxCombo=1;
  G.lives=3; G.alive=true;
  G.victory=false;
  G.best = Math.max(G.best, DB.lifetime.best|0);
  G.player = newPlayer();
  G.flash=0; G.shake=0;
  el.hudLives.textContent='❤️'.repeat(G.lives);
  el.hudBest.textContent = fmtInt(G.best);
  hideOverlays();
  beginLevel(1);
  updateHUD(true);
}

function quitToMenu(){
  G.state='menu';
  freshArrays();
  G.boss=null;
  el.bossWrap.classList.add('hidden');
  showOverlay('menu');
  renderMenuStats();
  updateStorageBadge();
  SFX.ui();
}

function pauseGame(){
  if (G.state!=='playing') return;
  G.state='paused';
  showOverlay('pauseMenu');
}
function resumeGame(){
  if (G.state!=='paused') return;
  G.state='playing';
  hideOverlays();
}

function finishRun(victory){
  G.state='gameover';
  G.victory=!!victory;
  el.bossWrap.classList.add('hidden');

  const rank = addScore();
  updateLifetime();

  el.goTitle.textContent = victory ? '🏆 GALAXY SAVED!' : '💀 MISSION OVER';
  el.goTitle.className = victory ? 'win-glow' : 'red-glow';
  el.goName.textContent    = G.settings.name;
  el.goScore.textContent   = fmtInt(G.score);
  el.goRankLine.textContent= victory ? 'ALL 100 LEVELS CLEARED' : ('RANK #' + rank);
  el.goWave.textContent    = G.level + ' / 100';
  el.goKills.textContent   = fmtInt(G.kills);
  el.goCombo.textContent   = '×' + G.maxCombo;
  el.goTime.textContent    = fmtTime(G.time);
  el.goDiff.textContent    = DIFFS[G.settings.diff].n;
  el.goWins.textContent    = DB.lifetime.wins;
  showOverlay('gameover');
  if (victory) SFX.clear(); else SFX.over();
}

function restartMission(){ SFX.ui(); startGame(); }

/* ============================ levels & bosses ============================ */
/* Trash-archetype mixes rotate by level, keeping all 100 levels distinct. */
const TRASH_MIXES = [
  { name:'SWARM',     w:{ grunt:5, diver:3, comet:1 } },
  { name:'SNIPERS',   w:{ ship:5,  grunt:3, octo:1  } },
  { name:'DIVERS',    w:{ diver:5, comet:3, grunt:2 } },
  { name:'COMET RAIN',w:{ comet:4, diver:3, ship:2  } },
  { name:'SPLITTERS', w:{ octo:5,  grunt:2, comet:2 } },
  { name:'ARMADA',    w:{ ship:3,  octo:2,  diver:2, grunt:2 } }
];

function levelPlan(n){
  const diff = DIFFS[G.settings.diff];
  const mix  = TRASH_MIXES[(n-1) % TRASH_MIXES.length];
  return {
    n,
    mix,
    quota:    Math.min(26, 4 + Math.floor(n*0.45)),
    interval: Math.max(0.38, 1.25 - n*0.008) / (G.settings.diff===0 ? 1.15 : 1),
    maxActive:Math.min(9, 3 + Math.floor(n/15) + (G.settings.diff===3 ? 2 : 0)),
    boss:     bossSpec(n),
    spawned:0, spawnTimer:0.9, time:0
  };
}

function beginLevel(n){
  G.level=n;
  G.lv = levelPlan(n);
  G.boss=null;
  G.clearT=0;
  el.bossWrap.classList.add('hidden');
  showBanner('LEVEL ' + n, 'HOSTILE SIGNATURE INBOUND · ' + G.lv.mix.name, '');
  SFX.warn();
  updateHUD(true);
}

function activeTrashCount(){
  let c=0;
  for (const e of G.enemies) if (!e.isBoss) c++;
  return c;
}

function pickTrashType(n){
  const candidates = Object.entries(G.lv.mix.w)
    .filter(([t]) => FOES[t].min <= n);
  let total=0; for (const [,wgt] of candidates) total+=wgt;
  let r=Math.random()*total;
  for (const [t,wgt] of candidates){ r-=wgt; if (r<=0) return t; }
  return candidates[0][0];
}

function spawnEnemy(type, opts={}){
  const def = FOES[type], n = G.level, diff = DIFFS[G.settings.diff];
  const fromSide = Math.random();
  let x = rnd(G.W*0.12, G.W*0.88), y = -40;
  if (opts.x !== undefined){ x=opts.x; y=opts.y; }
  else if (fromSide < 0.18){ x = -40; y = rnd(G.H*0.05, G.H*0.3); }
  else if (fromSide > 0.82){ x = G.W+40; y = rnd(G.H*0.05, G.H*0.3); }

  const spdMul = def.spd ? 1 + n*0.004 : 1;
  const e = {
    type, e:def.e, r:def.r, x, y,
    baseX:x, t:rnd(10),
    vx:rnd(-30,30), vy:0,
    hp:G.diffHP(undefined, def.hp(n) * diff.hp),
    max:0,
    score:def.score,
    spd:def.spd * spdMul * diff.spd,
    fire: (def.fire ? rnd(0.7,1.6) : 0),
    fireRate: def.fire ? def.fire / diff.fire : 0,
    isBoss:false, dead:false,
    tilt:rnd(-0.4,0.4), dir:Math.random()<0.5?-1:1
  };
  e.hp = e.max = Math.max(1, Math.round(e.hp));
  G.enemies.push(e);
  return e;
}
/* tiny shim so spawnEnemy reads like other places in the codebase */
G.diffHP = (x,v)=>v;

function introduceBoss(){
  const spec = G.lv.boss;
  const b = {
    isBoss:true, type:'boss',
    e:spec.emoji, r:spec.r,
    name:spec.name, level:spec.level, tier:spec.tier, hue:spec.hue,
    x:G.W/2, y:-80, baseY:G.H*0.22,
    t:0, attackT:1.1, rotor:0,
    atk:null, addT:3.0,
    hp:spec.hp, max:spec.max, score:spec.score,
    state:'enter', enraged:false, dead:false,
    spd: (1 + spec.level*0.004) * DIFFS[G.settings.diff].spd,
    aimX:G.W/2, aimY:G.H*0.7,
    flash:0
  };
  G.boss = b;
  G.enemies.push(b);
  el.bossName.textContent = 'LV ' + spec.level + ' · ' + spec.name;
  el.bossWrap.classList.remove('hidden');
  showBanner('BOSS DETECTED', spec.name + (spec.tier>=4?' · CLASS-'+spec.tier:''), 'danger');
  SFX.warn();
}

function killBoss(b){
  b.dead = true;
  b.state = 'dying';
  explode(b.x, b.y, b.r*2.5, G.pal.bad, 46);
  explode(b.x, b.y, b.r*2.0, G.pal.acc, 34);
  G.shake = Math.max(G.shake, 26); G.flash=0.45; G.flashColor='#ffffff';
  SFX.boom(true);

  /* mandatory double power-up drop */
  const kinds = G.lives < 5 && Math.random()<0.6 ? ['heart','rapid','star']
                                                  : POWER_KEYS.filter(k=>k!=='heart');
  dropPower(b.x-28, b.y, pick(kinds));
  dropPower(b.x+28, b.y, pick(kinds));

  /* wipe remaining trash in a firework chain */
  for (const e of G.enemies){
    if (e.isBoss || e.dead) continue;
    e.dead=true;
    explode(e.x,e.y, 26, G.pal.good, 10);
    gainScore(e.score*0.5, e.x, e.y, false);
  }
  G.ebullets.length=0;

  gainScore(b.score*1.2, b.x, b.y, true);
  G.clearT = 2.4;
  G.lv.bossDead = true;
  G.shakeOn = G.settings.shake;

  if (G.level >= 100){
    showBanner('FINAL BOSS DOWN', 'ALL 100 LEVELS COMPLETE', 'good');
    G.victoryPending = true;
    G.clearT = 2.8;
  } else {
    showBanner('LEVEL ' + G.level + ' CLEAR', 'BONUS +' + fmtInt(b.score), 'good');
    SFX.clear();
  }
  el.bossWrap.classList.add('hidden');
}

function completeOrNextLevel(){
  if (G.victoryPending){ G.victoryPending=false; finishRun(true); return; }
  beginLevel(G.level + 1);
}

/* ============================ enemies / bullets ============================ */
function aimAngle(fromX,fromY,tx,ty){ return Math.atan2(ty-fromY, tx-fromX); }

function fireEBullet(x,y,speed,angle,opts={}){
  G.ebullets.push(Object.assign({
    x,y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
    r:6, dmg:1, t:0, e:opts.emoji || '●', col:opts.col || G.pal.bad, life:6
  }, opts));
}

function firePlayerShot(){
  const p=G.player; if(!p) return;
  const base = { y:p.y-p.r*0.9, dmg:p.def.dmg, col:G.pal.acc, emoji:'✦', speed:880 };
  const vx = 30;
  const angles = p.powers.triple>0 ? [-0.16,0,0.16] : [0];
  for (const a of angles){
    G.bullets.push({
      x:p.x - Math.sin(a)*p.r*0.8,
      y:base.y,
      vx:Math.sin(a)*base.speed + p.vx*0.12,
      vy:-Math.cos(a)*base.speed,
      r:4, dmg:base.dmg, col:base.col,
      pierce:p.powers.pierce>0?2:0,
      hitIds:[], t:0
    });
  }
  void vx;
  SFX.shoot();
}

function damageEnemy(e, amount, bullet){
  e.hp -= amount;
  e.flash = 0.08;
  spawnSparks(bullet ? bullet.x : e.x, bullet ? bullet.y : e.y, G.pal.acc, 4);
  SFX.hit();
  if (e.hp <= 0){
    e.dead = true;
    if (e.isBoss) killBoss(e);
    else killEnemy(e);
  }
}

function killEnemy(e){
  explode(e.x, e.y, e.r*1.7, G.pal.acc2, 12);
  gainScore(e.score, e.x, e.y, true);
  maybeDrop(e.x, e.y);
  SFX.boom(false);

  if (e.type==='octo'){
    for (let i=0;i<3;i++){
      const a = rnd(TAU);
      const m = spawnEnemy('mini', { x:e.x+Math.cos(a)*18, y:e.y+Math.sin(a)*18 });
      m.vx = Math.cos(a)*140; m.vy = Math.abs(Math.sin(a))*100+60;
    }
  }
}

function gainScore(base, x, y, useCombo=true){
  if (useCombo){
    G.combo++; G.comboTimer=3;
    G.maxCombo = Math.max(G.maxCombo, G.combo);
  }
  const mult = 1 + Math.min(8, Math.floor(G.combo/5));
  let pts = base * mult;
  if (G.player && G.player.powers.star>0) pts*=2;
  pts *= DIFFS[G.settings.diff].score;
  G.score += Math.round(pts);
  if (x!==undefined){
    G.texts.push({
      x, y:y-6, vy:-46, life:0.8, max:0.8,
      str:'+' + fmtInt(pts) + (mult>1 ? ' ×'+mult : ''),
      col: mult>1 ? G.pal.acc2 : '#dff6ff',
      sz: clamp(12+Math.min(8,mult), 12, 22)
    });
  }
  pulseCombo();
}

function maybeDrop(x,y){
  if (Math.random() > 0.09) return;
  const k = (G.lives < 5 && Math.random()<0.20) ? 'heart' : pick(POWER_KEYS);
  dropPower(x,y,k);
}
function dropPower(x,y,kind){
  G.powers.push({ x:clamp(x,20,G.W-20), y:clamp(y,20,G.H-20), vy:rnd(50,80), sway:rnd(TAU), kind, t:0, life:9 });
}

function pickupPower(p){
  const kind=p.kind, meta=POWER_META[kind];
  SFX.power();
  showBanner(meta.e + ' ' + meta.name, '', 'good');
  switch(kind){
    case 'heart':
      G.lives = Math.min(5, G.lives+1);
      el.hudLives.textContent='❤️'.repeat(G.lives);
      break;
    case 'bomb': {
      G.flash=0.5; G.flashColor=G.pal.acc; G.shake=Math.max(G.shake,18);
      SFX.boom(true);
      for (const e of G.enemies){
        if (e.isBoss){ damageEnemy(e, e.max*0.12, null); continue; }
        e.dead = true;
        explode(e.x,e.y,22,G.pal.good,8);
        gainScore(e.score*0.4, undefined, undefined, false);
      }
      G.ebullets.length=0;
      break;
    }
    case 'shield':
      G.player.shield = 1; G.player.shieldTime = meta.dur;
      break;
    default:
      G.player.powers[kind] = meta.dur;
  }
}

function hurtPlayer(){
  const p=G.player;
  if (!p || p.invuln>0) return;
  if (p.shield > 0){
    p.shield = 0; p.shieldTime = 0; p.invuln = 1.1;
    spawnSparks(p.x,p.y, G.pal.good, 22);
    SFX.hit();
    showBanner('🛡 SHIELD ABSORBED', '', 'good');
    return;
  }
  G.lives--;
  p.invuln = 1.6;
  el.hudLives.textContent='❤️'.repeat(Math.max(0,G.lives));
  G.combo=0; G.comboTimer=0;
  G.shake = Math.max(G.shake,18); G.flash=0.3; G.flashColor=G.pal.bad;
  explode(p.x,p.y, 52, G.pal.bad, 26);
  SFX.hurt();
  if (G.lives <= 0){
    G.alive=false;
    explode(p.x,p.y, 90, G.pal.acc, 40);
    setTimeout(()=>finishRun(false), 700);
  }
}

/* ============================ particles & ambient fx ============================ */
function explode(x,y,size,col,n=16){
  G.parts.push({shape:'ring',x,y,r:size*0.25,max:size,life:0.45,maxLife:0.45,col,w:3});
  for (let i=0;i<n;i++){
    const a=rnd(TAU), sp=rnd(size*0.9, size*2.4);
    G.parts.push({
      shape:'dot', x,y,
      vx:Math.cos(a)*sp, vy:Math.sin(a)*sp,
      life:rnd(0.4,0.85), maxLife:0.85,
      col, size:rnd(2,5), drag:0.90
    });
  }
  G.parts.push({shape:'emoji', x,y:y+4, vy:-42, life:0.7, maxLife:0.7, e:pick(['💥','✨','⭐']), size:size*0.9, col:'#fff'});
}
function spawnSparks(x,y,col,n=6){
  for (let i=0;i<n;i++){
    const a=rnd(TAU), sp=rnd(40,180);
    G.parts.push({
      shape:'dot', x,y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp,
      life:rnd(0.15,0.4), maxLife:0.4, col, size:rnd(1,3), drag:0.88
    });
  }
}

/* ============================ update ============================ */
function update(dt){
  G.time += dt;

  /* ---- level director ---- */
  if (G.clearT > 0){
    G.clearT -= dt;
    if (G.clearT <= 0) completeOrNextLevel();
  } else if (G.boss && G.boss.dead){
    /* waiting for clear timer handled above */
  } else if (G.boss){
    G.lv.time += dt;
    updateBoss(dt);
  } else {
    G.lv.time += dt;
    if (G.lv.spawned < G.lv.quota){
      G.lv.spawnTimer -= dt;
      if (G.lv.spawnTimer <= 0 && activeTrashCount() < G.lv.maxActive){
        spawnEnemy(pickTrashType(G.level));
        G.lv.spawned++;
        G.lv.spawnTimer = G.lv.interval * rnd(0.65,1.35);
      }
    } else if (activeTrashCount() === 0 || G.lv.time > 24){
      introduceBoss();
    }
  }

  updatePlayer(dt);
  updateEnemies(dt);
  updateBullets(dt);
  updatePowers(dt);
  updateFx(dt);

  /* combo decay */
  if (G.comboTimer > 0){
    G.comboTimer -= dt;
    if (G.comboTimer <= 0) G.combo = 0;
  }

  G.shake = Math.max(0, G.shake - dt*38);
  G.flash = Math.max(0, G.flash - dt*0.8);

  updateHUD();
}

function updatePlayer(dt){
  const p=G.player;
  if (!p || G.state!=='playing') return;

  p.cd   -= dt*1000;
  p.invuln= Math.max(0, p.invuln-dt);
  if (p.shieldTime>0){ p.shieldTime-=dt; if(p.shieldTime<=0) p.shield=0; }
  for (const k of POWER_KEYS) if (p.powers[k]>0) p.powers[k]-=dt;

  /* movement */
  let mx=0,my=0;
  if (keys['arrowleft']||keys['a']) mx-=1;
  if (keys['arrowright']||keys['d']) mx+=1;
  if (keys['arrowup']||keys['w']) my-=1;
  if (keys['arrowdown']||keys['s']) my+=1;

  if (mx||my){
    const len=Math.hypot(mx,my); mx/=len; my/=len;
    p.vx += (mx*p.def.speed - p.vx)*Math.min(1,dt*12);
    p.vy += (my*p.def.speed - p.vy)*Math.min(1,dt*12);
  } else if (pointer.active){
    const dx=pointer.tx-p.x, dy=pointer.ty-p.y;
    const d=Math.hypot(dx,dy);
    const max=p.def.speed*1.35;
    const want=clamp(d/40,0,1)*max;
    if (d>4){ p.vx += (dx/d*want - p.vx)*Math.min(1,dt*14); p.vy += (dy/d*want - p.vy)*Math.min(1,dt*14); }
    else { p.vx*=0.86; p.vy*=0.86; }
  } else {
    p.vx *= Math.pow(0.0001,dt); p.vy *= Math.pow(0.0001,dt);
  }

  p.x = clamp(p.x + p.vx*dt, p.r, G.W-p.r);
  p.y = clamp(p.y + p.vy*dt, G.H*0.16, G.H-p.r-10);

  /* fire */
  const wantFire = keys[' '] || G.settings.autoFire;
  if (wantFire && p.cd<=0){
    firePlayerShot();
    const rate = p.def.rate * (p.powers.rapid>0 ? 0.5 : 1);
    p.cd = rate;
  }

  p.flame += dt * (6 + Math.hypot(p.vx,p.vy)/40);
}

function updateEnemies(dt){
  const p=G.player;
  for (const e of G.enemies){
    if (e.dead) continue;
    if (e.isBoss) /* boss moved in updateBoss */ continue;

    e.t += dt;
    const diff = DIFFS[G.settings.diff];
    switch(e.type){
      case 'grunt': {
        e.y += e.spd*dt;
        e.x = e.baseX + Math.sin(e.t*2)*44;
        break;
      }
      case 'diver': {
        e.y += e.spd*dt*(1+Math.sin(e.t*3)*0.25);
        e.x = e.baseX + Math.sin(e.t*4.2)*68;
        break;
      }
      case 'comet': {
        if (e.vy===0){                          // first frame: lock diagonal
          const side = e.x < G.W/2 ? 1 : -1;
          e.vx = side*e.spd*0.85;
          e.vy = e.spd*0.55;
        }
        e.x += e.vx*dt; e.y += e.vy*dt;
        break;
      }
      case 'octo': {
        e.y += e.spd*dt;
        e.x = e.baseX + Math.sin(e.t*1.2)*30;
        break;
      }
      case 'ship': {
        if (e.y < G.H*0.20) e.y += e.spd*1.6*dt;
        else {
          e.x += e.dir*e.spd*dt;
          if (e.x < G.W*0.14 || e.x > G.W*0.86) e.dir*=-1;
        }
        break;
      }
      case 'mini': {
        if (p){
          const a = aimAngle(e.x,e.y,p.x,p.y);
          e.vx += Math.cos(a)*700*dt; e.vy += Math.sin(a)*700*dt;
          const vl=Math.hypot(e.vx,e.vy), cap=e.spd;
          if (vl>cap){ e.vx=e.vx/vl*cap; e.vy=e.vy/vl*cap; }
        }
        e.x += e.vx*dt; e.y += e.vy*dt;
        break;
      }
    }

    /* enemy shooting */
    if (e.fireRate){
      e.fire -= dt;
      if (e.fire<=0 && e.y>0 && p){
        const a = aimAngle(e.x,e.y,p.x,p.y);
        const speed = 180 + G.level*1.2;
        if (e.type==='ship'){
          for (let k=-1;k<=1;k++) fireEBullet(e.x,e.y+e.r*0.6, speed, a+k*0.18, {col:G.pal.acc2, emoji:'◉'});
        } else {
          fireEBullet(e.x,e.y+e.r*0.6, speed, a, {col:G.pal.acc2});
        }
        e.fire = e.fireRate*rnd(0.75,1.3)/diff.fire;
      }
    }

    /* off-screen cleanup */
    if (e.y > G.H+90 || e.x < -90 || e.x > G.W+90) e.dead=true;

    /* contact with player */
    if (p && p.invuln<=0 && dist2(e,p) < (e.r+p.r)*(e.r+p.r)){
      e.dead=true;
      explode(e.x,e.y,30,G.pal.bad,10);
      hurtPlayer();
    }
  }
  G.enemies = G.enemies.filter(e=>!e.dead);
}

function updateBoss(dt){
  const b=G.boss; if (!b || b.dead) return;
  const p=G.player;
  const diff=DIFFS[G.settings.diff];

  if (b.flash>0) b.flash-=dt;

  b.t += dt;

  if (b.state === 'enter'){
    b.y += 120*dt;
    if (b.y >= b.baseY){ b.state='fight'; b.attackT = 1.0; }
    return;
  }

  if (b.hp < b.max*0.35 && !b.enraged){
    b.enraged = true;
    showBanner(b.name, 'ENRAGED', 'danger');
    SFX.warn();
    G.flash = 0.25; G.flashColor = G.pal.bad;
  }

  /* hover motion */
  const swing = Math.min(G.W*0.30, 260);
  b.x = G.W/2 + Math.sin(b.t*0.7*spd(b)) * swing;
  b.y = b.baseY + Math.sin(b.t*1.1*spd(b)) * G.H*0.035;
  b.x = clamp(b.x, b.r+8, G.W-b.r-8);
  b.y = clamp(b.y, G.H*0.12, G.H*0.34);

  /* add spawner during boss fight (keeps pressure without extra bosses) */
  b.addT -= dt;
  if (b.addT<=0 && activeTrashCount() < 4){
    const kind = b.tier>=3 ? pick(['grunt','diver','comet']) : 'grunt';
    const m = spawnEnemy(kind, { x: b.x + rnd(-90,90), y: b.y + b.r + 20 });
    m.baseX = m.x;
    b.addT = Math.max(2.2, 4.6 - b.tier*0.35);
  }

  /* attack cycle */
  b.attackT -= dt * (b.enraged?1.45:1);
  if (b.attackT<=0 && !b.atk){
    const rotations = ['radial','aimed','spiral','wall','summon','flower'];
    const pat = rotations[(b.rotor + Math.floor(b.level/8)) % rotations.length];
    b.rotor++;
    b.atk = makeAttack(b, pat);
    b.attackT = b.atk ? b.atk.cooldown : 1.2;
  }
  if (b.atk){
    b.atk.tick -= dt;
    b.atk.time -= dt;
    while (b.atk && b.atk.tick<=0){
      b.atk.tick += b.atk.interval;
      runAttackTick(b, b.atk, p);
    }
    if (b.atk.time<=0) b.atk=null;
  }

  /* contact */
  if (p && p.invuln<=0 && dist2(b,p) < (b.r*0.9+p.r)*(b.r*0.9+p.r)){
    explode(p.x,p.y,44,G.pal.bad,20);
    hurtPlayer();
    /* knock boss back upward a touch */
    b.y=clamp(b.y-14,b.baseY-60,b.baseY+40);
  }
}
function spd(b){ return b.spd * (b.enraged?1.25:1); }

function makeAttack(b, kind){
  const diff=DIFFS[G.settings.diff];
  const n=b.level;
  const base={
    kind, time:2.0, tick:0, interval:0.2, cooldown:0,
    angle:rnd(TAU), arms:2, rot:0, spawned:false
  };
  switch(kind){
    case 'radial':
      base.time=1.15; base.interval=0.24; base.cooldown=Math.max(0.7,1.35-n*0.005)/diff.fire;
      break;
    case 'aimed':
      base.time=1.1; base.interval=0.20; base.cooldown=Math.max(0.6,1.2-n*0.004)/diff.fire;
      break;
    case 'spiral':
      base.time=1.7; base.interval=0.07; base.cooldown=1.5/diff.fire;
      base.arms = b.tier>=3 ? 3 : 2;
      break;
    case 'wall':
      base.time=0.85; base.interval=0.34; base.cooldown=1.3/diff.fire;
      break;
    case 'summon':
      base.time=1.0; base.interval=1; base.cooldown=2.4/diff.fire;
      break;
    case 'flower':
      base.time=1.6; base.interval=0.09; base.cooldown=1.8/diff.fire;
      break;
  }
  return base;
}
function runAttackTick(b, atk, p){
  const n=b.level, tier=b.tier;
  const bs = 130 + n*0.9;
  const spin = (DIFFS[G.settings.diff].fire);

  switch(atk.kind){
    case 'radial': {
      const count = Math.min(30, 10 + tier*2 + Math.floor(n/12));
      for (let i=0;i<count;i++){
        const a = atk.angle + (i/count)*TAU;
        fireEBullet(b.x, b.y, bs, a, {col:hsl(b.hue,90,62), emoji:'✺', r:7});
      }
      atk.angle += 0.22;
      SFX.hit();
      break;
    }
    case 'aimed': {
      if (!p) break;
      const a = aimAngle(b.x,b.y,p.x,p.y);
      const spread = 3 + Math.min(5, Math.floor(n/12));
      for (let i=0;i<spread;i++){
        fireEBullet(b.x,b.y, bs*1.25, a + (i-(spread-1)/2)*0.11, {col:hsl(b.hue,95,65), emoji:'➤'});
      }
      atk.angle += 0.4;
      break;
    }
    case 'spiral': {
      atk.rot += 0.36;
      for (let arm=0; arm<atk.arms; arm++){
        const a = atk.rot + arm*TAU/atk.arms;
        fireEBullet(b.x,b.y, bs*0.85, a, {col:hsl((b.hue+40*arm)%360,90,60), emoji:'✦', r:5});
      }
      atk.interval = (0.075*Math.min(spin,1.6))/1.15;
      break;
    }
    case 'wall': {
      const count = 18 + tier*2;
      const safe = rnd(TAU);
      const gap = 0.62;
      for (let i=0;i<count;i++){
        const a = (i/count)*TAU;
        let da = Math.abs(((a-safe+Math.PI)%TAU)-Math.PI);
        if (da < gap*0.5) continue;
        fireEBullet(b.x,b.y, bs*0.7, a, {col:hsl(b.hue,85,55), emoji:'▮', r:6});
      }
      break;
    }
    case 'summon': {
      if (!atk.spawned){
        atk.spawned=true;
        const kinds = tier>=4 ? ['diver','mini','mini'] : ['mini','grunt','mini'];
        for (const k of kinds){
          const m = spawnEnemy(k, {x:clamp(b.x+rnd(-120,120),40,G.W-40), y:b.y+b.r*0.8});
          m.baseX=m.x;
        }
        showBanner('⚠ REINFORCEMENTS', b.name + ' SUMMONS MINIONS', 'danger');
      }
      break;
    }
    case 'flower': {
      atk.rot -= 0.9;
      for (let arm=0; arm<4; arm++){
        const a = atk.rot + arm*TAU/4;
        fireEBullet(b.x,b.y, bs*0.8, a, {col:hsl((b.hue+90)%360,92,64), emoji:'❀', r:5});
      }
      atk.interval = 0.14;
      break;
    }
  }
}
function hsl(h,s,l){ return 'hsl('+Math.round(h)+','+Math.round(s)+'%,'+Math.round(l)+'%)'; }

function updateBullets(dt){
  const p=G.player;

  /* player bullets */
  for (const bl of G.bullets){
    bl.t+=dt;
    bl.x += bl.vx*dt; bl.y += bl.vy*dt;
    if (bl.y < -24 || bl.x<-24 || bl.x>G.W+24){ bl.dead=true; continue; }

    for (const e of G.enemies){
      if (e.dead) continue;
      if (bl.hitIds.includes(e)) continue;
      const rr=(e.r+bl.r+2);
      if (dist2(bl,e) < rr*rr){
        e.flash=0.07;
        spawnSparks(bl.x,bl.y, G.pal.acc, 5);
        damageEnemy(e, bl.dmg, bl);
        if (bl.pierce>0){ bl.hitIds.push(e); bl.pierce--; }
        else { bl.dead=true; }
        break;
      }
    }
  }
  G.bullets = G.bullets.filter(b=>!b.dead);

  /* enemy bullets */
  for (const eb of G.ebullets){
    eb.t+=dt;
    eb.x += eb.vx*dt; eb.y += eb.vy*dt;
    if (eb.x<-30||eb.x>G.W+30||eb.y<-30||eb.y>G.H+30){ eb.dead=true; continue; }
    if (p && p.invuln<=0){
      const rr=eb.r+p.r*0.82;
      if (dist2(eb,p)<rr*rr){
        eb.dead=true;
        hurtPlayer();
      }
    }
  }
  G.ebullets = G.ebullets.filter(b=>!b.dead);
}

function updatePowers(dt){
  const p=G.player;
  for (const u of G.powers){
    u.t+=dt; u.life-=dt;
    u.y += u.vy*dt;
    u.x += Math.sin(u.t*3+u.sway)*24*dt;
    if (u.life<=0 || u.y>G.H+30){ u.dead=true; continue; }
    if (p && dist2(u,p) < (26+p.r)*(26+p.r)){
      u.dead=true;
      pickupPower(u);
    }
  }
  G.powers = G.powers.filter(u=>!u.dead);
}

function updateFx(dt){
  for (const q of G.parts){
    q.life-=dt;
    if (q.shape==='dot'){
      q.x+=q.vx*dt; q.y+=q.vy*dt;
      q.vx*=q.drag; q.vy*=q.drag;
    } else if (q.shape==='ring'){
      q.r += (q.max-q.r)*Math.min(1,dt*7);
      q.w *= 0.94;
    } else if (q.shape==='emoji'){
      q.y += q.vy*dt; q.vy *= 0.98;
    }
  }
  G.parts = G.parts.filter(q=>q.life>0);

  for (const t of G.texts){
    t.y += t.vy*dt; t.life-=dt;
  }
  G.texts = G.texts.filter(t=>t.life>0);
}

/* ============================ HUD ============================ */
let comboElFlash = 0;
function pulseCombo(){
  if (comboElFlash>0) return;
  comboElFlash = 0.25;
  el.hudCombo.classList.remove('hot');
  void el.hudCombo.offsetWidth;
  el.hudCombo.classList.add('hot');
}
function updateHUD(force){
  el.hudScore.textContent = fmtInt(G.score);
  el.hudBest.textContent  = fmtInt(Math.max(G.best, DB.lifetime.best|0, G.score));
  el.hudWave.textContent  = G.level;
  const mult = 1 + Math.min(8, Math.floor(G.combo/5));
  el.comboN.textContent = mult;

  if (G.combo > 0){
    el.hudCombo.style.opacity = clamp(0.45 + (G.comboTimer/3)*0.55,0.45,1);
  } else {
    el.hudCombo.style.opacity = 0.55;
  }

  if (G.boss && !G.boss.dead){
    const pct = clamp(G.boss.hp/G.boss.max,0,1);
    el.bossFill.style.width = (pct*100).toFixed(1)+'%';
  }

  if (comboElFlash>0){
    comboElFlash -= 1/60;
    if (comboElFlash<=0) el.hudCombo.classList.remove('hot');
  }

  /* power chips */
  const chips=[];
  const p=G.player;
  if (p){
    for (const k of POWER_KEYS){
      if (p.powers[k]>0) chips.push('<span class="power-chip">'+POWER_META[k].e+' '+Math.ceil(p.powers[k])+'s</span>');
    }
    if (p.shield>0) chips.push('<span class="power-chip">'+POWER_META.shield.e+' SHIELD</span>');
  }
  const sig=chips.join('|');
  if (updateHUD._powSig !== sig){
    updateHUD._powSig = sig;
    el.hudPowers.innerHTML = chips.join('');
  }

  if (force){
    el.hudLives.textContent = '❤️'.repeat(Math.max(0,G.lives));
  }
}

/* ============================ rendering ============================ */
function render(now){
  ctx.setTransform(G.dpr,0,0,G.dpr,0,0);
  ctx.clearRect(0,0,G.W,G.H);

  drawBackground(now/1000);

  ctx.save();
  if (G.shake>0.2 && G.settings.shake){
    ctx.translate(rnd(-G.shake,G.shake)*0.5, rnd(-G.shake,G.shake)*0.5);
  }

  drawPowers();
  drawEnemies();
  drawPlayer();
  drawBullets();
  drawFx();
  drawTexts();

  ctx.restore();

  if (G.flash>0.01){
    ctx.save();
    ctx.globalAlpha = clamp(G.flash,0,0.6);
    ctx.fillStyle = G.flashColor;
    ctx.fillRect(0,0,G.W,G.H);
    ctx.restore();
  }
}

function drawBackground(t){
  const g = ctx.createLinearGradient(0,0,0,G.H);
  g.addColorStop(0, '#02000b');
  g.addColorStop(0.55, '#07021c');
  g.addColorStop(1, '#020010');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,G.W,G.H);

  /* nebula blobs */
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for (const nb of G.blobs){
    const xx = nb.x + Math.sin(t*nb.drift + nb.ph)*24;
    const yy = nb.y + Math.cos(t*nb.drift*0.8 + nb.ph)*18;
    const rg = ctx.createRadialGradient(xx,yy,0,xx,yy,nb.r);
    rg.addColorStop(0, hexA(nb.col, nb.a));
    rg.addColorStop(1, hexA(nb.col, 0));
    ctx.fillStyle=rg;
    ctx.beginPath(); ctx.arc(xx,yy,nb.r,0,TAU); ctx.fill();
  }
  ctx.restore();

  /* stars */
  ctx.save();
  for (const s of G.stars){
    s.y += s.z*0.28;
    if (s.y > G.H+4){ s.y=-4; s.x=Math.random()*G.W; }
    const tw = 0.35 + 0.65*Math.abs(Math.sin(t*s.ts + s.tw));
    ctx.globalAlpha = tw * s.z;
    ctx.fillStyle = s.z > 0.8 ? '#ffffff' : (s.z > 0.6 ? G.pal.acc : '#8ea9d8');
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function hexA(hex,a){
  const c=hexRGB(String(hex).startsWith('#')?hex:'#ffffff');
  return 'rgba('+c.r+','+c.g+','+c.b+','+a.toFixed(3)+')';
}

function emojiFont(px, weight=900){
  return '700 ' + Math.round(px) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",system-ui,sans-serif';
}

function drawShadowEmoji(e,x,y,size,glowCol){
  ctx.save();
  ctx.font = emojiFont(size);
  ctx.textAlign='center'; ctx.textBaseline='middle';
  if (glowCol){
    ctx.shadowColor=glowCol; ctx.shadowBlur=size*0.55;
  }
  ctx.fillText(e,x,y);
  ctx.restore();
}

function drawPlayer(){
  const p=G.player; if (!p || !G.alive) return;
  ctx.save();
  ctx.translate(p.x,p.y);

  /* engine flame */
  const fl = 0.8 + Math.sin(p.flame)*0.25;
  const fg = ctx.createRadialGradient(0,p.r*0.9,0, 0,p.r*0.9, p.r*1.2);
  fg.addColorStop(0, hexA(G.pal.acc,0.9));
  fg.addColorStop(0.5, hexA(G.pal.acc2,0.5));
  fg.addColorStop(1, hexA(G.pal.acc,0));
  ctx.fillStyle=fg;
  ctx.beginPath();
  ctx.moveTo(-p.r*0.45, p.r*0.7);
  ctx.lineTo(0, p.r*(0.7+1.25*fl));
  ctx.lineTo(p.r*0.45, p.r*0.7);
  ctx.closePath(); ctx.fill();

  /* aura */
  ctx.globalCompositeOperation='lighter';
  const ag=ctx.createRadialGradient(0,0,0,0,0,p.r*1.7);
  ag.addColorStop(0, hexA(G.pal.acc,0.28));
  ag.addColorStop(1, hexA(G.pal.acc,0));
  ctx.fillStyle=ag;
  ctx.beginPath(); ctx.arc(0,0,p.r*1.7,0,TAU); ctx.fill();
  ctx.globalCompositeOperation='source-over';

  /* invulnerability flicker */
  if (p.invuln>0 && Math.floor(p.invuln*14)%2===0) ctx.globalAlpha=0.45;

  drawShadowEmoji(p.def.e, 0, 0, p.r*1.85, G.pal.acc);
  ctx.restore();

  if (p.shield>0){
    ctx.save();
    ctx.strokeStyle = hexA(G.pal.good, 0.8);
    ctx.lineWidth=2.5;
    ctx.shadowColor=G.pal.good; ctx.shadowBlur=18;
    ctx.beginPath(); ctx.arc(p.x,p.y, p.r+10 + Math.sin(G.time*5)*2, 0, TAU); ctx.stroke();
    ctx.restore();
  }
}

function drawEnemies(){
  for (const e of G.enemies){
    if (e.dead) continue;
    ctx.save();
    ctx.translate(e.x,e.y);

    if (e.isBoss) drawBossBody(e);
    else{
      ctx.rotate(Math.sin(e.t*1.5)*0.10);
      /* glow halo */
      ctx.globalCompositeOperation='lighter';
      const hg=ctx.createRadialGradient(0,0,0,0,0,e.r*2);
      hg.addColorStop(0, hexA(G.pal.acc2,0.20));
      hg.addColorStop(1, hexA(G.pal.acc2,0));
      ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(0,0,e.r*2,0,TAU); ctx.fill();
      ctx.globalCompositeOperation='source-over';
      drawShadowEmoji(e.e, 0, 0, e.r*1.9, null);
      if (e.flash>0){
        ctx.fillStyle='rgba(255,255,255,'+(e.flash*9).toFixed(2)+')';
        ctx.font=emojiFont(e.r*1.9);
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(e.e,0,0);
      }
    }
    ctx.restore();
  }
}

function drawBossBody(b){
  ctx.rotate(Math.sin(b.t*0.8)*0.06);

  /* hue tint */
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const auraR=b.r*2.4;
  const ag=ctx.createRadialGradient(0,0,0,0,0,auraR);
  ag.addColorStop(0, hsl(b.hue,90,60).replace('hsl(','hsla(').replace(')',',0.35)'));
  ag.addColorStop(1, hexA('#000000',0));
  ctx.fillStyle=ag; ctx.beginPath(); ctx.arc(0,0,auraR,0,TAU); ctx.fill();
  ctx.restore();

  if (b.hue!=null && b.hue!==210){
    ctx.save();
    ctx.filter = 'hue-rotate(' + (b.hue % 360) + 'deg) saturate(1.15)';
    drawShadowEmoji(b.e, 0, 0, b.r*1.95, hsl(b.hue,95,62));
    ctx.restore();
  } else {
    drawShadowEmoji(b.e, 0, 0, b.r*1.95, hsl(b.hue,95,62));
  }

  if (b.flash>0){
    ctx.fillStyle='rgba(255,255,255,'+clamp(b.flash*8,0,0.9).toFixed(2)+')';
    ctx.font=emojiFont(b.r*1.95);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(b.e,0,0);
  }

  /* tier spikes marker */
  if (b.tier>=4){
    ctx.strokeStyle=hsl(b.hue,90,65);
    ctx.lineWidth=2;
    ctx.shadowColor=hsl(b.hue,90,60); ctx.shadowBlur=14;
    ctx.beginPath(); ctx.arc(0,0,b.r+7+Math.sin(b.t*3)*2,0,TAU); ctx.stroke();
  }
}

function drawBullets(){
  ctx.save();
  for (const b of G.bullets){
    ctx.strokeStyle=hexA(b.col,0.95);
    ctx.lineWidth=4; ctx.lineCap='round';
    ctx.shadowColor=b.col; ctx.shadowBlur=12;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y+12);
    ctx.lineTo(b.x, b.y-10);
    ctx.stroke();
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(b.x,b.y-4,2.4,0,TAU); ctx.fill();
  }
  for (const b of G.ebullets){
    ctx.fillStyle=b.col;
    ctx.shadowColor=b.col; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,TAU); ctx.fill();
    ctx.shadowBlur=0;
    ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(b.x,b.y,b.r*0.42,0,TAU); ctx.fill();
  }
  ctx.restore();
}

function drawPowers(){
  for (const u of G.powers){
    const meta=POWER_META[u.kind];
    const pulse = 1 + Math.sin(u.t*6)*0.08;
    ctx.save();
    ctx.translate(u.x,u.y);
    ctx.scale(pulse,pulse);
    const g=ctx.createRadialGradient(0,0,0,0,0,26);
    g.addColorStop(0, hexA(G.pal.good,0.35));
    g.addColorStop(1, hexA(G.pal.good,0));
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(0,0,26,0,TAU); ctx.fill();

    ctx.strokeStyle=hexA(G.pal.good,0.7); ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(0,0,19 + (u.life<3 ? Math.sin(u.t*14)*2.5 : 0),0,TAU); ctx.stroke();
    drawShadowEmoji(meta.e, 0, 1, 26, G.pal.good);
    ctx.restore();
  }
}

function drawFx(){
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for (const q of G.parts){
    const a = clamp(q.life/q.maxLife,0,1);
    if (q.shape==='dot'){
      ctx.globalAlpha=a;
      ctx.fillStyle=q.col;
      ctx.beginPath(); ctx.arc(q.x,q.y,q.size*a+0.6,0,TAU); ctx.fill();
    } else if (q.shape==='ring'){
      ctx.globalAlpha=a*0.9;
      ctx.strokeStyle=q.col; ctx.lineWidth=Math.max(0.5,q.w*a);
      ctx.beginPath(); ctx.arc(q.x,q.y,q.r,0,TAU); ctx.stroke();
    }
  }
  ctx.restore();

  for (const q of G.parts){
    if (q.shape!=='emoji') continue;
    const a = clamp(q.life/q.maxLife,0,1);
    ctx.save();
    ctx.globalAlpha=a;
    ctx.font=emojiFont(q.size,900);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(q.e,q.x,q.y);
    ctx.restore();
  }
}

function drawTexts(){
  ctx.save();
  ctx.textAlign='center'; ctx.textBaseline='middle';
  for (const t of G.texts){
    const a=clamp(t.life/t.max,0,1);
    ctx.globalAlpha=a;
    ctx.font='900 '+Math.round(t.sz)+'px "Segoe UI",system-ui,sans-serif';
    ctx.shadowColor=t.col; ctx.shadowBlur=12;
    ctx.fillStyle=t.col;
    ctx.fillText(t.str, t.x, t.y);
  }
  ctx.restore();
}

/* ============================ main loop ============================ */
function frame(now){
  requestAnimationFrame(frame);
  let dt = (now - G.last)/1000;
  G.last = now;
  if (!(dt>0)) dt=0;
  dt = clamp(dt, 0, 0.033);

  if (G.state === 'playing'){
    update(dt);
  } else {
    /* menu ambience */
    G.time += dt;
    /* slowly drift existing fx so menus feel alive */
    updateFx(dt*0.5);
    if (G.pausedFrom) { /* nothing */ }
  }
  render(now);
}
requestAnimationFrame(frame);

/* ============================ score screen ============================ */
function renderScores(){
  const rows = DB.scores.slice(0,10);
  if (!rows.length){
    el.scoreTableWrap.innerHTML = '<div class="score-empty">No missions recorded yet.<br/>Good luck, pilot!</div>';
  } else {
    el.scoreTableWrap.innerHTML = rows.map((s,i)=>{
      const med = ['🥇','🥈','🥉'][i] || (i+1);
      const d   = DIFFS[s.diff] ? DIFFS[s.diff].n : '?';
      return '<div class="score-row'+(i===0?' first':'')+'">'+
               '<div class="score-rank">'+med+'</div>'+
               '<div class="score-name">'+escapeHTML(s.name||'ACE')+'</div>'+
               '<div class="score-meta"><span>SCORE <b>'+fmtInt(s.score)+'</b></span></div>'+
               '<div class="score-meta"><span>LV <b>'+s.level+'</b></span></div>'+
               '<div class="score-meta"><span>'+d+' · '+fmtTime(s.duration)+'</span></div>'+
             '</div>';
    }).join('');
  }
  el.scoreLifetime.innerHTML =
    'Missions: <b>'+fmtInt(DB.lifetime.games)+'</b> · Kills: <b>'+fmtInt(DB.lifetime.kills)+
    '</b> · Wins (100 levels): <b>'+fmtInt(DB.lifetime.wins)+'</b> · Best: <b>'+fmtInt(DB.lifetime.best)+'</b>';
}
function escapeHTML(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'"',"'":'&#39;'}[c]));
}

/* ============================ wiring ============================ */
function wireUI(){
  el.btnStart.addEventListener('click', ()=>{ SFX.unlock(); SFX.ui(); startGame(); });
  el.btnHow.addEventListener('click',   ()=>{ SFX.ui(); showOverlay('howto'); });
  el.btnHowBack.addEventListener('click',()=>{ SFX.ui(); showOverlay('menu'); });

  el.btnScores.addEventListener('click', ()=>{ SFX.ui(); renderScores(); showOverlay('scores'); });
  el.btnScoresBack.addEventListener('click', ()=>{ SFX.ui(); showOverlay('menu'); });

  el.btnPause.addEventListener('click', ()=>{ if(G.state==='playing') pauseGame(); });
  el.btnResume.addEventListener('click', resumeGame);
  el.btnRestart.addEventListener('click', restartMission);
  el.btnQuit.addEventListener('click', quitToMenu);

  el.btnRetry.addEventListener('click', restartMission);
  el.btnMenu.addEventListener('click', quitToMenu);

  el.btnSound.addEventListener('click', ()=>{
    G.settings.sound=!G.settings.sound;
    DB.settings.sound=G.settings.sound;
    persistDB();
    syncMenuFromSettings();
    SFX.ui();
    toast(G.settings.sound?'Sound on.':'Sound off.');
  });

  el.btnExport.addEventListener('click', exportDB);
  el.btnImport.addEventListener('click', ()=> el.importFile.click());
  el.importFile.addEventListener('change', e=>{
    const f = e.target.files && e.target.files[0];
    if (f) importDB(f);
    e.target.value='';
  });
  el.btnWipe.addEventListener('click', wipeDB);

  el.pilotName.addEventListener('input', ()=>{
    const v = el.pilotName.value.toUpperCase().replace(/[^A-Z0-9 _\-]/g,'').slice(0,12);
    if (v!==el.pilotName.value) el.pilotName.value=v;
    G.settings.name = v.trim() || 'ACE';
    DB.settings.name = G.settings.name;
    persistDB();
  });
}

/* ============================ boot ============================ */
function init(){
  loadDB();
  resize();
  buildMenu();
  wireUI();
  syncMenuFromSettings();
  showOverlay('menu');
  genSky();
  SFX.setEnabled(G.settings.sound);
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', ()=>setTimeout(resize,120));
}

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();

