'use strict';
/* ============================================================
   SPACE WAR — game.js  (pure vanilla JS, no framework)
   ------------------------------------------------------------
   STORAGE CONTRACT: db.js must expose window.SDB = {
     ready:Promise, getSettings():obj, saveSettings(obj),
     addScore(row):{rank}, getScores(limit):[], getLifetime():obj,
     clear():Promise|void
   }  If window.SDB is missing, a localStorage fallback with the
      identical API is installed below so the game still runs.
   ============================================================ */

(function installFallbackStorage(){
  if (window.SDB) return;
  const K='sw.';
  const read=k=>{try{return JSON.parse(localStorage.getItem(K+k));}catch(_){return null;}};
  const write=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v));}catch(_){}};
  const DEF={name:'ACE',char:0,theme:0,diff:1,sound:true,autoFire:true,shake:true};
  const cfg=()=>Object.assign({},DEF,read('settings')||{});
  const life=()=>Object.assign({games:0,kills:0,best:0},read('life')||{});
  window.SDB={
    ready:Promise.resolve(),
    getSettings:cfg,
    saveSettings:s=>write('settings',s),
    addScore(row){
      const list=read('sc')||[];
      const entry=Object.assign({date:new Date().toISOString()},row);
      list.push(entry); list.sort((a,b)=>b.score-a.score);
      const rank=list.indexOf(entry)+1;
      if(list.length>50) list.length=50;
      write('sc',list);
      const L=life(); L.games++; L.kills+=row.kills||0; L.best=Math.max(L.best,row.score); write('life',L);
      return {rank};
    },
    getScores(n=10){return (read('sc')||[]).slice(0,n);},
    getLifetime:life,
    clear(){Object.keys(localStorage).filter(k=>k.startsWith(K)).forEach(k=>localStorage.removeItem(k));}
  };
  window.SDB_BACKEND='local-fallback';
})();

/* ---------------- helpers ---------------- */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const irnd=(a,b)=>Math.floor(rnd(a,b+1));
const TAU=Math.PI*2;
const dist2=(a,b)=>{const x=a.x-b.x,y=a.y-b.y;return x*x+y*y;};

/* ---------------- static data ---------------- */
const CHARS=[
  {e:'🚀',name:'ROCKETEER',  desc:'Balanced all-rounder',        speed:430,rate:150,dmg:1,color:'#7be7ff'},
  {e:'🛸',name:'DISC RACER',  desc:'Very fast · delicate',       speed:540,rate:175,dmg:1,color:'#9ef01a'},
  {e:'✈️',name:'SKY ACE',     desc:'Steady rhythm gunner',       speed:450,rate:115,dmg:1,color:'#ffd166'},
  {e:'🦅',name:'NEON FALCON', desc:'Slow · heavy damage',        speed:385,rate:210,dmg:2,color:'#ff9a3d'},
  {e:'👨‍🚀',name:'COMMANDER',   desc:'Calm · forgiving',           speed:365,rate:150,dmg:1,color:'#c8b6ff'},
  {e:'🤖',name:'CHROME BOT',  desc:'Hyper rapid swarm shots',    speed:435,rate:78, dmg:1,color:'#ff6ec7'}
];

const THEMES=[
  {name:'CYBER CYAN',  css:{acc:'#22e6ff',acc2:'#ff2bd6',good:'#7bf1a8',bad:'#ff5d7a'}, hues:[190,315],bullet:'#54f3ff',alt:'#ff5ce1',star:'#bdf3ff',nebA:'#10204d',nebB:'#2b0b38'},
  {name:'SOLAR FLARE', css:{acc:'#ffb300',acc2:'#ff4e3e',good:'#ffd166',bad:'#ff3d5e'}, hues:[35,8],  bullet:'#ffcf5c',alt:'#ff6a3d',star:'#ffe9b0',nebA:'#3a1c05',nebB:'#330b14'},
  {name:'TOXIC BLOOM', css:{acc:'#7bf1a8',acc2:'#d4f73e',good:'#a7ffb0',bad:'#ff7ad9'}, hues:[125,75],bullet:'#8fffc0',alt:'#dcff4e',star:'#dfffce',nebA:'#0d3320',nebB:'#24300a'},
  {name:'ULTRAVIOLET', css:{acc:'#a06bff',acc2:'#4e7bff',good:'#6bffc9',bad:'#ff5da8'}, hues:[270,225],bullet:'#b795ff',alt:'#6b9bff',star:'#e3d2ff',nebA:'#1d0f45',nebB:'#0a1340'},
  {name:'CRIMSON NOVA',css:{acc:'#ff5d7a',acc2:'#ff9a3d',good:'#ffc46b',bad:'#ff4e6a'}, hues:[350,25], bullet:'#ff8ba0',alt:'#ffb05c',star:'#ffd9df',nebA:'#3d0a18',nebB:'#33150a'},
  {name:'SPECTRUM',    css:{acc:'#ffffff',acc2:'#aaaaaa',good:'#ffffff',bad:'#ffffff'}, hues:[0,180],  bullet:'#ffffff',alt:'#cccccc',star:'#ffffff',nebA:'#202040',nebB:'#201035',cycle:true,spin:28}
];

const DIFFS=[
  {n:'LITE', icon:'🌗', hp:.7,  spd:.85, fire:.85, score:.8 },
  {n:'CADET',icon:'🚀', hp:1,   spd:1,   fire:1,   score:1  },
  {n:'ACE',  icon:'🔥', hp:1.35,spd:1.15,fire:1.25,score:1.25},
  {n:'NIGHTMARE',icon:'💀',hp:1.85,spd:1.3,fire:1.45,score:1.5}
];

const FOES={
  grunt:{e:'👾',r:22,score:100,hp:w=>2+Math.floor(w*.6),  spd:85, fire:1.6,cost:2,   minW:1},
  diver:{e:'👽',r:20,score:150,hp:w=>3+Math.floor(w*.5),  spd:70, fire:0,  cost:3,   minW:2},
  comet:{e:'☄️',r:18,score:80, hp:w=>2+Math.floor(w*.3),  spd:120,fire:0,  cost:1.5, minW:3},
  octo: {e:'🐙',r:28,score:300,hp:w=>8+Math.floor(w*1.4), spd:45, fire:2.6,cost:6,   minW:4},
  ship: {e:'🛸',r:24,score:250,hp:w=>6+Math.floor(w),     spd:95, fire:2.2,cost:5,   minW:6},
  mini: {e:'🐙',r:12,score:50, hp:()=>1,                  spd:210,fire:0,  cost:0,   minW:0}
};

const BOSSES=[
  {e:'🐲',name:'VOID WYRM',  base:120,tier:1},
  {e:'👹',name:'CRIMSON ONI',base:170,tier:2},
  {e:'🛸',name:'MOTHERSHIP', base:230,tier:3}
];

const POWER_META={
  rapid :{e:'⚡',name:'RAPID FIRE'},
  triple:{e:'🔱',name:'TRIPLE SHOT'},
  pierce:{e:'🎯',name:'PIERCING'},
  shield:{e:'🛡️',name:'SHIELD'},
  heart :{e:'❤️',name:'HULL REPAIR'},
  bomb  :{e:'💣',name:'NOVA BOMB'},
  star  :{e:'⭐',name:'DOUBLE SCORE'}
};

/* ---------------- DOM refs ---------------- */
const canvas=$('game'), ctx=canvas.getContext('2d');
const el={
  hud:$('hud'),hudScore:$('hudScore'),hudBest:$('hudBest'),hudWave:$('hudWave'),
  hudCombo:$('hudCombo'),comboN:$('comboN'),hudLives:$('hudLives'),
  btnSound:$('btnSound'),btnPause:$('btnPause'),
  bossWrap:$('bossWrap'),bossName:$('bossName'),bossFill:$('bossFill'),
  hudPowers:$('hudPowers'),banner:$('banner'),
  menu:$('menu'),pilotName:$('pilotName'),charGrid:$('charGrid'),themeRow:$('themeRow'),diffRow:$('diffRow'),
  optSound:$('optSound'),optAuto:$('optAuto'),optShake:$('optShake'),
  mStatGames:$('mStatGames'),mStatKills:$('mStatKills'),mStatBest:$('mStatBest'),
  btnStart:$('btnStart'),btnScores:$('btnScores'),btnHow:$('btnHow'),
  backendBadge:$('backendBadge'),btnWipe:$('btnWipe'),
  scores:$('scores'),scoreTableWrap:$('scoreTableWrap'),scoreLifetime:$('scoreLifetime'),btnScoresBack:$('btnScoresBack'),
  howto:$('howto'),btnHowBack:$('btnHowBack'),
  pauseMenu:$('pauseMenu'),btnResume:$('btnResume'),btnRestart:$('btnRestart'),btnQuit:$('btnQuit'),
  gameover:$('gameover'),goName:$('goName'),goScore:$('goScore'),goRankLine:$('goRankLine'),
  goWave:$('goWave'),goKills:$('goKills'),goCombo:$('goCombo'),goTime:$('goTime'),goDiff:$('goDiff'),
  btnRetry:$('btnRetry'),btnMenu:$('btnMenu'),toast:$('toast')
};
const OVERLAYS=[el.menu,el.scores,el.howto,el.pauseMenu,el.gameover];

/* ---------------- game state ---------------- */
const G={
  running:false,paused:false,over:false,dying:false,deathT:0,time:0,
  W:0,H:0,dpr:1,
  score:0,best:0,wave:0,kills:0,combo:0,comboTimer:0,maxCombo:1,
  lives:3,maxLives:5,
  player:null,
  bullets:[],ebullets:[],enemies:[],powers:[],parts:[],texts:[],
  spawns:[],spawnTimer:0,phase:'idle',lull:0,boss:null,bossAddT:0,
  shake:0,flash:0,shakeOn:true,
  settings:{name:'ACE',char:0,theme:0,diff:1,sound:true,autoFire:true,shake:true},
  stars:[],blobs:[],pal:{}
};

/* ---------------- sizing / background ---------------- */
function resize(){
  G.dpr=Math.min(window.devicePixelRatio||1,2);
  G.W=window.innerWidth;G.H=window.innerHeight;
  canvas.width=G.W*G.dpr;canvas.height=G.H*G.dpr;
  canvas.style.width=G.W+'px';canvas.style.height=G.H+'px';
  genSky();
}
function genSky(){
  const f=clamp(G.W*G.H/(1280*720),.4,2);
  G.stars=[];
  const L=[[70,.3],[45,.6],[26,1]];
  L.forEach(([n,z])=>{
    const c=Math.round(n*f);
    for(let i=0;i<c;i++)G.stars.push({x:rnd(G.W),y:rnd(G.H),z,s:0.6+z*rnd(0.8,1.7),tw:rnd(TAU)});
  });
  G.blobs=[];
  for(let i=0;i<5;i++)G.blobs.push({x:rnd(G.W),y:rnd(G.H),r:rnd(180,380),drift:rnd(-14,14),hue:rnd(TAU)});
}
function updateSky(dt){
  for(const s of G.stars){
    s.y+=(34+s.z*52)*(s.z===1?1:0.55)*dt;
    if(s.y>G.H+4){s.y=-4;s.x=rnd(G.W);}
    s.tw+=dt*3;
  }
  for(const b of G.blobs){b.x+=b.drift*dt;if(b.x<-b.r)b.x=G.W+b.r;if(b.x>G.W+b.r)b.x=-b.r;b.hue+=dt*8;}
}

/* ---------------- palette resolution ---------------- */
function resolvePalette(){
  const t=THEMES[G.settings.theme]||THEMES[0];
  if(t.cycle){
    const h=(G.time*t.spin)%360;
    const hsl=(hh,l=62)=>hsl2(hh+ (t.hues[0]-h),100-Math.abs(l-60)*0.2,l);
    G.pal={bullet:hsl(h,66),alt:hsl(t.hues[1],55),star:'#ffffff',
      nebA:hsl(h,22),nebB:hsl(t.hues[1],20),bossGun:'#ffe27a'};
    const css={acc:hsl(h,70),acc2:hsl(t.hues[1],62),good:hsl(h,70),bad:`hsl(${(h+140)%360},95%,60%)`};
    applyCssVars(css);
  }else{
    G.pal={bullet:t.bullet,alt:t.alt,star:t.star,nebA:t.nebA,nebB:t.nebB,bossGun:t.alt};
  }
}
let lastCss='';
function applyCssVars(c){
  const key=c.acc+c.acc2;
  if(key===lastCss)return;lastCss=key;
  const rs=document.documentElement.style;
  rs.setProperty('--acc',c.acc);rs.setProperty('--acc2',c.acc2);
  rs.setProperty('--good',c.good);rs.setProperty('--bad',c.bad);
}
function hsl2(h,s,l){return `hsl(${((h%360)+360)%360} ${clamp(s,0,100)}% ${clamp(l,0,100)}%)`;}

/* ---------------- audio (procedural, zero assets) ---------------- */
let AC=null,master=null;
function ac(){
  if(!G.settings.sound)return null;
  try{
    if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.32;master.connect(AC.destination);}
    if(AC.state==='suspended')AC.resume();
    return AC;
  }catch(_){return null;}
}
function tone(f0,f1,dur,type='square',vol=.14,delay=0){
  const a=ac();if(!a)return;
  const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);
  if(f1)o.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);
}
function noiseBurst(dur=.25,vol=.22,freq=900){
  const a=ac();if(!a)return;
  const n=a.sampleRate*dur,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const src=a.createBufferSource();src.buffer=buf;
  const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=freq;
  const g=a.createGain();g.gain.value=vol;
  src.connect(fl);fl.connect(g);g.connect(master);src.start();
}
let lastShoot=0;
const sfx={
  shoot(){const n=performance.now();if(n-lastShoot<45)return;lastShoot=n;tone(rnd(700,900),180,.09,'square',.07);},
  enemyDie(){noiseBurst(.22,.18,rnd(500,1100));tone(300,60,.18,'sawtooth',.1);},
  hit(){tone(220,70,.25,'sawtooth',.2);noiseBurst(.3,.24,600);},
  shieldHit(){tone(600,900,.12,'triangle',.16);},
  power(){[523,659,784,1046].forEach((f,i)=>tone(f,f,.12,'triangle',.12,i*.06));},
  bomb(){noiseBurst(.7,.4,1400);tone(120,30,.7,'sawtooth',.28);},
  boss(){tone(160,50,1.1,'sawtooth',.24);[0,.25,.5].forEach(d=>tone(110,45,.5,'square',.14,d));},
  bossDown(){[880,660,440,220,110].forEach((f,i)=>tone(f,f*.6,.3,'sawtooth',.2,i*.09));noiseBurst(.6,.3,500);},
  ui(){tone(1200,1600,.06,'triangle',.08);},
  over(){[440,349,261,196,130].forEach((f,i)=>tone(f,f*.9,.4,'triangle',.18,i*.17));}
};

/* ---------------- settings ---------------- */
function saveSettings(){try{window.SDB.saveSettings(G.settings);}catch(_){}}
function applySettings(s){
  if(typeof s==='object'&&s){
    for(const k of Object.keys(G.settings)){
      if(typeof s[k]!== 'undefined')G.settings[k]=s[k];
    }
    G.settings.name=(G.settings.name||'ACE').toString().slice(0,12)||'ACE';
    G.settings.char=clamp(Math.round(G.settings.char),0,CHARS.length-1);
    G.settings.theme=clamp(Math.round(G.settings.theme),0,THEMES.length-1);
    G.settings.diff=clamp(Math.round(G.settings.diff),0,DIFFS.length-1);
    if(window.matchMedia&&matchMedia('(pointer: coarse)').matches&&typeof s.autoFire==='undefined')G.settings.autoFire=true;
  }
  G.shakeOn=G.settings.shake;
  const t=THEMES[G.settings.theme];if(t&&!t.cycle)applyCssVars(t.css);
  resolvePalette();hydrateMenu();
}

/* ---------------- menu builders ---------------- */
function buildMenu(){
  el.charGrid.innerHTML='';
  CHARS.forEach((c,i)=>{
    const b=document.createElement('button');b.className='char-card';
    b.innerHTML=`<div class="ce">${c.e}</div><div class="cn">${c.name}</div>
      <div class="cd">${c.desc}</div>
      <div class="statbar"><i style="width:${c.speed/540*100}%"></i></div>
      <div class="statbar"><i style="width:${1-c.rate/210*100}%;background:var(--acc2)"></i></div>
      <div class="statbar"><i style="width:${c.dmg/2*100}%;background:var(--bad)"></i></div>`;
    b.onclick=()=>{G.settings.char=i;saveSettings();sfx.ui();hydrateMenu();};
    el.charGrid.appendChild(b);
  });
  el.themeRow.innerHTML='';
  THEMES.forEach((t,i)=>{
    const w=document.createElement('button');w.className='swatch';w.title=t.name;
    w.innerHTML=`<span class="orb" style="background:conic-gradient(${t.css.acc},${t.css.acc2},${t.css.acc})"></span><span class="tn">${t.name}</span>`;
    w.onclick=()=>{G.settings.theme=i;saveSettings();resolvePalette();sfx.ui();hydrateMenu();};
    el.themeRow.appendChild(w);
  });
  el.diffRow.innerHTML='';
  DIFFS.forEach((d,i)=>{
    const b=document.createElement('button');b.className='diff-btn';
    b.innerHTML=`${d.icon}<span>${d.n}</span>`;
    b.onclick=()=>{G.settings.diff=i;saveSettings();sfx.ui();hydrateMenu();};
    el.diffRow.appendChild(b);
  });
  el.btnSound.textContent=G.settings.sound?'🔊':'🔇';
  hydrateMenu();
}
function hydrateMenu(){
  el.pilotName.value=G.settings.name;
  [...el.charGrid.children].forEach((b,i)=>b.classList.toggle('sel',i===G.settings.char));
  [...el.themeRow.children].forEach((b,i)=>b.classList.toggle('sel',i===G.settings.theme));
  [...el.diffRow.children].forEach((b,i)=>b.classList.toggle('sel',i===G.settings.diff));
  el.optSound.classList.toggle('on',G.settings.sound);
  el.optAuto.classList.toggle('on',G.settings.autoFire);
  el.optShake.classList.toggle('on',G.settings.shake);
  el.btnSound.textContent=G.settings.sound?'🔊':'🔇';
  let L={games:0,kills:0,best:0};
  try{L=window.SDB.getLifetime()||L;}catch(_){}
  el.mStatGames.textContent=L.games;el.mStatKills.textContent=L.kills;el.mStatBest.textContent=L.best;
  G.best=L.best;
}
function renderScores(){
  let rows=[];
  try{rows=window.SDB.getScores(10)||[];}catch(_){}
  let L={games:0,kills:0,best:0};
  try{L=window.SDB.getLifetime()||L;}catch(_){}
  el.scoreLifetime.innerHTML=`<span>🎮 ${L.games} missions</span><span>💥 ${L.kills} total kills</span><span>🏆 best ${L.best}</span>`;
  if(!rows.length){el.scoreTableWrap.innerHTML='<p class="dim" style="text-align:center">No missions logged yet — be the first legend!</p>';return;}
  el.scoreTableWrap.innerHTML=rows.map((r,i)=>{
    const medal=i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`;
    const d=(r.date||'').slice(0,10);
    return `<div class="srow ${i<3?'top'+i:''}">
      <span class="rk">${medal}</span>
      <span class="cn">${r.char||'🚀'} ${escapeHtml((r.name||'ACE').toUpperCase())}</span>
      <span class="sc">${Number(r.score||0).toLocaleString()}</span>
      <span class="wf">🌊${r.wave||0}</span>
      <span class="kl">💥${r.kills||0}</span>
      <span class="df">${r.diff||''}</span>
      <span class="dt">${d}</span></div>`;
  }).join('');
}
function escapeHtml(s){return String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'"'}[m]));}

/* ---------------- overlays / toast / banner ---------------- */
function showOverlay(o){
  OVERLAYS.forEach(x=>x.classList.add('hidden'));
  if(o)o.classList.remove('hidden');
  el.hud.classList.toggle('hidden',!(o===null||o===el.pauseMenu));
}
let toastT=null;
function toast(msg){
  el.toast.textContent=msg;el.toast.classList.add('show');
  clearTimeout(toastT);toastT=setTimeout(()=>el.toast.classList.remove('show'),2200);
}
function setBanner(big,small=''){
  el.banner.querySelector('b').textContent=big;
  el.banner.querySelector('span').textContent=small;
  el.banner.classList.remove('play');void el.banner.offsetWidth;
  el.banner.classList.add('show','play');
  clearTimeout(setBanner._t);
  setBanner._t=setTimeout(()=>el.banner.classList.remove('show','play'),2200);
}

/* ---------------- run control ---------------- */
function startRun(){
  G.running=true;G.paused=false;G.over=false;G.dying=false;G.time=0;
  G.score=0;G.wave=0;G.kills=0;G.combo=0;G.comboTimer=0;G.maxCombo=1;G.lives=3;
  G.bullets=[];G.ebullets=[];G.enemies=[];G.powers=[];G.parts=[];G.texts=[];
  G.spawns=[];G.boss=null;G.shake=0;G.flash=0;
  const c=CHARS[G.settings.char];
  G.player={x:G.W/2,y:G.H-110,vx:0,vy:0,c,cd:0,invuln:1.5,
    timers:{rapid:0,triple:0,pierce:0,star:0},shield:0,trailT:0};
  el.bossWrap.classList.add('hidden');
  el.hudPowers.innerHTML='';
  showOverlay(null);
  nextWave(true);
  toast(`${c.e} ${c.name.toUpperCase()} — GOOD HUNTING, ${G.settings.name.toUpperCase()}`);
}
function togglePause(force){
  if(!G.running||G.over)return;
  G.paused=force!==undefined?force:!G.paused;
  if(G.paused)showOverlay(el.pauseMenu);else showOverlay(null);
  sfx.ui();
}
function quitToMenu(){
  G.running=false;G.paused=false;G.over=false;G.boss=null;
  el.bossWrap.classList.add('hidden');
  hydrateMenu();renderScores();showOverlay(el.menu);
}

/* ---------------- waves & spawning ---------------- */
function waveHp(d){return d.hp;}
function nextWave(first){
  G.wave++;
  G.phase='build';G.spawns=[];G.spawnTimer=0.4;G.lull=0;
  if(G.wave%5===0){
    setBanner(`⚠ BOSS WAVE ${G.wave} ⚠`,'SOMETHING APPROACHES…');
    setTimeout(()=>{if(G.running&&!G.over)spawnBoss(G.wave/5-1);},1400);
    G.phase='bossintro';
  }else{
    buildWave(G.wave);
    setBanner(`WAVE ${G.wave}`,first?'SURVIVE THE SWARM':pickSub());
  }
}
function pickSub(){const a=['THEY KEEP COMING','CHAIN YOUR COMBO','STAY SHARP','NO MERCY','THE VOID STIRS'];return a[irnd(0,a.length-1)];}
function buildWave(n){
  const d=DIFFS[G.settings.diff];
  let pts=9+n*5,guard=0;
  const pool=Object.entries(FOES).filter(([k,f])=>f.cost>0&&n>=f.minW);
  const totalCost=pool.reduce((s,[,f])=>s+f.cost,0);
  let t=0.6;
  while(pts>0&&guard++<80){
    let pick=null;
    for(let tries=0;tries<12;tries++){
      const [k,f]=pool[irnd(0,pool.length-1)];
      if(f.cost<=pts){pick=[k,f];break;}
    }
    if(!pick)break;
    const [k,f]=pick;pts-=f.cost;
    const gap=clamp((rnd(.55,1.15))*(1.1-n*.035),.28,1.3)*d.fire;
    t+=gap*(k==='octo'||k==='ship'?1.6:1);
    G.spawns.push({kind:k,at:t});
  }
  G.spawns.sort((a,b)=>a.at-b.at);
}
function spawnFoe(kind,opts={}){
  const f=FOES[kind],n=Math.max(1,G.wave),d=DIFFS[G.settings.diff];
  let x,y,vx=0,vy=0;
  if(kind==='comet'){const dir=Math.random()<.5?-1:1;x=dir<0?-24:G.W+24;y=rnd(G.H*.12,G.H*.6);vx=dir*f.spd*1.3;vy=f.spd*.95;}
  else if(kind==='ship'){const dir=Math.random()<.5?-1:1;x=dir<0?-34:G.W+34;y=rnd(60,G.H*.4);vx=dir*f.spd;}
  else{x=rnd(44,G.W-44);y=-40;}
  const e=Object.assign({
    kind,e:f.e,x,y,vx,vy,r:f.r,hp:Math.max(1,Math.round(f.hp(n)*d.hp)),
    max:0,spd:f.spd*d.spd,cd:rnd(.8,2.4)/d.fire,seed:rnd(TAU),rot:0,burst:0,
    tx:x,entered:false
  },opts);
  e.max=e.hp;
  G.enemies.push(e);
  return e;
}
function spawnBoss(idx){
  const b=BOSSES[idx%BOSSES.length],tier=b.tier+Math.floor(idx/BOSSES.length);
  const hp=Math.round(b.base*(1+G.wave*.14)*DIFFS[G.settings.diff].hp*tier);
  G.boss={kind:'boss',e:b.e,name:b.name,x:G.W/2,y:-90,tx:G.W/2,ty:G.H*.22,
    r:54+tier*4,hp,max:hp,tier,vx:0,rot:0,phase:0,pt:2.8,fireT:0,burn:0};
  el.bossWrap.classList.remove('hidden');
  el.bossName.textContent=b.name;
  el.bossFill.style.width='100%';
  sfx.boss();
  G.shake=14;
}
function dropPower(x,y,forceKind){
  const keys=Object.keys(POWER_META);
  const k=forceKind&&POWER_META[forceKind]?forceKind:keys[irnd(0,keys.length-1)];
  G.powers.push({k,e:POWER_META[k].e,x:x??rnd(50,G.W-50),y:y??rnd(G.H*.2,G.H*.7),vy:rnd(22,50),seed:rnd(TAU)});

}

/* ---------------- scoring / combo / fx ---------------- */
function comboMult(){return Math.min(9,1+Math.floor(G.combo/3));}
function addScore(base){
  if(!G.player)return 0;
  const pts=Math.max(1,Math.round(base*comboMult()*(G.player.timers.star>0?2:1)*DIFFS[G.settings.diff].score));
  G.score+=pts;return pts;
}
function addCombo(){
  G.combo++;G.comboTimer=2.6;
  G.maxCombo=Math.max(G.maxCombo,comboMult());
}
function float(t,x,y){G.texts.push({t,x,y,vy:-42,ttl:.9,base:.9});}
function embers(x,y,emoji,n=8,col='#ffd166'){
  for(let i=0;i<n;i++){
    const a=rnd(TAU),s=rnd(40,260);
    G.parts.push({type:'em',e:Math.random()<.55?emoji:pickGlyph(),x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,
      rot:rnd(TAU),vr:rnd(-6,6),ttl:rnd(.4,.9),base:1,size:rnd(10,22),col});
  }
}
const GLYPHS='✦★·•∴◇';function pickGlyph(){return GLYPHS[irnd(0,GLYPHS.length-1)];}
function sparks(x,y,col,n=6){for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(30,190);G.parts.push({type:'dot',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,ttl:rnd(.2,.5),base:.5,size:rnd(1.5,3.5),col});}}
function ringFx(x,y,col){G.parts.push({type:'ring',x,y,r:6,vr:620,ttl:.6,base:.6,col});}

/* ---------------- player ---------------- */
function updatePlayer(dt){
  const p=G.player;if(!p||G.dying)return;
  const up=p.timers;up.rapid=Math.max(0,up.rapid-dt);up.triple=Math.max(0,up.triple-dt);
  up.pierce=Math.max(0,up.pierce-dt);up.star=Math.max(0,up.star-dt);
  p.shield=Math.max(0,p.shield-dt);p.invuln=Math.max(0,p.invuln-dt);
  if(p.hurtFlash)p.hurtFlash=Math.max(0,p.hurtFlash-dt);

  let mx=0,my=0;
  if(keys.has('ArrowLeft')||keys.has('KeyA'))mx--;
  if(keys.has('ArrowRight')||keys.has('KeyD'))mx++;
  if(keys.has('ArrowUp')||keys.has('KeyW'))my--;
  if(keys.has('ArrowDown')||keys.has('KeyS'))my++;
  if(ptr.active){mx=ptr.dx;my=ptr.dy;const m=Math.hypot(mx,my)||1;if(m>1){mx/=m;my/=m;}}
  const mag=Math.hypot(mx,my);
  const sx=(mag>.1?mx/Math.max(1,mag):0)*p.c.speed, sy=(mag>.1?my/Math.max(1,mag):0)*p.c.speed;
  p.vx+= (sx-p.vx)*Math.min(1,dt*10);
  p.vy+= (sy-p.vy)*Math.min(1,dt*10);
  p.x=clamp(p.x+p.vx*dt,22,G.W-22);
  p.y=clamp(p.y+p.vy*dt,70,G.H-30);

  const wantFire=G.settings.autoFire||keys.has('Space')||keys.has('KeyJ')||ptr.active;
  p.cd-=dt;
  if(wantFire&&p.cd<=0){
    shoot();
    p.cd=(p.c.rate/1000)*(up.rapid>0?.55:1);
  }
  p.trailT-=dt;
  if(p.trailT<=0&&(Math.abs(p.vx)>40||Math.abs(p.vy)>40)){
    G.parts.push({type:'dot',x:p.x+rnd(-3,3),y:p.y+18,vx:rnd(-15,15),vy:rnd(40,90),ttl:.4,base:.4,size:rnd(1,3),col:G.pal.bullet});
    p.trailT=.016;
  }
  updateHudPowers();
}
function shoot(){
  const p=G.player,up=p.timers;
  const spd=760,dmg=p.c.dmg;
  const mk=(ang)=>{const pierce=up.pierce>0?2:0;
    G.bullets.push({x:p.x,y:p.y-24,vx:Math.sin(ang)*spd,vy:-Math.cos(ang)*spd,
      dmg,pierce,r:5,ttl:2,col:pierce?G.pal.alt:'#ffffff',core:G.pal.bullet});};
  if(up.triple>0){mk(0);mk(-.28);mk(.28);}
  else mk(0);
  sfx.shoot();
  sparks(p.x,p.y-26,G.pal.bullet,2);
}
function damagePlayer(){
  const p=G.player;
  if(!p||p.invuln>0||G.dying)return;
  if(p.shield>0){
    p.shield=0;p.invuln=1.1;sfx.shieldHit();
    ringFx(p.x,p.y,'#7bd0ff');float('SHIELD DOWN',p.x,p.y-34);
    return;
  }
  G.lives--;p.invuln=2.2;p.hurtFlash=.4;
  G.shake=16;G.flash=.5;sfx.hit();
  embers(p.x,p.y,p.c.e,16,'#ff5d7a');ringFx(p.x,p.y,'#ff5d7a');
  float('HULL HIT!',p.x,p.y-34);
  G.combo=0;G.comboTimer=0;
  dropTimers(p,.4);
  if(G.lives<=0){G.dying=true;G.deathT=.9;embers(p.x,p.y,p.c.e,30,'#ffd166');sfx.bossDown();}
}
function dropTimers(p,f){for(const k of['rapid','triple','pierce','star'])p.timers[k]*=f;}
function applyPower(k,x,y){
  const p=G.player;
  float(POWER_META[k].name+'!',x??p.x,(y??p.y)-30);
  sfx.power();
  if(k==='rapid')p.timers.rapid=8;
  else if(k==='triple')p.timers.triple=8;
  else if(k==='pierce')p.timers.pierce=8;
  else if(k==='shield'){p.shield=14;ringFx(p.x,p.y,'#7bd0ff');}
  else if(k==='heart'){G.lives=Math.min(G.maxLives,G.lives+1);}
  else if(k==='star')p.timers.star=10;
  else if(k==='bomb')nova();
}
function nova(){
  const p=G.player;
  G.flash=1;G.shake=Math.max(G.shake,18);sfx.bomb();
  ringFx(p.x,p.y,'#ffffff');ringFx(p.x,p.y,G.pal.alt);
  for(const b of G.ebullets)sparks(b.x,b.y,'#ffd166',2);
  G.ebullets=[];
  [...G.enemies].forEach(e=>{e.hp-=6;if(e.hp<=0)killEnemy(e);else embers(e.x,e.y,e.e,4,'#ffffff');});
  if(G.boss){damageBoss(9);}
}

/* ---------------- bullets ---------------- */
function updateBullets(dt){
  for(let i=G.bullets.length-1;i>=0;i--){
    const b=G.bullets[i];
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.ttl-=dt;
    if(b.ttl<=0||b.y<-30||b.x<-30||b.x>G.W+30||b.y>G.H+20){G.bullets.splice(i,1);continue;}
    let consumed=false;
    for(const e of G.enemies){
      const rr=e.r+b.r;
      if(dist2(b,e)<rr*rr){
        e.hp-=b.dmg;sparks(b.x,b.y,b.core,3);
        if(e.hp<=0)killEnemy(e);
        if(b.pierce>0){b.pierce--;}else{consumed=true;}
        break;
      }
    }
    if(!consumed&&G.boss){
      const B=G.boss,rr=B.r+b.r;
      if(dist2(b,B)<rr*rr){damageBoss(b.dmg);sparks(b.x,b.y,b.core,3);
        if(b.pierce>0)b.pierce--;else consumed=true;}
    }
    if(consumed)G.bullets.splice(i,1);
  }
}
let eid=0;
function ebullet(x,y,vx,vy,col,r=6){G.ebullets.push({x,y,vx,vy,col,r,seed:rnd(TAU)});}
function updateEBullets(dt){
  const p=G.player;
  for(let i=G.ebullets.length-1;i>=0;i--){
    const b=G.ebullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.seed+=dt*4;
    if(b.y>G.H+20||b.y<-40||b.x<-40||b.x>G.W+40){G.ebullets.splice(i,1);continue;}
    if(p&&!G.dying){
      const rr=b.r+17;
      if(dist2(b,p)<rr*rr){G.ebullets.splice(i,1);damagePlayer();}
    }
  }
}

/* ---------------- enemies ---------------- */
function killEnemy(e,silent){
  e.dead=true;
  addCombo();
  const pts=addScore(FOES[e.kind].score);
  float('+'+pts,e.x,e.y);
  sfx.enemyDie();
  sparks(e.x,e.y,G.pal.alt,8);
  embers(e.x,e.y,e.e,10,'#ffb066');
  G.kills++;
  if(!silent){
    const roll=Math.random();
    const chance=e.kind==='octo'||e.kind==='ship'?.24:.1;
    if(roll<chance)dropPower(e.x,e.y);
  }
  if(e.kind==='octo'&&G.enemies.length<24){
    for(let i=0;i<3;i++)spawnFoe('mini',{x:e.x+Math.cos(i/3*TAU)*22,y:e.y+Math.sin(i/3*TAU)*22});
  }
  G.shake=Math.max(G.shake,e.kind==='octo'?8:4);
}
function updateEnemies(dt){
  const p=G.player,t=G.time;
  for(let i=G.enemies.length-1;i>=0;i--){
    const e=G.enemies[i];
    if(e.dead){G.enemies.splice(i,1);continue;}
    const d=DIFFS[G.settings.diff];
    e.rot+=dt*(e.kind==='comet'?3.2:.4);
    switch(e.kind){
      case 'grunt':
        e.vx=Math.sin(t*2.4+e.seed)*70;
        e.x+=e.vx*dt;e.y+=e.spd*dt;
        e.cd-=dt;
        if(e.cd<=0&&e.y>0&&e.y<G.H*.8&&p){aimShot(e,560);e.cd=FOES.grunt.fire*rnd(.8,1.3)/d.fire;}
        break;
      case 'diver':{
        if(p){const dx=p.x-e.x,dy=p.y-e.y,m=Math.hypot(dx,dy)||1;
          e.vx+=(dx/m)*420*dt;e.vy+=(dy/m)*420*dt;}
        e.x+=e.vx*dt;e.y+=e.vy*dt;
        break;}
      case 'comet':
        e.x+=e.vx*dt;e.y+=e.vy*dt;
        if(Math.random()<dt*22)G.parts.push({type:'dot',x:e.x,y:e.y,vx:rnd(-20,20),vy:rnd(-20,20),ttl:.3,base:.3,size:rnd(1,3),col:'#ffd166'});
        break;
      case 'octo':
        e.x+=Math.sin(t*1.6+e.seed)*36*dt;
        e.y+=e.spd*.7*dt;
        e.cd-=dt;
        if(e.cd<=0&&e.y>0&&p){
          for(let k=-1;k<=1;k++)ebullet(e.x,e.y+14,Math.sin(k*.5)*120,180,G.pal.alt,5);
          e.cd=FOES.octo.fire/d.fire;
        }
        break;
      case 'ship':{
        if(!e.entered){
          e.x+=e.vx*dt;
          if((e.vx>0&&e.x>=e.tx)||(e.vx<0&&e.x<=e.tx)){e.entered=true;e.tx=rnd(90,G.W-90);}
        }else{
          e.x+=Math.sin(t*2+e.seed)*90*dt;
          e.tx=clamp(e.x,60,G.W-60);
          e.y+=Math.sin(t*1.3+e.seed)*26*dt;
          e.cd-=dt;
          if(e.cd<=0&&e.y>0){
            e.burst=3;e.cd=FOES.ship.fire/d.fire;
          }
          if(e.burst>0){
            e.bt=(e.bt||0)-dt;
            if(e.bt<=0){
              const ang=p?Math.atan2(p.y-e.y,p.x-e.x):(Math.PI/2);
              ebullet(e.x,e.y+16,Math.cos(ang)*430,Math.sin(ang)*430,'#ff8ba0',6);
              sparks(e.x,e.y+16,'#ff8ba0',2);
              e.burst--;e.bt=.14;
            }
          }
        }
        break;}
      case 'mini':{
        if(p){const dx=p.x-e.x,dy=p.y-e.y,m=Math.hypot(dx,dy)||1;
          e.x+=dx/m*e.spd*dt;e.y+=dy/m*e.spd*dt;}
        break;}
    }
    e.x=clamp(e.x,-40,G.W+40);
    if(e.y>G.H+50||e.dead){G.enemies.splice(i,1);continue;}
    if(p&&!G.dying&&e.kind!=='comet'){
      const rr=e.r+15;
      if(dist2(e,p)<rr*rr){
        if(e.kind!=='ship'){killEnemy(e,true);}
        damagePlayer();
      }
    }
  }
}
function aimShot(e,spd,col){
  const p=G.player;if(!p)return;
  const a=Math.atan2(p.y-e.y,p.x-e.x);
  ebullet(e.x,e.y+12,Math.cos(a)*spd,Math.sin(a)*spd,col||'#ff7ad9',6);
}

/* ---------------- boss ---------------- */
function damageBoss(d){
  const B=G.boss;if(!B)return;
  B.hp-=d;B.burn=.1;
  el.bossFill.style.width=clamp(B.hp/B.max*100,0,100)+'%';
  if(B.hp<=0){
    const pts=addScore(3500+B.tier*2200+G.wave*150);
    float('+'+pts,B.x,B.y);
    addCombo();addCombo();
    sfx.bossDown();
    embers(B.x,B.y,B.e,34,'#ffd166');embers(B.x,B.y,'💫',18,'#ff9a3d');
    ringFx(B.x,B.y,'#ffffff');ringFx(B.x,B.y,G.pal.alt);
    G.flash=.8;G.shake=26;G.kills++;
    dropPower(B.x-60,B.y,'heart');
    dropPower(B.x,B.y,Math.random()<.5?'bomb':'star');
    dropPower(B.x+60,B.y);
    setBanner('🏆 BOSS DESTROYED',`+${pts} PTS`);
    G.boss=null;el.bossWrap.classList.add('hidden');
    G.ebullets.length=Math.min(G.ebullets.length,4);
    G.phase='lull';G.lull=2.6;
  }
}
function updateBoss(dt){
  const B=G.boss;if(!B)return;
  const p=G.player,t=G.time,d=DIFFS[G.settings.diff];
  B.rot=Math.sin(t*1.4)*.12;
  B.ty=G.H*.22+Math.sin(t*.9)*24;
  if(B.y<B.ty)B.y+=90*dt;
  B.pt-=dt;B.fireT-=dt;B.burn=Math.max(0,B.burn-dt);
  const phases=['chase','ring','spread','summon'];
  const ph=phases[B.phase%phases.length];
  if(B.pt<=0){
    B.phase++;B.pt=[2.2,2.8,2.8,2.4][B.phase%4];
    if(ph==='summon'&&G.enemies.length<14){
      const n=2+Math.min(2,Math.floor(G.wave/10));
      for(let i=0;i<n;i++)spawnFoe(Math.random()<.6?'grunt':'diver',{x:B.x+(i-(n/2))*70,y:B.y+50});
    }
  }
  if(ph==='ring'&&B.fireT<=0){
    const n=10+B.tier*3,off=t;
    for(let i=0;i<n;i++){
      const a=off+i/n*TAU;
      ebullet(B.x,B.y,Math.cos(a)*150,Math.sin(a)*150,'#ffb35c',6);
    }
    sfx.boss();B.fireT=1.35/d.fire;
  }else if(ph==='spread'&&B.fireT<=0){
    const base=p?Math.atan2(p.y-B.y,p.x-B.x):Math.PI/2;
    for(let k=-2;k<=2;k++){
      const a=base+k*.17;
      ebullet(B.x,B.y,Math.cos(a)*330,Math.sin(a)*330,'#ff5d7a',6);
    }
    B.fireT=.85/d.fire;
  }else if(ph==='chase'&&B.fireT<=0){
    const a=p?Math.atan2(p.y-B.y,p.x-B.x):Math.PI/2;
    ebullet(B.x,B.y,Math.cos(a)*420,Math.sin(a)*420,G.pal.bossGun,7);
    B.fireT=.5/d.fire;
  }
  B.x+=Math.sin(t*.7)*40*dt+Math.sign(B.tx-B.x)*Math.min(Math.abs(B.tx-B.x),70)*dt;
  B.tx+=Math.sin(t*.45)*150*dt*.2;
  B.tx=clamp(B.tx,80,G.W-80);
  if(p&&!G.dying){
    const rr=B.r+16;
    if(dist2(B,p)<rr*rr)damagePlayer();
  }
  G.bossAddT-=dt;
  if(G.bossAddT<=0&&G.enemies.length<8){
    spawnFoe('grunted' in FOES?'grunt':'grunt',{x:rnd(50,G.W-50)});
    G.bossAddT=9;
  }
}

/* ---------------- powers / fx ---------------- */
function updatePowers(dt){
  const p=G.player,t=G.time;
  for(let i=G.powers.length-1;i>=0;i--){
    const w=G.powers[i];
    w.y+=w.vy*dt;w.vy=Math.min(w.vy+14*dt,70);
    w.seed+=dt*2.4;
    if(w.y>G.H+30){G.powers.splice(i,1);continue;}
    if(p&&!G.dying){
      const rr=34;
      if(dist2(w,p)<rr*rr){applyPower(w.k,w.x,w.y);G.powers.splice(i,1);}
    }
  }
}
function updateFx(dt){
  for(let i=G.parts.length-1;i>=0;i--){
    const q=G.parts[i];q.ttl-=dt;
    if(q.ttl<=0){G.parts.splice(i,1);continue;}
    if(q.type==='ring'){q.r+=q.vr*dt;q.vr*=.96;continue;}
    q.x+=q.vx*dt;q.y+=q.vy*dt;
    if(q.type==='em'){q.vx*=.985;q.vy*=.985+q? 0:0;q.rot+=q.vr*dt;}
    else{q.vx*=.97;q.vy*=.97;}
  }
  for(let i=G.texts.length-1;i>=0;i--){
    const T=G.texts[i];T.ttl-=dt;T.y+=T.vy*dt;T.vy*=.96;
    if(T.ttl<=0)G.texts.splice(i,1);
  }
  G.shake*=Math.pow(.0018,dt);if(G.shake<.15)G.shake=0;
  G.flash=Math.max(0,G.flash-dt*2.4);
}

/* ---------------- director ---------------- */
function updateDirector(dt){
  if(G.phase==='build'){
    G.spawnTimer+=dt;
    while(G.spawns.length&&G.spawns[0].at<=G.spawnTimer){
      if(G.enemies.length>=26)break;
      spawnFoe(G.spawns.shift().kind);
    }
    if(!G.spawns.length&&!G.enemies.length){
      G.phase='lull';G.lull=2.2;
      if(G.wave%5!==0)setBanner('WAVE CLEAR','GET READY…');
    }
  }else if(G.phase==='lull'){
    G.lull-=dt;
    if(G.lull<=0)nextWave(false);
  }else if(G.phase==='bossintro'&&G.boss){
    G.phase='boss';
  }else if(G.phase==='boss'&&G.boss){
    G.bossAddT-=0;// handled in updateBoss
  }
}

/* ---------------- HUD ---------------- */
function updateHUD(){
  el.hudScore.textContent=Math.round(G.score).toLocaleString();
  el.hudBest.textContent=Math.max(G.best,Math.round(G.score)).toLocaleString();
  el.hudWave.textContent=G.wave;
  const m=comboMult();
  el.comboN.textContent=m;
  el.hudCombo.classList.toggle('hot',m>=4);
  let h='';
  for(let i=0;i<G.maxLives;i++)h+=i<G.lives?'❤️':'🖤';
  el.hudLives.textContent=h;
}
const powerChips={};
function updateHudPowers(){
  const p=G.player;if(!p)return;
  const map={rapid:p.timers.rapid,triple:p.timers.triple,pierce:p.timers.pierce,shield:p.shield,star:p.timers.star,bomb:null,heart:null};
  for(const k in map){
    if(!map[k]||map[k]<=0){const c=powerChips[k];if(c){c.remove();delete powerChips[k];}continue;}
    let c=powerChips[k];
    if(!c){
      c=document.createElement('div');c.className='pow-chip';
      c.innerHTML=`<span class="pe">${POWER_META[k].e}</span><span class="pt"></span>`;
      el.hudPowers.appendChild(c);powerChips[k]=c;
    }
    c.querySelector('.pt').textContent=Math.ceil(map[k])+'s';
    c.classList.toggle('low',map[k]<3);
  }
}

/* ---------------- render ---------------- */
function render(){
  const dpr=G.dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  let ox=0,oy=0;
  if(G.shakeOn&&G.shake>0){ox=rnd(-G.shake,G.shake);oy=rnd(-G.shake,G.shake);}
  ctx.save();ctx.translate(ox,oy);
  drawBg();
  drawPowers();
  drawEnemies();
  drawBoss();
  drawEBullets();
  drawBullets();
  drawPlayer();
  drawFx();
  ctx.restore();
  if(G.flash>0){ctx.fillStyle=`rgba(255,255,255,${G.flash*.5})`;ctx.fillRect(0,0,G.W,G.H);}
}
function drawBg(){
  const g=ctx.createLinearGradient(0,0,0,G.H);
  g.addColorStop(0,'#05010f');g.addColorStop(.55,G.pal.nebA||'#0d0822');g.addColorStop(1,G.pal.nebB||'#05010f');
  ctx.fillStyle=g;ctx.fillRect(-40,-40,G.W+80,G.H+80);
  ctx.globalCompositeOperation='lighter';
  for(const b of G.blobs){
    const rg=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);
    const hue=A=>A;
    rg.addColorStop(0,hexA(A=>A));// placeholder replaced below
    ctx.restore?.();
    break;
  }
  ctx.globalCompositeOperation='source-over';
  drawBlobs();
  drawStars();
}
function hexA(){return 'transparent';}
function drawBlobs(){
  ctx.globalCompositeOperation='lighter';
  const pal=G.pal;
  for(const b of G.blobs){
    const colA=pal.nebA,colB=pal.nebB;
    const rg=ctx.createRadialGradient(b.x,b.y,10,b.x,b.y,b.r);
    const alpha=.16+Math.sin(b.hue)*.05;
    rg.addColorStop(0,mix(colA,alpha));rg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=rg;
    ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();
    const rg2=ctx.createRadialGradient(G.W-b.x,b.y,10,G.W-b.x,b.y,b.r*.7);
    rg2.addColorStop(0,mix(colB,alpha*.8));rg2.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=rg2;
    ctx.beginPath();ctx.arc(G.W-b.x,b.y,b.r*.7,0,TAU);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
}
function mix(hexOrHsl,a){
  if(!hexOrHsl)return 'rgba(255,255,255,0)';
  if(hexOrHsl.startsWith('hsl')){
    const m=hexOrHsl.match(/hsl$(-?\d+(?:\.\d+)?)\s+([\d.]+)%\s+([\d.]+)%$/);
    if(m)return `hsla(${m[1]},${m[2]}%,${m[3]}%,${a})`;
  }
  const h=hexOrHsl.replace('#','');
  const n=h.length===3?h.split('').map(c=>c+c).join(''):h;
  const r=parseInt(n.slice(0,2),16),g=parseInt(n.slice(2,4),16),b=parseInt(n.slice(4,6),16);
  return `rgba(${r},${g},${b},${a})`;
}
function drawStars(){
  for(const s of G.stars){
    const a=.25+s.z*.5+Math.sin(s.tw)*.15;
    ctx.fillStyle=`rgba(255,255,255,${clamp(a,0,1)})`;
    if(s.z===1&&s.s>2){ctx.shadowColor='#fff';ctx.shadowBlur=6;}
    ctx.beginPath();ctx.arc(s.x,s.y,s.s,0,TAU);ctx.fill();
    ctx.shadowBlur=0;
  }
}
function emoji(e,x,y,size,rot=0,alpha=1,glow=null){
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.translate(x,y);ctx.rotate(rot);
  ctx.font=`${size}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(glow){ctx.shadowColor=glow;ctx.shadowBlur=size*.7;}
  ctx.fillText(e,0,0);
  ctx.restore();
}
function drawPlayer(){
  const p=G.player;if(!p||G.dying)return;
  const blink=p.invuln>0&&Math.floor(G.time*14)%2===0?.35:1;
  const thrust=(Math.abs(p.vx)+Math.abs(p.vy))>60?1:0;
  if(thrust){
    const gy=p.y+20;
    ctx.save();ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(p.x,gy,2,p.x,gy,26);
    g.addColorStop(0,'rgba(255,230,150,.9)');g.addColorStop(1,'rgba(255,120,40,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,gy,26,0,TAU);ctx.fill();ctx.restore();
  }
  emoji(p.c.e,p.x,p.y,34,clamp(p.vx/900,-.35,.35),blink,p.c.color);
  if(p.shield>0){
    const a=clamp(p.shield/14,0,1)*(.55+Math.sin(G.time*6)*.15);
    ctx.save();ctx.strokeStyle=`rgba(123,208,255,${a})`;ctx.lineWidth=2.5;
    ctx.shadowColor='#7bd0ff';ctx.shadowBlur=18;
    ctx.beginPath();ctx.arc(p.x,p.y,34,0,TAU);ctx.stroke();ctx.restore();
  }
  if(p.pierceNow){}
}
function drawEnemies(){
  for(const e of G.enemies){
    if(e.kind==='comet'){emoji(e.e,e.x,e.y,e.r*1.5,e.rot,1,'#ffd166');drawGhostComet(e);continue;}
    if(e.kind==='octo'||e.kind==='mini')emoji(e.e,e.x,e.y,e.r*1.7,e.rot*.4,1,'#c78bff');
    else emoji(e.e,e.x,e.y,e.r*1.6,Math.sin(G.time*3+e.seed)*.12,1,'#ff9ecb');
    if(e.max>1&&e.hp<e.max){
      const w=e.r*1.6,pct=clamp(e.hp/e.max,0,1);
      ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(e.x-w/2,e.y-e.r-10,w,4);
      ctx.fillStyle=pct>.5?'#7bf1a8':pct>.25?'#ffd166':'#ff5d7a';
      ctx.fillRect(e.x-w/2,e.y-e.r-10,w*pct,4);
    }
  }
}
function drawGhostComet(e){
  const dir=Math.sign(e.vx)||1;
  ctx.save();ctx.globalAlpha=.35;ctx.translate(e.x-dir*16,e.y);
  const g=ctx.createRadialGradient(0,0,2,0,0,18);
  g.addColorStop(0,'rgba(255,190,90,.9)');g.addColorStop(1,'rgba(255,120,40,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,18,0,TAU);ctx.fill();ctx.restore();
}
function drawBoss(){
  const B=G.boss;if(!B)return;
  emoji(B.e,B.x,B.y,B.r*2.05,B.rot,1,B.burn>0?'#ffffff':G.pal.bossGun);
  ctx.save();ctx.strokeStyle='rgba(255,93,122,.5)';ctx.lineWidth=3;
  ctx.shadowColor='#ff5d7a';ctx.shadowBlur=22;
  ctx.beginPath();ctx.arc(B.x,B.y,B.r*1.25,G.time,G.time+Math.PI*1.6);ctx.stroke();ctx.restore();
  if(B.burn>0){ctx.fillStyle='rgba(255,120,120,.18)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,TAU);ctx.fill();}
}
function drawBullets(){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const b of G.bullets){
    const a=Math.atan2(b.vy,b.vx)+Math.PI/2;
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);
    ctx.shadowColor=b.core;ctx.shadowBlur=12;
    ctx.fillStyle=b.core;
    ctx.beginPath();ctx.ellipse(0,0,3.4,11,0,0,TAU);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.95)';
    ctx.beginPath();ctx.ellipse(0,-1,1.8,7,0,0,TAU);ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function drawEBullets(){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const b of G.ebullets){
    ctx.shadowColor=b.col;ctx.shadowBlur=12;
    ctx.fillStyle=b.col;
    ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.beginPath();ctx.arc(b.x,b.y,b.r*.45,0,TAU);ctx.fill();
  }
  ctx.restore();
}
function drawPowers(){
  for(const w of G.powers){
    const bob=Math.sin(w.seed)*5;
    ctx.save();ctx.translate(w.x,w.y+bob);
    ctx.shadowColor=G.pal.alt;ctx.shadowBlur=22;
    ctx.strokeStyle=G.pal.alt;ctx.globalAlpha=.5+Math.sin(w.seed*2)*.2;
    ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,24,0,TAU);ctx.stroke();
    ctx.restore();
    emoji(w.e,0,0,0);// noop guard
    emoji(w.e,w.x,w.y+bob,26,Math.sin(w.seed)*.2,1,G.pal.alt);
  }
}
function drawFx(){
  for(const q of G.parts){
    const a=clamp(q.ttl/q.base,0,1);
    if(q.type==='dot'){
      ctx.globalAlpha=a;ctx.fillStyle=q.col;ctx.shadowColor=q.col;ctx.shadowBlur=6;
      ctx.beginPath();ctx.arc(q.x,q.y,q.size,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;
    }else if(q.type==='em'){
      emoji(q.e,q.x,q.y,q.size,q.rot,a,q.col);
    }else if(q.type==='ring'){
      ctx.globalAlpha=a;ctx.strokeStyle=q.col;ctx.lineWidth=4*a+1;
      ctx.shadowColor=q.col;ctx.shadowBlur=24;
      ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,TAU);ctx.stroke();
      ctx.shadowBlur=0;ctx.globalAlpha=1;
    }
  }
  ctx.save();ctx.textAlign='center';ctx.font='800 20px "Segoe UI",system-ui,sans-serif';
  for(const T of G.texts){
    const a=clamp(T.ttl/T.base,0,1);
    ctx.globalAlpha=a;
    ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.65)';
    ctx.strokeText(T.t,T.x,T.y);
    ctx.fillStyle=G.comboTimer>0&&T.t.startsWith('+')?'#ffe066':'#eaf6ff';
    ctx.fillText(T.t,T.x,T.y);
  }
  ctx.restore();
}

/* ---------------- input ---------------- */
const keys=new Set();
const ptr={active:false,id:null,dx:0,dy:0,sx:0,sy:0,plx:0,ply:0};
window.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&G.running)e.preventDefault();
  if(e.repeat)return;
  keys.add(e.code);
  if(e.code==='KeyP'||e.code==='Escape')togglePause();
  if(e.code==='Enter'){
    if(!el.menu.classList.contains('hidden'))startRun();
    else if(!el.gameover.classList.contains('hidden'))startRun();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>keys.clear());
canvas.addEventListener('pointerdown',e=>{
  if(!G.running||G.paused)return;
  ptr.active=true;ptr.id=e.pointerId;ptr.sx=e.clientX;ptr.sy=e.clientY;
  ptr.plx=G.player.x;ptr.ply=G.player.y;ptr.dx=0;ptr.dy=0;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(!ptr.active||e.pointerId!==ptr.id)return;
  const k=.55;
  ptr.dx=(e.clientX-ptr.sx)*k;ptr.dy=(e.clientY-ptr.sy)*k;
});
const endPtr=e=>{
  if(e&&e.pointerId!==ptr.id)return;
  ptr.active=false;ptr.dx=0;ptr.dy=0;
};
canvas.addEventListener('pointerup',endPtr);
canvas.addEventListener('pointercancel',endPtr);
canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)togglePause(true);});

/* ---------------- main loop ---------------- */
let lastTs=0;
function frame(ts){
  requestAnimationFrame(frame);
  const dt=Math.min(.034,((ts-lastTs)||16)/1000);lastTs=ts;
  updateSky(dt);
  resolvePalette();
  if(!G.running){ctx.setTransform(G.dpr,0,0,G.dpr,0,0);drawBg();return;}
  if(G.paused)return;
  G.time+=dt;
  if(G.comboTimer>0){G.comboTimer-=dt;if(G.comboTimer<=0)G.combo=0;}
  if(!G.dying){
    updatePlayer(dt);
    updateDirector(dt);
    updateBoss(dt);
  }else{
    G.deathT-=dt;
    if(G.deathT<=0){gameOver();return;}
  }
  updateEnemies(dt);
  updateBullets(dt);
  updateEBullets(dt);
  updatePowers(dt);
  updateFx(dt);
  updateHUD();
  render();
}
function gameOver(){
  G.running=false;G.over=true;G.dying=false;
  sfx.over();
  const secs=Math.round(G.time);
  const mm=Math.floor(secs/60),ss=String(secs%60).padStart(2,'0');
  let res={rank:'—'};
  try{
    res=window.SDB.addScore({
      name:(G.settings.name||'ACE').toUpperCase(),
      score:Math.round(G.score),wave:G.wave,kills:G.kills,
      maxCombo:G.maxCombo,timeSec:secs,
      diff:DIFFS[G.settings.diff].icon+' '+DIFFS[G.settings.diff].n,
      char:CHARS[G.settings.char].e
    })||{};
  }catch(err){console.warn('score save failed',err);}
  el.goName.textContent=`${CHARS[G.settings.char].e} ${G.settings.name.toUpperCase()}`;
  el.goScore.textContent=Math.round(G.score).toLocaleString();
  el.goRankLine.textContent=res.rank&&res.rank<=10?`🏅 RANK #${res.rank} PILOT`:res.rank?`RANK #${res.rank}`:'UNRANKED';
  el.goWave.textContent=G.wave;el.goKills.textContent=G.kills;
  el.goCombo.textContent='×'+G.maxCombo;el.goTime.textContent=`${mm}:${ss}`;
  el.goDiff.textContent=DIFFS[G.settings.diff].icon+' '+DIFFS[G.settings.diff].n;
  el.bossWrap.classList.add('hidden');
  showOverlay(el.gameover);
  hydrateMenu();
}

/* ---------------- UI wiring ---------------- */
function bind(){
  el.btnStart.onclick=()=>{
    G.settings.name=el.pilotName.value.trim()||'ACE';saveSettings();
    sfx.ui();startRun();
  };
  el.btnScores.onclick=()=>{sfx.ui();renderScores();showOverlay(el.scores);};
  el.btnHow.onclick=()=>{sfx.ui();showOverlay(el.howto);};
  el.btnScoresBack.onclick=()=>{sfx.ui();showOverlay(el.menu);};
  el.btnHowBack.onclick=()=>{sfx.ui();showOverlay(el.menu);};
  el.btnPause.onclick=()=>togglePause();
  el.btnSound.onclick=()=>{
    G.settings.sound=!G.settings.sound;saveSettings();
    el.btnSound.textContent=G.settings.sound?'🔊':'🔇';
    if(ac())sfx.ui();toast(G.settings.sound?'🔊 SOUND ON':'🔇 SOUND OFF');
  };
  el.optSound.onclick=()=>{G.settings.sound=!G.settings.sound;saveSettings();el.optSound.classList.toggle('on',G.settings.sound);el.btnSound.textContent=G.settings.sound?'🔊':'🔇';sfx.ui();};
  el.optAuto.onclick=()=>{G.settings.autoFire=!G.settings.autoFire;saveSettings();el.optAuto.classList.toggle('on',G.settings.autoFire);sfx.ui();};
  el.optShake.onclick=()=>{G.settings.shake=!G.settings.shake;saveSettings();el.optShake.classList.toggle('on',G.settings.shake);G.shakeOn=G.settings.shake;sfx.ui();};
  el.btnResume.onclick=()=>togglePause(false);
  el.btnRestart.onclick=()=>{sfx.ui();startRun();};
  el.btnQuit.onclick=()=>{sfx.ui();quitToMenu();};
  el.btnRetry.onclick=()=>{sfx.ui();startRun();};
  el.btnMenu.onclick=()=>{sfx.ui();quitToMenu();};
  el.btnWipe.onclick=async()=>{
    if(!confirm('🗑 Erase ALL Space War progress, settings and high scores?'))return;
    try{if(window.SDB&&window.SDB.clear)await window.SDB.clear();}catch(_){}
    localStorage.clear();
    toast('🗑 DATA WIPED');
    setTimeout(()=>location.reload(),600);
  };
  window.addEventListener('resize',resize);
}

/* ---------------- boot ---------------- */
async function boot(){
  resize();
  buildMenu();
  bind();
  try{
    if(window.SDB&&window.SDB.ready)await window.SDB.ready;
    applySettings(window.SDB.getSettings());
    el.backendBadge.textContent='STORAGE: '+(window.SDB_BACKEND?String(window.SDB_BACKEND).toUpperCase():'SQLITE (sql.js)');
  }catch(err){
    console.warn('SQLite unavailable, using fallback.',err);
    el.backendBadge.textContent='STORAGE: FALLBACK (offline)';
    applySettings(null);
  }
  hydrateMenu();
  requestAnimationFrame(frame);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();

/* expose for debugging */
window.SPACE_WAR={G,startRun,gameOver};

