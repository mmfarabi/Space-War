/* ============================================================================
   SPACE WAR — Complete Browser Space Shooter (HTML5 Canvas + Pure JS + JSON)
   100 Waves | 100 Unique Emoji Bosses | 6 Ships | WebAudio SFX | db.json Store
   ============================================================================ */

(() => {
  'use strict';

  const LOGICAL_W = 600;
  const LOGICAL_H = 800;

  /* --------------------------------------------------------------------------
     1. SECTORS (10 Color-Themed Galaxies across Waves 1–100)
     -------------------------------------------------------------------------- */
  const SECTORS_DATA = [
    { id: 1, name: 'Neon Orbit', bg1: '#071426', bg2: '#040814', nebula: 'rgba(0, 245, 212, 0.16)', accent: '#00f5d4' },
    { id: 2, name: 'Crimson Asteroid Belt', bg1: '#230a10', bg2: '#090308', nebula: 'rgba(255, 84, 0, 0.17)', accent: '#ff5400' },
    { id: 3, name: 'Toxic Nebula', bg1: '#091f14', bg2: '#030b08', nebula: 'rgba(112, 224, 0, 0.16)', accent: '#70e000' },
    { id: 4, name: 'Abyssal Deep Space', bg1: '#07102c', bg2: '#030512', nebula: 'rgba(0, 187, 249, 0.18)', accent: '#00bbf9' },
    { id: 5, name: 'Frozen Void', bg1: '#0b1e2e', bg2: '#050a14', nebula: 'rgba(144, 224, 239, 0.18)', accent: '#90e0ef' },
    { id: 6, name: 'Cyber-Grid Matrix', bg1: '#1d0833', bg2: '#070312', nebula: 'rgba(241, 91, 181, 0.18)', accent: '#f15bb5' },
    { id: 7, name: 'Phantom Rift', bg1: '#1a0a1f', bg2: '#07030b', nebula: 'rgba(155, 93, 229, 0.18)', accent: '#9b5de5' },
    { id: 8, name: 'Solar Pantheon', bg1: '#261804', bg2: '#0a0702', nebula: 'rgba(255, 190, 11, 0.18)', accent: '#ffbe0b' },
    { id: 9, name: 'Nuclear Chaos', bg1: '#26061c', bg2: '#090208', nebula: 'rgba(255, 0, 110, 0.2)', accent: '#ff006e' },
    { id: 10, name: 'Cosmic Singularity', bg1: '#15082e', bg2: '#020208', nebula: 'rgba(255, 255, 255, 0.14)', accent: '#00f5d4' }
  ];

  /* --------------------------------------------------------------------------
     2. PLAYABLE STARFIGHTER CHARACTERS (Distinct Emojis & Color Combos)
     -------------------------------------------------------------------------- */
  const SHIPS_DATA = [
    {
      id: 'nova',
      name: 'Nova Striker',
      emoji: '🚀',
      cost: 0,
      colors: ['#00f5d4', '#00bbf9'],
      speed: 375,
      hpBonus: 0,
      shieldBonus: 0,
      weaponType: 'twin',
      desc: 'Balanced twin-laser starfighter with crisp neon cyan thrusters.'
    },
    {
      id: 'solar',
      name: 'Solar Comet',
      emoji: '🌠',
      cost: 0,
      colors: ['#ffbe0b', '#ff5400'],
      speed: 365,
      hpBonus: 10,
      shieldBonus: 0,
      weaponType: 'spread',
      desc: 'Wide 3-way plasma fan ideal for clearing dense enemy formations.'
    },
    {
      id: 'morpho',
      name: 'Cyber Morpho',
      emoji: '🦋',
      cost: 350,
      colors: ['#f15bb5', '#9b5de5'],
      speed: 425,
      hpBonus: 0,
      shieldBonus: 15,
      weaponType: 'pierce',
      desc: 'Ultra-agile interceptor firing high-velocity piercing magenta bolts.'
    },
    {
      id: 'viper',
      name: 'Aqua Viper',
      emoji: '🐬',
      cost: 650,
      colors: ['#38b000', '#00f5d4'],
      speed: 390,
      hpBonus: 20,
      shieldBonus: 20,
      weaponType: 'homing',
      desc: 'Dual blasters paired with autonomous bio-torpedoes that seek targets.'
    },
    {
      id: 'aegis',
      name: 'Aegis Titan',
      emoji: '🛡️',
      cost: 1100,
      colors: ['#90e0ef', '#ffffff'],
      speed: 340,
      hpBonus: 55,
      shieldBonus: 45,
      weaponType: 'cryo',
      desc: 'Heavy armored vanguard with reinforced shields and cryo-burst shells.'
    },
    {
      id: 'phoenix',
      name: 'Cosmic Phoenix',
      emoji: '🦚',
      cost: 1800,
      colors: ['#ff006e', '#ffbe0b'],
      speed: 410,
      hpBonus: 40,
      shieldBonus: 40,
      weaponType: 'prism',
      desc: 'Apex celestial vessel unleashing a 5-beam prismatic energy storm.'
    }
  ];

  /* --------------------------------------------------------------------------
     3. ALL 100 UNIQUE BOSSES (1 Unique Boss per Wave Level 1–100)
     -------------------------------------------------------------------------- */
  const BOSSES_DATA = [
    // Sector 1: Neon Orbit (1–10)
    { level: 1, name: 'Orbital Spy', title: 'Scout Satellite', emoji: '🛰️', colors: ['#00f5d4', '#00bbf9', '#72efdd'], pattern: 'single_aim', move: 'sine', lore: 'An abandoned orbital relay hijacked by rogue AI code.' },
    { level: 2, name: 'Gear Crusher', title: 'Clockwork Marauder', emoji: '⚙️', colors: ['#00bbf9', '#4cc9f0', '#a8dadc'], pattern: 'cross_burst', move: 'sine', lore: 'Spinning titanium cogs launch pressurized plasma rivets.' },
    { level: 3, name: 'Bolt Viper', title: 'Scrapyard Interceptor', emoji: '🔩', colors: ['#48cae4', '#00f5d4', '#caf0f8'], pattern: 'spread_3', move: 'hover_dash', lore: 'High-speed scavenger forged from orbital station hulls.' },
    { level: 4, name: 'Cyber Hornet', title: 'Hive Striker', emoji: '🐝', colors: ['#ffbe0b', '#00f5d4', '#fde047'], pattern: 'single_aim', move: 'figure8', lore: 'Buzzes through radar blind spots firing stinger darts.' },
    { level: 5, name: 'Night Wing', title: 'Lunar Stalker', emoji: '🦇', colors: ['#7209b7', '#00f5d4', '#b5179e'], pattern: 'spread_3', move: 'stalk', lore: 'Hunts patrol fighters under the dark crescent of Moon-9.' },
    { level: 6, name: 'Void Weaver', title: 'Web Gunner', emoji: '🕷️', colors: ['#4cc9f0', '#4361ee', '#80ffdb'], pattern: 'ring_nova', move: 'sine', lore: 'Spins geometric plasma webs across orbital flight lanes.' },
    { level: 7, name: 'Ion Scorpion', title: 'Tail-Laser Sentinel', emoji: '🦂', colors: ['#00f5d4', '#ff9e00', '#ffbe0b'], pattern: 'laser_sweep', move: 'stalk', lore: 'Locks on with twin claws before sweeping a focused ion beam.' },
    { level: 8, name: 'Tin Automaton', title: 'Factory Enforcer', emoji: '🤖', colors: ['#3a86ff', '#00f5d4', '#90e0ef'], pattern: 'summoner', move: 'sine', lore: 'Produces disposable micro-drones directly from its chest bay.' },
    { level: 9, name: 'Saucer Zero', title: 'Recon Disc', emoji: '🛸', colors: ['#00f5d4', '#9b5de5', '#00bbf9'], pattern: 'spiral', move: 'circle_orbit', lore: 'Classic alien scout saucer upgraded with rotating photon emitters.' },
    { level: 10, name: 'Pixel Overlord', title: 'Sector 1 Titan', emoji: '👾', colors: ['#00f5d4', '#ff006e', '#ffbe0b'], pattern: 'chaos_multi', move: 'figure8', lore: 'Supreme arcade warlord guarding the exit gate of Neon Orbit.' },

    // Sector 2: Crimson Asteroid Belt (11–20)
    { level: 11, name: 'Meteor Golem', title: 'Crater Crusher', emoji: '🪨', colors: ['#ff5400', '#9e2a2b', '#ff9e00'], pattern: 'ring_nova', move: 'sine', lore: 'Sentient asteroid core encased in molten iron plates.' },
    { level: 12, name: 'Claw Titan', title: 'Armored Pincer', emoji: '🦀', colors: ['#ff0054', '#ff5400', '#ff8500'], pattern: 'spread_3', move: 'stalk', lore: 'Crushes freighters inside the dense Crimson Belt.' },
    { level: 13, name: 'Magma Snapper', title: 'Thermal Raider', emoji: '🦞', colors: ['#ff4d00', '#ffbe0b', '#ff7b00'], pattern: 'cross_burst', move: 'hover_dash', lore: 'Superheated crustacean mech boiling with plasma fluid.' },
    { level: 14, name: 'Plasma Cobra', title: 'Venomous Coil', emoji: '🐍', colors: ['#ff5400', '#70e000', '#ff9e00'], pattern: 'spiral', move: 'figure8', lore: 'Slithers rapidly while spraying serpentine acid flares.' },
    { level: 15, name: 'Ember Sprite', title: 'Flare Phantom', emoji: '🔥', colors: ['#ff9e00', '#ff0054', '#ffd166'], pattern: 'dash_charge', move: 'teleport', lore: 'Living solar flame that blinks across space to ambush pilots.' },
    { level: 16, name: 'Blast Keg', title: 'Demolition Rig', emoji: '🧨', colors: ['#ef233c', '#ffbe0b', '#ff5400'], pattern: 'ring_nova', move: 'sine', lore: 'Unstable munitions freighter dripping volatile spark shells.' },
    { level: 17, name: 'Dread Mine', title: 'Doomsday Warhead', emoji: '💣', colors: ['#ff0054', '#2b2d42', '#ff7b00'], pattern: 'cross_burst', move: 'circle_orbit', lore: 'Self-propelled naval space mine with radial detonation ports.' },
    { level: 18, name: 'Caldera Core', title: 'Eruption Engine', emoji: '🌋', colors: ['#d90429', '#ff9e00', '#ff5400'], pattern: 'summoner', move: 'sine', lore: 'Miniaturized volcanic moon spewing burning slag drones.' },
    { level: 19, name: 'Comet Juggernaut', title: 'Blazing Asteroid', emoji: '☄️', colors: ['#ff7b00', '#00bbf9', '#ffbe0b'], pattern: 'dash_charge', move: 'hover_dash', lore: 'Hurtling cosmic boulder steered by thermite thrusters.' },
    { level: 20, name: 'Oni Warlord', title: 'Sector 2 Titan', emoji: '👹', colors: ['#ff0054', '#ffbe0b', '#ff5400'], pattern: 'chaos_multi', move: 'stalk', lore: 'Furious crimson demon commanding the Asteroid Armada.' },

    // Sector 3: Toxic Nebula (21–30)
    { level: 21, name: 'Spore Queen', title: 'Bio-Plague Core', emoji: '🦠', colors: ['#70e000', '#00f5d4', '#ccff33'], pattern: 'ring_nova', move: 'sine', lore: 'Mutated cosmic microbe drifting through acidic gas clouds.' },
    { level: 22, name: 'Acid Beetle', title: 'Carapace Tank', emoji: '🪲', colors: ['#38b000', '#9ef01a', '#70e000'], pattern: 'spread_3', move: 'stalk', lore: 'Thick chitin shields shrug off unupgraded kinetic rounds.' },
    { level: 23, name: 'Needle Drone', title: 'Siphon Mosquito', emoji: '🦟', colors: ['#9ef01a', '#ff006e', '#ccff33'], pattern: 'single_aim', move: 'figure8', lore: 'Agile bio-drone firing razor-sharp energy needles.' },
    { level: 24, name: 'Iron Roach', title: 'Immortal Scavenger', emoji: '🪳', colors: ['#70e000', '#ffbe0b', '#aacc00'], pattern: 'dash_charge', move: 'hover_dash', lore: 'Survives radiation storms and charges relentlessly.' },
    { level: 25, name: 'Neon Gecko', title: 'Camouflage Sniper', emoji: '🦎', colors: ['#00f5d4', '#70e000', '#b5e48c'], pattern: 'laser_sweep', move: 'teleport', lore: 'Phases through toxic mist before firing precision emerald beams.' },
    { level: 26, name: 'Swamp Leviathan', title: 'Jaw Destroyer', emoji: '🐊', colors: ['#38b000', '#007200', '#9ef01a'], pattern: 'spread_5', move: 'stalk', lore: 'Massive armored bio-cruiser patrolling the nebula core.' },
    { level: 27, name: 'Thorn Sentinel', title: 'Needle Barrage', emoji: '🌵', colors: ['#55a630', '#ffbe0b', '#80b918'], pattern: 'cross_burst', move: 'circle_orbit', lore: 'Bio-engineered turret bristling with plasma spines.' },
    { level: 28, name: 'Toxic Cap', title: 'Spore Burst', emoji: '🍄', colors: ['#70e000', '#ff006e', '#d9ed92'], pattern: 'spiral', move: 'sine', lore: 'Releases hypnotic spiraling rings of corrosive plasma.' },
    { level: 29, name: 'Biohazard Core', title: 'Mutagen Reactor', emoji: '☣️', colors: ['#ccff33', '#38b000', '#ffff3f'], pattern: 'homing_orbs', move: 'figure8', lore: 'Containment vessel leaking seeker mutagen spheres.' },
    { level: 30, name: 'Goblin Mech-Duke', title: 'Sector 3 Titan', emoji: '👺', colors: ['#70e000', '#ff0054', '#ccff33'], pattern: 'chaos_multi', move: 'hover_dash', lore: 'Cunning bio-mechanical warlord of the Toxic Nebula.' },

    // Sector 4: Abyssal Deep Space (31–40)
    { level: 31, name: 'Kraken Node', title: 'Eight-Arm Gunner', emoji: '🐙', colors: ['#00bbf9', '#7209b7', '#4cc9f0'], pattern: 'cross_burst', move: 'sine', lore: 'Multi-turret organic dreadnought from dark ocean worlds.' },
    { level: 32, name: 'Void Squid', title: 'Ink-Cloud Assassin', emoji: '🦑', colors: ['#4361ee', '#f72585', '#4cc9f0'], pattern: 'dash_charge', move: 'teleport', lore: 'Darts unpredictably from dark matter ink clouds.' },
    { level: 33, name: 'Laser Shark', title: 'Hyper-Fin Predator', emoji: '🦈', colors: ['#00bbf9', '#ff006e', '#90e0ef'], pattern: 'laser_sweep', move: 'stalk', lore: 'Apex cyber-predator equipped with dorsal ion cannons.' },
    { level: 34, name: 'Star Whale', title: 'Sonar Colossus', emoji: '🐳', colors: ['#0077b6', '#00f5d4', '#caf0f8'], pattern: 'ring_nova', move: 'sine', lore: 'Ancient space leviathan emitting resonant shockwave pulses.' },
    { level: 35, name: 'Spiral Nautilus', title: 'Shell Bastion', emoji: '🐚', colors: ['#4cc9f0', '#ffbe0b', '#90e0ef'], pattern: 'spiral', move: 'circle_orbit', lore: 'Fortified spiral cruiser channeling deep-space currents.' },
    { level: 36, name: 'Spike Puffer', title: 'Radial Minefield', emoji: '🐡', colors: ['#00b4d8', '#ffbe0b', '#ffd166'], pattern: 'ring_nova', move: 'hover_dash', lore: 'Swells with energy before bursting into spikes of light.' },
    { level: 37, name: 'Dread Anchor', title: 'Gravity Sinker', emoji: '⚓', colors: ['#48cae4', '#3a0ca3', '#00bbf9'], pattern: 'homing_orbs', move: 'stalk', lore: 'Heavy gravitational pylon pulling stray debris into orbit.' },
    { level: 38, name: 'Tsunami Orb', title: 'Tidal Surge', emoji: '🌊', colors: ['#0096c7', '#00f5d4', '#ade8f4'], pattern: 'spread_5', move: 'figure8', lore: 'Crashing wave of condensed deuterium plasma.' },
    { level: 39, name: 'Trident Warden', title: 'Abyssal Spear', emoji: '🔱', colors: ['#00bbf9', '#ffbe0b', '#4cc9f0'], pattern: 'spread_3', move: 'hover_dash', lore: 'Three-pronged royal interceptor guarding the Deep Gate.' },
    { level: 40, name: 'Abyssal Sea-Wyrm', title: 'Sector 4 Titan', emoji: '🐲', colors: ['#00f5d4', '#4361ee', '#72efdd'], pattern: 'chaos_multi', move: 'figure8', lore: 'Mythic deep-space serpent ruling the Abyssal Trench.' },

    // Sector 5: Frozen Void (41–50)
    { level: 41, name: 'Frost Crystal', title: 'Subzero Prism', emoji: '❄️', colors: ['#caf0f8', '#00bbf9', '#ffffff'], pattern: 'cross_burst', move: 'circle_orbit', lore: 'Geometric ice satellite refracting deadly cryo-lasers.' },
    { level: 42, name: 'Cryo Golem', title: 'Blizzard Sentinel', emoji: '☃️', colors: ['#90e0ef', '#48cae4', '#e0fbfc'], pattern: 'spread_5', move: 'sine', lore: 'Deceptively cheerful exterior hiding triple hailstorm mortars.' },
    { level: 43, name: 'Glacier Cube', title: 'Cryo Monolith', emoji: '🧊', colors: ['#ade8f4', '#0077b6', '#caf0f8'], pattern: 'ring_nova', move: 'stalk', lore: 'Massive drifting ice vault firing frozen shrapnel.' },
    { level: 44, name: 'Frost Wolf', title: 'Howling Hunter', emoji: '🐺', colors: ['#90e0ef', '#9b5de5', '#e0fbfc'], pattern: 'dash_charge', move: 'hover_dash', lore: 'Relentless pack leader stalking ships across frozen asteroids.' },
    { level: 45, name: 'Arctic Owl', title: 'Silent Sniper', emoji: '🦉', colors: ['#caf0f8', '#ffbe0b', '#90e0ef'], pattern: 'laser_sweep', move: 'teleport', lore: 'Tracks thermal signatures across absolute-zero darkness.' },
    { level: 46, name: 'Polar Dreadnought', title: 'Tundra Heavy', emoji: '🐻', colors: ['#e0fbfc', '#00b4d8', '#ffffff'], pattern: 'summoner', move: 'sine', lore: 'Heavy glacial carrier releasing frost-mite interceptors.' },
    { level: 47, name: 'Diamond Prism', title: 'Refraction Beam', emoji: '💎', colors: ['#4cc9f0', '#f72585', '#caf0f8'], pattern: 'spiral', move: 'circle_orbit', lore: 'Splits incoming starlight into sweeping rainbow arcs.' },
    { level: 48, name: 'Gale Spirit', title: 'Cryo Vortex', emoji: '🌬️', colors: ['#90e0ef', '#00f5d4', '#ade8f4'], pattern: 'homing_orbs', move: 'figure8', lore: 'Freezing solar wind storm launching tracking ice orbs.' },
    { level: 49, name: 'Hailstorm Cloud', title: 'Frozen Barrage', emoji: '🌨️', colors: ['#caf0f8', '#4361ee', '#ffffff'], pattern: 'spread_5', move: 'stalk', lore: 'Supercooled nebula front raining relentless sleet bolts.' },
    { level: 50, name: 'Ice Queen Astra', title: 'Sector 5 Titan', emoji: '👸', colors: ['#caf0f8', '#00bbf9', '#f72585'], pattern: 'chaos_multi', move: 'teleport', lore: 'Sovereign Empress of the Frozen Void.' },

    // Sector 6: Cyber-Grid Matrix (51–60)
    { level: 51, name: 'Volt Phantom', title: 'Arc Striker', emoji: '⚡', colors: ['#ffbe0b', '#f15bb5', '#00f5d4'], pattern: 'dash_charge', move: 'teleport', lore: 'Pure high-voltage surge jumping across grid nodes.' },
    { level: 52, name: 'Mag-Core', title: 'Polarity Disruptor', emoji: '🧲', colors: ['#ff006e', '#00bbf9', '#f15bb5'], pattern: 'homing_orbs', move: 'sine', lore: 'Bends electromagnetic fields to curve seeker orbs.' },
    { level: 53, name: 'Hyper Cell', title: 'Overcharge Unit', emoji: '🔋', colors: ['#38b000', '#00f5d4', '#ffbe0b'], pattern: 'ring_nova', move: 'circle_orbit', lore: 'Overclocked fusion battery discharging radial arcs.' },
    { level: 54, name: 'Relay Matrix', title: 'Signal Jammer', emoji: '📡', colors: ['#9b5de5', '#00bbf9', '#f15bb5'], pattern: 'laser_sweep', move: 'stalk', lore: 'Sweeps high-gain microwave beams across the sector.' },
    { level: 55, name: 'Rogue Mainframe', title: 'Firewall Guardian', emoji: '🖥️', colors: ['#f15bb5', '#00f5d4', '#9b5de5'], pattern: 'summoner', move: 'sine', lore: 'Sentient server node deploying automated antivirus drones.' },
    { level: 56, name: 'Arcade Specter', title: 'Glitch Controller', emoji: '🕹️', colors: ['#ff006e', '#ffbe0b', '#00f5d4'], pattern: 'spiral', move: 'figure8', lore: 'Warps digital space with retro bullet choreography.' },
    { level: 57, name: 'Neon Oracle', title: 'Predictor Sphere', emoji: '🔮', colors: ['#9b5de5', '#f15bb5', '#00bbf9'], pattern: 'spread_5', move: 'circle_orbit', lore: 'Calculates flight vectors before firing predictive salvos.' },
    { level: 58, name: 'Cyber Oculus', title: 'Lock-On Watcher', emoji: '🧿', colors: ['#00bbf9', '#f15bb5', '#ffffff'], pattern: 'laser_sweep', move: 'stalk', lore: 'All-seeing surveillance core armed with twin thermal lasers.' },
    { level: 59, name: 'Helix AI', title: 'Self-Evolving Bot', emoji: '🧬', colors: ['#00f5d4', '#f15bb5', '#9b5de5'], pattern: 'spiral', move: 'figure8', lore: 'Rewrites its combat algorithms in real time.' },
    { level: 60, name: 'Omega Cortex', title: 'Sector 6 Titan', emoji: '🧠', colors: ['#f15bb5', '#00f5d4', '#ffbe0b'], pattern: 'chaos_multi', move: 'teleport', lore: 'Central neural supercomputer controlling the Cyber-Grid.' },

    // Sector 7: Phantom Rift (61–70)
    { level: 61, name: 'Phantom Wraith', title: 'Phase Shifter', emoji: '👻', colors: ['#c77dff', '#e0aaff', '#ffffff'], pattern: 'homing_orbs', move: 'teleport', lore: 'Spectral anomaly drifting between dimensional planes.' },
    { level: 62, name: 'Bone Harvester', title: 'Grim Striker', emoji: '💀', colors: ['#e0aaff', '#ff006e', '#ffffff'], pattern: 'spread_5', move: 'stalk', lore: 'Dreaded skull cruiser built from derelict flagship hulls.' },
    { level: 63, name: 'Dread Corsair', title: 'Pirate Flagship', emoji: '☠️', colors: ['#9b5de5', '#ff5400', '#ffd166'], pattern: 'cross_burst', move: 'hover_dash', lore: 'Legendary ghost pirate raiding outer rim convoys.' },
    { level: 64, name: 'Chaos Jester', title: 'Wildcard Bomber', emoji: '🤡', colors: ['#ff006e', '#ffbe0b', '#00f5d4'], pattern: 'spiral', move: 'figure8', lore: 'Maniacal trickster tossing erratic multicolored salvos.' },
    { level: 65, name: 'Twin Masque', title: 'Dual Personality', emoji: '🎭', colors: ['#c77dff', '#00bbf9', '#f72585'], pattern: 'ring_nova', move: 'sine', lore: 'Alternates calmly between defense and sudden storm bursts.' },
    { level: 66, name: 'Rift Spiderweb', title: 'Gravity Trap', emoji: '🕸️', colors: ['#9d4edd', '#caf0f8', '#e0aaff'], pattern: 'cross_burst', move: 'circle_orbit', lore: 'Interdimensional lattice ensnaring careless starships.' },
    { level: 67, name: 'Crimson Drop', title: 'Vampire Core', emoji: '🩸', colors: ['#d90429', '#9b5de5', '#ff4d6d'], pattern: 'homing_orbs', move: 'stalk', lore: 'Feeds on ambient hull energy to fuel crimson seekers.' },
    { level: 68, name: 'Obsidian Casket', title: 'Undead Carrier', emoji: '⚰️', colors: ['#7b2cbf', '#ff006e', '#c77dff'], pattern: 'summoner', move: 'sine', lore: 'Ancient sealed sarcophagus unleashing phantom escorts.' },
    { level: 69, name: 'Eldritch Eye', title: 'Void Stare', emoji: '👁️', colors: ['#e0aaff', '#ff006e', '#00f5d4'], pattern: 'laser_sweep', move: 'stalk', lore: 'Peers across the Rift with a devastating disintegration gaze.' },
    { level: 70, name: 'Baron Nocturne', title: 'Sector 7 Titan', emoji: '🧛', colors: ['#ff006e', '#9b5de5', '#ffffff'], pattern: 'chaos_multi', move: 'teleport', lore: 'Immortal vampire lord ruling the Phantom Rift.' },

    // Sector 8: Solar Pantheon (71–80)
    { level: 71, name: 'Solar Flare', title: 'Corona Emitter', emoji: '☀️', colors: ['#ffbe0b', '#ff5400', '#fff3b0'], pattern: 'ring_nova', move: 'circle_orbit', lore: 'Blazing fusion orb burning at stellar core temperatures.' },
    { level: 72, name: 'Helios Avatar', title: 'Blinding Sentinel', emoji: '🌞', colors: ['#ffd166', '#ff7b00', '#ffffff'], pattern: 'spiral', move: 'sine', lore: 'Radiant sun guardian projecting sweeping golden helices.' },
    { level: 73, name: 'Star Marshal', title: 'Golden Bomber', emoji: '⭐', colors: ['#ffbe0b', '#00bbf9', '#ffe66d'], pattern: 'cross_burst', move: 'figure8', lore: 'Five-pointed star battleship firing synchronized volleys.' },
    { level: 74, name: 'Supernova Core', title: 'Burst Star', emoji: '🌟', colors: ['#ffe66d', '#ff006e', '#ffffff'], pattern: 'ring_nova', move: 'hover_dash', lore: 'Collapsing white-hot star exploding into radial shockwaves.' },
    { level: 75, name: 'Orbit Halo', title: 'Spinning Rings', emoji: '💫', colors: ['#ffbe0b', '#00f5d4', '#ffd166'], pattern: 'spiral', move: 'circle_orbit', lore: 'Gyroscopic celestial ring accelerating photon projectiles.' },
    { level: 76, name: 'Photon Swarm', title: 'Prism Dancer', emoji: '✨', colors: ['#ffffff', '#ffbe0b', '#00f5d4'], pattern: 'homing_orbs', move: 'teleport', lore: 'Cluster of sentient light motes weaving radiant seekers.' },
    { level: 77, name: 'Leo Dreadnought', title: 'Solar Mane', emoji: '🦁', colors: ['#ff9e00', '#ffbe0b', '#ff5400'], pattern: 'dash_charge', move: 'stalk', lore: 'Fierce flagship roaring forward with blazing corona armor.' },
    { level: 78, name: 'Sun Tiger', title: 'Plasma Claws', emoji: '🐯', colors: ['#ff7b00', '#ff0054', '#ffbe0b'], pattern: 'spread_5', move: 'hover_dash', lore: 'Strikes with ferocious 5-way solar claw slashes.' },
    { level: 79, name: 'Golden Falcon', title: 'Dive Bomber', emoji: '🦅', colors: ['#ffbe0b', '#00bbf9', '#fff3b0'], pattern: 'laser_sweep', move: 'figure8', lore: 'High-altitude interceptor sweeping twin sunbeam cannons.' },
    { level: 80, name: 'Aurelius Sun-Dragon', title: 'Sector 8 Titan', emoji: '🐉', colors: ['#ffbe0b', '#ff0054', '#ffffff'], pattern: 'chaos_multi', move: 'figure8', lore: 'Celestial dragon forged in the heart of a dying sun.' },

    // Sector 9: Nuclear Chaos (81–90)
    { level: 81, name: 'Fission Core', title: 'Meltdown Reactor', emoji: '☢️', colors: ['#ffff3f', '#ff006e', '#70e000'], pattern: 'ring_nova', move: 'circle_orbit', lore: 'Critical-mass warcore emitting blinding gamma rings.' },
    { level: 82, name: 'Shockwave Prime', title: 'Impact Titan', emoji: '💥', colors: ['#ff006e', '#ffbe0b', '#ff5400'], pattern: 'cross_burst', move: 'hover_dash', lore: 'Perpetual kinetic detonation suspended in containment.' },
    { level: 83, name: 'Hyper Cyclone', title: 'Bullet Tornado', emoji: '🌪️', colors: ['#00f5d4', '#ff006e', '#caf0f8'], pattern: 'spiral', move: 'figure8', lore: 'Raging vortex flinging spinning walls of antimatter.' },
    { level: 84, name: 'Thunder Nimbus', title: 'Storm Bringer', emoji: '🌩️', colors: ['#ffbe0b', '#9b5de5', '#00bbf9'], pattern: 'laser_sweep', move: 'sine', lore: 'Supercharged storm cloud raining megavolt lightning.' },
    { level: 85, name: 'Cyber Rex', title: 'Apex Destroyer', emoji: '🦖', colors: ['#ff006e', '#70e000', '#ffbe0b'], pattern: 'dash_charge', move: 'stalk', lore: 'Cybernetic apex titan charging straight through formations.' },
    { level: 86, name: 'Titan Brachio', title: 'Heavy Siege', emoji: '🦕', colors: ['#3a86ff', '#ff006e', '#00f5d4'], pattern: 'summoner', move: 'sine', lore: 'Colossal carrier deploying heavy orbital turret pods.' },
    { level: 87, name: 'Mech Kong', title: 'Seismic Smasher', emoji: '🦍', colors: ['#ff5400', '#ff006e', '#ffbe0b'], pattern: 'spread_5', move: 'hover_dash', lore: 'Armored colossus hurling dense salvos of molten slag.' },
    { level: 88, name: 'Siege Rhino', title: 'Shield Rammer', emoji: '🦏', colors: ['#00bbf9', '#ff006e', '#ffffff'], pattern: 'dash_charge', move: 'stalk', lore: 'Unstoppable battering ram reinforced with heavy plating.' },
    { level: 89, name: 'Twin Blade Mech', title: 'Cross-Slash', emoji: '⚔️', colors: ['#ff006e', '#00f5d4', '#ffffff'], pattern: 'cross_burst', move: 'teleport', lore: 'Blademaster AI slicing space with intersecting X-beams.' },
    { level: 90, name: 'Xeno Imperator', title: 'Sector 9 Titan', emoji: '👽', colors: ['#70e000', '#ff006e', '#00f5d4'], pattern: 'chaos_multi', move: 'teleport', lore: 'Supreme alien grand admiral commanding the Chaos Fleet.' },

    // Sector 10: Cosmic Singularity (91–100)
    { level: 91, name: 'Eclipse Shadow', title: 'Darkness Shroud', emoji: '🌑', colors: ['#9b5de5', '#00f5d4', '#c77dff'], pattern: 'homing_orbs', move: 'sine', lore: 'Blots out nearby stars while launching dark-matter seekers.' },
    { level: 92, name: 'Twilight Twins', title: 'Duality Engine', emoji: '🌗', colors: ['#ffbe0b', '#9b5de5', '#00f5d4'], pattern: 'spread_5', move: 'figure8', lore: 'Half solar fury, half void ice—switching salvos seamlessly.' },
    { level: 93, name: 'Blood Moon', title: 'Tidal Singularity', emoji: '🌕', colors: ['#ff006e', '#ffbe0b', '#ff4d6d'], pattern: 'ring_nova', move: 'circle_orbit', lore: 'Crimson supermoon radiating overwhelming tidal pulses.' },
    { level: 94, name: 'Ringed Saturn', title: 'Orbital Bastion', emoji: '🪐', colors: ['#ffbe0b', '#00bbf9', '#f15bb5'], pattern: 'spiral', move: 'sine', lore: 'Weaponized planetary fortress surrounded by bullet rings.' },
    { level: 95, name: 'Nebula Heart', title: 'Star Forge', emoji: '🌌', colors: ['#00f5d4', '#f15bb5', '#9b5de5'], pattern: 'summoner', move: 'figure8', lore: 'Spawns newborn star-drones from raw cosmic dust.' },
    { level: 96, name: 'Event Horizon', title: 'Black Hole Maw', emoji: '🕳️', colors: ['#9b5de5', '#ff006e', '#ffffff'], pattern: 'homing_orbs', move: 'circle_orbit', lore: 'Gravitational singularity bending trajectories around itself.' },
    { level: 97, name: 'Chronos Hourglass', title: 'Time Warper', emoji: '⏳', colors: ['#00f5d4', '#ffbe0b', '#ffffff'], pattern: 'laser_sweep', move: 'teleport', lore: 'Blinks through time to unleash inescapable beam sweeps.' },
    { level: 98, name: 'Astral Archon', title: 'Celestial Knight', emoji: '⚜️', colors: ['#ffd166', '#00bbf9', '#ff006e'], pattern: 'cross_burst', move: 'hover_dash', lore: 'Royal sentinel guarding the inner sanctum of Eternity.' },
    { level: 99, name: 'Infinity Paradox', title: 'Eternal Loop', emoji: '♾️', colors: ['#00f5d4', '#ff006e', '#ffbe0b'], pattern: 'spiral', move: 'figure8', lore: 'Endless Möbius reactor firing interwoven figure-eight arcs.' },
    { level: 100, name: 'Omega Singularity', title: 'Cosmic Emperor (FINAL BOSS)', emoji: '👑', colors: ['#ffbe0b', '#ff006e', '#00f5d4'], pattern: 'chaos_multi', move: 'teleport', lore: 'The Sovereign Ruler of all 100 Galaxies. Defeat it to liberate the cosmos!' }
  ];

  /* --------------------------------------------------------------------------
     4. UPGRADE DEFINITIONS
     -------------------------------------------------------------------------- */
  const UPGRADES_DATA = [
    { id: 'weapon', name: 'Weapon Power', emoji: '⚡', max: 10, baseCost: 80, mult: 1.55, desc: 'Increases projectile damage & beam density.' },
    { id: 'fireRate', name: 'Fire Rate', emoji: '🔥', max: 10, baseCost: 75, mult: 1.5, desc: 'Accelerates weapon cycling speed.' },
    { id: 'hull', name: 'Hull Armor', emoji: '❤️', max: 10, baseCost: 70, mult: 1.45, desc: 'Adds +25 Max Hull HP per level.' },
    { id: 'shield', name: 'Shield Core', emoji: '🛡️', max: 10, baseCost: 85, mult: 1.5, desc: 'Adds +18 Max Shield & faster recharge.' },
    { id: 'magnet', name: 'Credit Magnet', emoji: '🧲', max: 10, baseCost: 65, mult: 1.45, desc: 'Pulls power-ups further & boosts credit yield.' },
    { id: 'bombs', name: 'Mega Bombs', emoji: '💣', max: 8, baseCost: 110, mult: 1.5, desc: 'Increases starting Mega Bomb capacity per run.' }
  ];

  /* --------------------------------------------------------------------------
     5. JSON DATABASE ENGINE (db.json Storage Manager)
     -------------------------------------------------------------------------- */
  const SpaceWarDB = {
    STORAGE_KEY: 'space_war_db_json',
    data: null,
    fileHandle: null,
    opfsSupported: false,
    opfsActive: false,

    createDefaultData() {
      const now = new Date().toISOString();
      return {
        meta: {
          gameName: 'Space War',
          version: '1.0.0',
          storageFile: 'db.json',
          createdAt: now,
          updatedAt: now
        },
        player: {
          pilotName: 'Commander',
          credits: 150,
          highScore: 0,
          totalScore: 0,
          totalKills: 0,
          totalBossesDefeated: 0,
          highestLevelUnlocked: 1,
          completedLevels: [],
          selectedShip: 'nova',
          unlockedShips: ['nova', 'solar']
        },
        upgrades: {
          weapon: 1,
          fireRate: 1,
          hull: 1,
          shield: 1,
          magnet: 1,
          bombs: 2
        },
        bossCodex: {
          defeatedIds: []
        },
        settings: {
          sound: true,
          autoFire: true,
          screenShake: true,
          particles: 'high'
        },
        leaderboard: []
      };
    },

    mergeWithDefaults(raw) {
      const def = this.createDefaultData();
      if (!raw || typeof raw !== 'object') return def;
      return {
        meta: { ...def.meta, ...(raw.meta || {}), storageFile: 'db.json' },
        player: {
          ...def.player,
          ...(raw.player || {}),
          completedLevels: Array.isArray(raw.player?.completedLevels) ? raw.player.completedLevels : [],
          unlockedShips: Array.isArray(raw.player?.unlockedShips) && raw.player.unlockedShips.length
            ? raw.player.unlockedShips
            : def.player.unlockedShips
        },
        upgrades: { ...def.upgrades, ...(raw.upgrades || {}) },
        bossCodex: {
          defeatedIds: Array.isArray(raw.bossCodex?.defeatedIds) ? raw.bossCodex.defeatedIds : []
        },
        settings: { ...def.settings, ...(raw.settings || {}) },
        leaderboard: Array.isArray(raw.leaderboard) ? raw.leaderboard.slice(0, 10) : []
      };
    },

    async init() {
      let loaded = null;

      try {
        const lsRaw = localStorage.getItem(this.STORAGE_KEY);
        if (lsRaw) loaded = JSON.parse(lsRaw);
      } catch (err) {
        console.warn('localStorage read skipped:', err);
      }

      if (!loaded && navigator.storage && typeof navigator.storage.getDirectory === 'function') {
        try {
          const root = await navigator.storage.getDirectory();
          this.opfsSupported = true;
          const handle = await root.getFileHandle('db.json', { create: true });
          const file = await handle.getFile();
          const text = await file.text();
          if (text.trim()) loaded = JSON.parse(text);
          this.opfsActive = true;
        } catch (_) {
          this.opfsActive = false;
        }
      }

      if (!loaded && window.location.protocol.startsWith('http')) {
        try {
          const res = await fetch('./db.json', { cache: 'no-store' });
          if (res.ok) loaded = await res.json();
        } catch (_) {
          // Optional db.json file not present on server
        }
      }

      this.data = this.mergeWithDefaults(loaded);
      await this.save(true);
      return this.data;
    },

    async save(silent = false) {
      if (!this.data) return;
      this.data.meta.updatedAt = new Date().toISOString();
      const jsonString = JSON.stringify(this.data, null, 2);

      try {
        localStorage.setItem(this.STORAGE_KEY, jsonString);
      } catch (err) {
        console.warn('localStorage save warning:', err);
      }

      if (navigator.storage && typeof navigator.storage.getDirectory === 'function') {
        try {
          const root = await navigator.storage.getDirectory();
          this.opfsSupported = true;
          const handle = await root.getFileHandle('db.json', { create: true });
          const writable = await handle.createWritable();
          await writable.write(jsonString);
          await writable.close();
          this.opfsActive = true;
        } catch (_) {
          this.opfsActive = false;
        }
      }

      if (this.fileHandle) {
        try {
          const writable = await this.fileHandle.createWritable();
          await writable.write(jsonString);
          await writable.close();
        } catch (err) {
          console.warn('Linked db.json write failed:', err);
          this.fileHandle = null;
        }
      }

      if (!silent) UI.refreshDbBadge();
    },

    async linkPhysicalDbFile() {
      if (typeof window.showSaveFilePicker === 'function') {
        try {
          const handle = await window.showSaveFilePicker({
            suggestedName: 'db.json',
            types: [{
              description: 'Space War JSON Database',
              accept: { 'application/json': ['.json'] }
            }]
          });
          this.fileHandle = handle;
          await this.save(false);
          UI.toast('db.json linked on disk! Auto-saving directly to file.');
          UI.refreshDbModal();
          return true;
        } catch (err) {
          if (err.name !== 'AbortError') this.downloadDbJson();
          return false;
        }
      }
      this.downloadDbJson();
      return false;
    },

    downloadDbJson() {
      const jsonString = JSON.stringify(this.data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'db.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      UI.toast('Downloaded db.json!');
    },

    async importDbJson(file) {
      const text = await file.text();
      const parsed = JSON.parse(text);
      this.data = this.mergeWithDefaults(parsed);
      await this.save(false);
      UI.syncAll();
      UI.refreshDbModal();
      UI.toast('Imported db.json successfully!');
    },

    async resetAll() {
      this.data = this.createDefaultData();
      await this.save(false);
      Engine.level = 1;
      Engine.score = 0;
      Engine.runCredits = 0;
      Engine.resetPlayerStats(true);
      UI.syncAll();
      UI.refreshDbModal();
      UI.toast('Reset db.json to fresh mission state.');
    }
  };

  /* --------------------------------------------------------------------------
     6. WEB AUDIO SYNTHESIZER (Pure JS Sound Effects)
     -------------------------------------------------------------------------- */
  const SoundFX = {
    ctx: null,

    ensureContext() {
      if (!SpaceWarDB.data?.settings?.sound) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    tone(freq, endFreq, dur, type = 'triangle', gainVal = 0.08) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    },

    shoot() { this.tone(720, 260, 0.07, 'square', 0.03); },
    hit() { this.tone(240, 110, 0.05, 'sawtooth', 0.03); },
    explode() { this.tone(180, 38, 0.24, 'sawtooth', 0.09); },
    powerup() { this.tone(520, 980, 0.14, 'sine', 0.07); },
    damage() { this.tone(150, 55, 0.18, 'square', 0.1); },

    bomb() {
      this.tone(130, 28, 0.55, 'sawtooth', 0.14);
      setTimeout(() => this.tone(420, 90, 0.35, 'triangle', 0.09), 60);
    },

    bossWarning() {
      this.tone(440, 220, 0.22, 'sawtooth', 0.09);
      setTimeout(() => this.tone(440, 220, 0.22, 'sawtooth', 0.09), 260);
    },

    bossDefeat() {
      [523, 659, 784, 1046].forEach((n, idx) => {
        setTimeout(() => this.tone(n, n * 1.03, 0.18, 'triangle', 0.09), idx * 95);
      });
    }
  };

  /* --------------------------------------------------------------------------
     7. GAME ENGINE STATE & LOOP
     -------------------------------------------------------------------------- */
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('arena-stage');

  const Engine = {
    state: 'title', // 'title' | 'playing' | 'paused' | 'wave_clear' | 'gameover' | 'victory'
    level: 1,
    score: 0,
    runCredits: 0,
    bombs: 2,
    overdriveTier: 0,
    overdriveTimer: 0,
    pausedByModal: false,

    player: {
      x: LOGICAL_W / 2,
      y: LOGICAL_H - 95,
      radius: 13,
      hp: 100,
      maxHp: 100,
      shield: 45,
      maxShield: 45,
      shieldDelay: 0,
      invuln: 0,
      fireCooldown: 0
    },

    keys: new Set(),
    pointer: { active: false, lastX: 0, lastY: 0, isTouch: false },
    manualFireHeld: false,

    stars: [],
    playerBullets: [],
    enemyBullets: [],
    enemies: [],
    powerups: [],
    particles: [],
    rings: [],
    floatingTexts: [],

    wavePlan: [],
    subWaveIndex: 0,
    subWaveTimer: 0,
    bossPhase: 'none', // 'none' | 'warning' | 'active'
    warningTimer: 0,
    boss: null,

    shakeTime: 0,
    shakeMag: 0,
    clearCountdownTimer: 0,
    clearIntervalId: null,
    lastTime: 0,
    hudSyncClock: 0,

    initStars() {
      this.stars = [];
      for (let i = 0; i < 95; i++) {
        const layer = (i % 3) + 1;
        this.stars.push({
          x: Math.random() * LOGICAL_W,
          y: Math.random() * LOGICAL_H,
          size: layer * 0.9,
          speed: layer * 28 + Math.random() * 15,
          alpha: 0.25 + layer * 0.22
        });
      }
    },

    resizeCanvas() {
      const availW = Math.max(240, stageEl.clientWidth);
      const availH = Math.max(320, stageEl.clientHeight);
      const ratio = LOGICAL_W / LOGICAL_H;

      let displayW = availW;
      let displayH = availW / ratio;
      if (displayH > availH) {
        displayH = availH;
        displayW = availH * ratio;
      }

      canvas.style.width = `${Math.floor(displayW)}px`;
      canvas.style.height = `${Math.floor(displayH)}px`;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(LOGICAL_W * dpr);
      canvas.height = Math.round(LOGICAL_H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    getSector(level) {
      const idx = Math.min(9, Math.max(0, Math.floor((level - 1) / 10)));
      return SECTORS_DATA[idx];
    },

    getShip() {
      const shipId = SpaceWarDB.data.player.selectedShip;
      return SHIPS_DATA.find(s => s.id === shipId) || SHIPS_DATA[0];
    },

    getBossData(level) {
      return BOSSES_DATA[Math.min(99, Math.max(0, level - 1))];
    },

    refreshMaxVitalsOnly() {
      const ship = this.getShip();
      const upg = SpaceWarDB.data.upgrades;
      const oldMaxHp = this.player.maxHp;
      const oldMaxShield = this.player.maxShield;
      this.player.maxHp = 100 + ship.hpBonus + (upg.hull - 1) * 25;
      this.player.maxShield = 45 + ship.shieldBonus + (upg.shield - 1) * 18;
      if (this.player.maxHp > oldMaxHp) this.player.hp += (this.player.maxHp - oldMaxHp);
      if (this.player.maxShield > oldMaxShield) this.player.shield += (this.player.maxShield - oldMaxShield);
    },

    resetPlayerStats(fullRun = false) {
      const ship = this.getShip();
      const upg = SpaceWarDB.data.upgrades;

      this.player.maxHp = 100 + ship.hpBonus + (upg.hull - 1) * 25;
      this.player.maxShield = 45 + ship.shieldBonus + (upg.shield - 1) * 18;

      if (fullRun || this.player.hp <= 0) {
        this.player.hp = this.player.maxHp;
        this.player.shield = this.player.maxShield;
        this.bombs = Math.max(2, upg.bombs);
        this.overdriveTier = 0;
        this.overdriveTimer = 0;
      } else {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(this.player.maxHp * 0.35));
        this.player.shield = this.player.maxShield;
      }

      this.player.x = LOGICAL_W / 2;
      this.player.y = LOGICAL_H - 95;
      this.player.invuln = 1.2;
      this.player.shieldDelay = 0;
      this.player.fireCooldown = 0;
    },

    startWave(levelNum, freshRun = false) {
      this.clearCountdownStop();
      this.pausedByModal = false;
      this.level = Math.min(100, Math.max(1, levelNum));

      if (freshRun) {
        this.score = 0;
        this.runCredits = 0;
      }

      this.resetPlayerStats(freshRun);
      this.playerBullets = [];
      this.enemyBullets = [];
      this.enemies = [];
      this.powerups = [];
      this.rings = [];
      this.floatingTexts = [];
      this.boss = null;
      this.bossPhase = 'none';
      this.warningTimer = 0;

      const subWaveCount = this.level <= 5 ? 2 : this.level <= 35 ? 3 : 4;
      this.wavePlan = [];
      for (let i = 0; i < subWaveCount; i++) {
        this.wavePlan.push(this.buildSubWave(this.level, i));
      }
      this.subWaveIndex = 0;
      this.subWaveTimer = 0.6;

      this.state = 'playing';
      UI.hideAllStageOverlays();
      UI.hideBossHud();
      UI.hideBossWarning();
      UI.syncHud(true);
      UI.syncSidebars();
      SoundFX.ensureContext();
    },

    pauseGame(showOverlay = true) {
      if (this.state !== 'playing') return;
      this.state = 'paused';
      if (showOverlay) UI.showOverlay('overlay-pause');
    },

    resumeGame() {
      if (this.state !== 'paused') return;
      this.pausedByModal = false;
      this.state = 'playing';
      UI.hideAllStageOverlays();
    },

    buildSubWave(level, subIdx) {
      const patterns = ['line', 'vee', 'swirl', 'stagger'];
      const enemyEmojis = ['👾', '🛸', '🦇', '🐝', '🤖', '☄️', '💣', '🕷️'];
      const count = Math.min(12, 5 + Math.floor(level / 14) + subIdx);
      const pattern = patterns[(level + subIdx) % patterns.length];
      const emoji = enemyEmojis[(level + subIdx * 2) % enemyEmojis.length];
      const sector = this.getSector(level);
      return { count, pattern, emoji, color: sector.accent };
    },

    spawnSubWave(plan) {
      const lv = this.level;
      const baseHp = Math.round(18 + lv * 5.2 + Math.pow(lv, 1.28) * 1.3);
      const types = ['straight', 'sine', 'shooter', 'dive', 'tank'];

      for (let i = 0; i < plan.count; i++) {
        const ratio = plan.count === 1 ? 0.5 : i / (plan.count - 1);
        let x = 60 + ratio * (LOGICAL_W - 120);
        let y = -40 - i * 24;

        if (plan.pattern === 'line') {
          y = -35 - (i % 2) * 30;
        } else if (plan.pattern === 'vee') {
          const distFromCenter = Math.abs(ratio - 0.5) * 2;
          y = -35 - distFromCenter * 95;
        } else if (plan.pattern === 'swirl') {
          x = LOGICAL_W / 2 + Math.sin(i * 0.9) * 210;
          y = -40 - i * 38;
        }

        const aiType = types[(lv + i) % types.length];
        const isTank = aiType === 'tank';

        this.enemies.push({
          x,
          y,
          baseX: x,
          vy: isTank ? 52 + lv * 0.45 : 76 + Math.min(95, lv * 0.9),
          radius: isTank ? 22 : 17,
          hp: isTank ? Math.round(baseHp * 1.9) : baseHp,
          maxHp: isTank ? Math.round(baseHp * 1.9) : baseHp,
          emoji: plan.emoji,
          color: plan.color,
          ai: aiType,
          age: i * 0.35,
          fireTimer: 0.9 + Math.random() * 1.6,
          hitFlash: 0,
          scoreVal: 45 + lv * 4
        });
      }
    },

    triggerBossWarning() {
      this.bossPhase = 'warning';
      this.warningTimer = 2.2;
      UI.showBossWarning(this.getBossData(this.level));
      SoundFX.bossWarning();
    },

    spawnBoss() {
      const bData = this.getBossData(this.level);
      const lv = this.level;
      const maxHp = Math.round(180 + lv * 75 + Math.pow(lv, 1.65) * 14);

      this.boss = {
        data: bData,
        x: LOGICAL_W / 2,
        y: -90,
        targetY: 135,
        radius: 46,
        hp: maxHp,
        maxHp,
        age: 0,
        entering: true,
        enraged: false,
        hitFlash: 0,
        fireTimer: 1.0,
        subTimer: 0,
        spiralAngle: 0,
        patternStep: 0,
        laserState: 'idle',
        laserTimer: 0,
        laserX: LOGICAL_W / 2,
        dashState: 'idle',
        dashTimer: 0,
        dashTargetX: LOGICAL_W / 2
      };

      this.bossPhase = 'active';
      UI.hideBossWarning();
      UI.showBossHud(this.boss);
    },

    addShake(mag, time = 0.2) {
      if (!SpaceWarDB.data.settings.screenShake) return;
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeTime = Math.max(this.shakeTime, time);
    },

    spawnParticles(x, y, color, count = 12, speed = 170) {
      const density = SpaceWarDB.data.settings.particles;
      const mult = density === 'low' ? 0.35 : density === 'medium' ? 0.65 : 1;
      const total = Math.max(2, Math.round(count * mult));
      if (this.particles.length > 360) return;

      for (let i = 0; i < total; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.9) * speed;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.4,
          maxLife: 0.75,
          size: 2 + Math.random() * 3.5,
          color
        });
      }
    },

    spawnRing(x, y, color, maxRadius = 80) {
      this.rings.push({ x, y, r: 8, maxR: maxRadius, color, alpha: 1 });
    },

    addFloatingText(x, y, text, color = '#ffffff') {
      if (this.floatingTexts.length > 40) return;
      this.floatingTexts.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
    },

    spawnPowerup(x, y) {
      if (Math.random() > 0.24) return;
      const roll = Math.random();
      let type = 'credit';
      let emoji = '💎';
      let color = '#ffbe0b';

      if (roll < 0.44) {
        type = 'credit'; emoji = '💎'; color = '#ffbe0b';
      } else if (roll < 0.62) {
        type = 'overdrive'; emoji = '⚡'; color = '#00f5d4';
      } else if (roll < 0.77) {
        type = 'shield'; emoji = '🛡️'; color = '#00bbf9';
      } else if (roll < 0.91) {
        type = 'heal'; emoji = '❤️'; color = '#ff3b5c';
      } else {
        type = 'bomb'; emoji = '💣'; color = '#ff006e';
      }

      this.powerups.push({ x, y, vy: 95, radius: 15, type, emoji, color, age: 0 });
    },

    firePlayerWeapons() {
      const ship = this.getShip();
      const upg = SpaceWarDB.data.upgrades;
      const weaponLv = upg.weapon + this.overdriveTier;
      const baseDmg = Math.round(12 + upg.weapon * 4.2 + this.overdriveTier * 3.5);
      const px = this.player.x;
      const py = this.player.y - 20;
      const c1 = ship.colors[0];
      const c2 = ship.colors[1];

      const addBullet = (ox, oy, vx, vy, dmg, color, radius = 4.5, opts = {}) => {
        this.playerBullets.push({
          x: px + ox,
          y: py + oy,
          vx,
          vy,
          dmg,
          color,
          radius,
          pierce: opts.pierce || 0,
          homing: opts.homing || false,
          cryo: opts.cryo || false
        });
      };

      if (ship.weaponType === 'twin') {
        addBullet(-10, 0, 0, -680, baseDmg, c1);
        addBullet(10, 0, 0, -680, baseDmg, c1);
        if (weaponLv >= 4) {
          addBullet(-18, 8, -95, -650, Math.round(baseDmg * 0.7), c2, 4);
          addBullet(18, 8, 95, -650, Math.round(baseDmg * 0.7), c2, 4);
        }
        if (weaponLv >= 8) {
          addBullet(0, -6, 0, -720, Math.round(baseDmg * 0.9), '#ffffff', 5);
        }
      } else if (ship.weaponType === 'spread') {
        const count = weaponLv >= 7 ? 5 : 3;
        for (let i = 0; i < count; i++) {
          const offset = i - (count - 1) / 2;
          addBullet(offset * 8, 0, offset * 115, -630, Math.round(baseDmg * 0.86), i % 2 ? c2 : c1, 5);
        }
      } else if (ship.weaponType === 'pierce') {
        addBullet(-8, 0, 0, -780, Math.round(baseDmg * 0.95), c1, 4.5, { pierce: 1 });
        addBullet(8, 0, 0, -780, Math.round(baseDmg * 0.95), c2, 4.5, { pierce: 1 });
        if (weaponLv >= 5) {
          addBullet(0, -8, 0, -830, Math.round(baseDmg * 0.8), '#ffffff', 5, { pierce: 2 });
        }
      } else if (ship.weaponType === 'homing') {
        addBullet(-9, 0, 0, -660, Math.round(baseDmg * 0.85), c1, 4.5);
        addBullet(9, 0, 0, -660, Math.round(baseDmg * 0.85), c1, 4.5);
        addBullet(-18, 4, -120, -420, Math.round(baseDmg * 0.65), c2, 5, { homing: true });
        if (weaponLv >= 5) {
          addBullet(18, 4, 120, -420, Math.round(baseDmg * 0.65), c2, 5, { homing: true });
        }
      } else if (ship.weaponType === 'cryo') {
        addBullet(-11, 0, -25, -620, baseDmg, c1, 5.5, { cryo: true });
        addBullet(11, 0, 25, -620, baseDmg, c1, 5.5, { cryo: true });
        if (weaponLv >= 4) {
          addBullet(0, -8, 0, -660, Math.round(baseDmg * 0.85), c2, 5.5, { cryo: true });
        }
      } else if (ship.weaponType === 'prism') {
        const prismColors = ['#ff006e', '#ffbe0b', '#00f5d4', '#00bbf9', '#9b5de5'];
        const beams = weaponLv >= 6 ? 5 : 3;
        for (let i = 0; i < beams; i++) {
          const offset = i - (beams - 1) / 2;
          addBullet(
            offset * 9,
            0,
            offset * 90,
            -700,
            Math.round(baseDmg * 0.82),
            prismColors[i % prismColors.length],
            5,
            { pierce: i === Math.floor(beams / 2) ? 1 : 0 }
          );
        }
      }

      const rateFactor = Math.max(0.085, 0.22 - (upg.fireRate - 1) * 0.012 - this.overdriveTier * 0.01);
      this.player.fireCooldown = rateFactor;
      SoundFX.shoot();
    },

    triggerMegaBomb() {
      if (this.state !== 'playing' || this.bombs <= 0) return;
      this.bombs -= 1;
      SoundFX.bomb();
      this.addShake(12, 0.45);
      this.spawnRing(this.player.x, this.player.y, '#ffbe0b', 560);
      this.spawnRing(this.player.x, this.player.y, '#ff006e', 420);
      this.spawnParticles(this.player.x, this.player.y, '#ffbe0b', 36, 360);

      this.enemyBullets.forEach(b => {
        this.score += 10;
        this.spawnParticles(b.x, b.y, '#00f5d4', 2, 70);
      });
      this.enemyBullets = [];

      const bombDmg = 180 + SpaceWarDB.data.upgrades.weapon * 45 + this.level * 14;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        e.hp -= bombDmg;
        e.hitFlash = 0.2;
        if (e.hp <= 0) this.killEnemy(i);
      }

      if (this.boss && !this.boss.entering) {
        this.damageBoss(Math.round(bombDmg * 1.4));
      }

      UI.syncHud(true);
    },

    damagePlayer(amount) {
      if (this.player.invuln > 0 || this.state !== 'playing') return;

      this.player.invuln = 0.7;
      this.player.shieldDelay = 3.2;
      this.addShake(8, 0.24);
      SoundFX.damage();

      let rem = amount;
      if (this.player.shield > 0) {
        const absorbed = Math.min(this.player.shield, rem);
        this.player.shield -= absorbed;
        rem -= absorbed;
        this.spawnRing(this.player.x, this.player.y, '#00bbf9', 48);
      }

      if (rem > 0) {
        this.player.hp = Math.max(0, this.player.hp - rem);
        this.spawnParticles(this.player.x, this.player.y, '#ff3b5c', 14, 180);
      }

      UI.syncHud(true);

      if (this.player.hp <= 0) {
        this.handleGameOver();
      }
    },

    killEnemy(index) {
      const e = this.enemies[index];
      if (!e) return;
      this.score += e.scoreVal;
      SpaceWarDB.data.player.totalKills += 1;
      this.spawnParticles(e.x, e.y, e.color, 14, 180);
      this.spawnRing(e.x, e.y, e.color, 44);
      this.spawnPowerup(e.x, e.y);
      SoundFX.explode();
      this.enemies.splice(index, 1);
    },

    damageBoss(dmg) {
      const boss = this.boss;
      if (!boss) return;

      boss.hp -= dmg;
      boss.hitFlash = 0.08;

      if (!boss.enraged && boss.hp <= boss.maxHp * 0.45) {
        boss.enraged = true;
        this.spawnRing(boss.x, boss.y, '#ff006e', 160);
        this.addFloatingText(boss.x, boss.y - 55, '⚡ ENRAGED!', '#ff006e');
        UI.setBossEnraged(true);
      }

      if (boss.hp <= 0) {
        this.defeatBoss();
      }
    },

    defeatBoss() {
      const boss = this.boss;
      if (!boss) return;
      const bData = boss.data;

      SoundFX.bossDefeat();
      this.addShake(15, 0.55);
      this.spawnParticles(boss.x, boss.y, bData.colors[0], 45, 320);
      this.spawnParticles(boss.x, boss.y, bData.colors[1], 35, 250);
      this.spawnRing(boss.x, boss.y, bData.colors[0], 220);
      this.spawnRing(boss.x, boss.y, '#ffbe0b', 150);

      this.enemyBullets = [];
      this.enemies = [];

      const magnetMult = 1 + (SpaceWarDB.data.upgrades.magnet - 1) * 0.1;
      const creditsEarned = Math.round((45 + this.level * 13) * magnetMult);
      const waveScoreBonus = 800 + this.level * 150;

      this.score += waveScoreBonus;
      this.runCredits += creditsEarned;

      const db = SpaceWarDB.data;
      db.player.credits += creditsEarned;
      db.player.totalScore += waveScoreBonus;
      db.player.totalBossesDefeated += 1;
      if (this.score > db.player.highScore) db.player.highScore = this.score;

      if (!db.player.completedLevels.includes(this.level)) {
        db.player.completedLevels.push(this.level);
      }
      if (this.level >= db.player.highestLevelUnlocked && this.level < 100) {
        db.player.highestLevelUnlocked = this.level + 1;
      }
      if (!db.bossCodex.defeatedIds.includes(this.level)) {
        db.bossCodex.defeatedIds.push(this.level);
      }

      this.recordLeaderboard(db.player.pilotName, this.score, this.level);
      SpaceWarDB.save(false);

      this.boss = null;
      this.bossPhase = 'none';
      UI.hideBossHud();
      UI.syncHud(true);
      UI.syncSidebars();

      if (this.level >= 100) {
        this.state = 'victory';
        UI.showVictory(this.score, this.runCredits);
      } else {
        this.state = 'wave_clear';
        UI.showWaveClear(this.level, bData, creditsEarned, waveScoreBonus);
        this.startClearCountdown();
      }
    },

    startClearCountdown() {
      this.clearCountdownStop();
      this.clearCountdownTimer = 4;
      UI.updateClearCountdown(this.clearCountdownTimer);
      this.clearIntervalId = setInterval(() => {
        this.clearCountdownTimer -= 1;
        UI.updateClearCountdown(Math.max(0, this.clearCountdownTimer));
        if (this.clearCountdownTimer <= 0) {
          this.clearCountdownStop();
          if (this.state === 'wave_clear') {
            this.startWave(this.level + 1, false);
          }
        }
      }, 1000);
    },

    clearCountdownStop() {
      if (this.clearIntervalId) {
        clearInterval(this.clearIntervalId);
        this.clearIntervalId = null;
      }
    },

    handleGameOver() {
      this.state = 'gameover';
      this.bossPhase = 'none';
      UI.hideBossHud();
      UI.hideBossWarning();

      const db = SpaceWarDB.data;
      if (this.score > db.player.highScore) db.player.highScore = this.score;
      this.recordLeaderboard(db.player.pilotName, this.score, this.level);
      SpaceWarDB.save(false);
      UI.syncSidebars();
      UI.showGameOver(this.level, this.score, this.runCredits);
    },

    recordLeaderboard(name, score, wave) {
      if (score <= 0) return;
      const list = SpaceWarDB.data.leaderboard;
      list.push({
        pilot: name || 'Commander',
        score,
        wave,
        date: new Date().toISOString().slice(0, 10)
      });
      list.sort((a, b) => b.score - a.score);
      SpaceWarDB.data.leaderboard = list.slice(0, 5);
    },

    update(dt) {
      const starMult = this.state === 'playing' ? 1 : 0.3;
      for (const s of this.stars) {
        s.y += s.speed * starMult * dt;
        if (s.y > LOGICAL_H) {
          s.y = -4;
          s.x = Math.random() * LOGICAL_W;
        }
      }

      if (this.state !== 'playing') return;

      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

      if (this.overdriveTimer > 0) {
        this.overdriveTimer -= dt;
        if (this.overdriveTimer <= 0) this.overdriveTier = 0;
      }

      const ship = this.getShip();
      let mx = 0;
      let my = 0;
      if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) mx -= 1;
      if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) mx += 1;
      if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) my -= 1;
      if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) my += 1;

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        this.player.x += (mx / len) * ship.speed * dt;
        this.player.y += (my / len) * ship.speed * dt;
      }

      this.player.x = Math.max(24, Math.min(LOGICAL_W - 24, this.player.x));
      this.player.y = Math.max(45, Math.min(LOGICAL_H - 30, this.player.y));

      if (this.player.shieldDelay > 0) {
        this.player.shieldDelay -= dt;
      } else if (this.player.shield < this.player.maxShield) {
        const regenRate = 6 + SpaceWarDB.data.upgrades.shield * 1.6;
        this.player.shield = Math.min(this.player.maxShield, this.player.shield + regenRate * dt);
      }

      if (this.player.invuln > 0) {
        this.player.invuln = Math.max(0, this.player.invuln - dt);
      }

      this.player.fireCooldown -= dt;
      const shouldFire = SpaceWarDB.data.settings.autoFire ||
        this.keys.has('Space') ||
        this.keys.has('KeyZ') ||
        this.manualFireHeld;

      if (shouldFire && this.player.fireCooldown <= 0) {
        this.firePlayerWeapons();
      }

      if (this.bossPhase === 'none') {
        if (this.subWaveIndex < this.wavePlan.length) {
          this.subWaveTimer -= dt;
          if (this.subWaveTimer <= 0) {
            this.spawnSubWave(this.wavePlan[this.subWaveIndex]);
            this.subWaveIndex += 1;
            this.subWaveTimer = 4.6;
          }
        } else if (this.enemies.length === 0) {
          this.triggerBossWarning();
        }
      } else if (this.bossPhase === 'warning') {
        this.warningTimer -= dt;
        if (this.warningTimer <= 0) {
          this.spawnBoss();
        }
      } else if (this.bossPhase === 'active' && this.boss) {
        this.updateBoss(dt);
      }

      this.updatePlayerBullets(dt);
      this.updateEnemies(dt);
      this.updateEnemyBullets(dt);
      this.updatePowerups(dt);
      this.updateEffects(dt);

      this.hudSyncClock += dt;
      if (this.hudSyncClock >= 0.065) {
        this.hudSyncClock = 0;
        UI.syncHud(false);
        if (this.boss) UI.updateBossHud(this.boss);
      }
    },

    updatePlayerBullets(dt) {
      for (let i = this.playerBullets.length - 1; i >= 0; i--) {
        const b = this.playerBullets[i];

        if (b.homing) {
          let target = this.boss && !this.boss.entering ? this.boss : null;
          if (!target && this.enemies.length > 0) {
            let bestDist = Infinity;
            for (const e of this.enemies) {
              const d = Math.hypot(e.x - b.x, e.y - b.y);
              if (d < bestDist) {
                bestDist = d;
                target = e;
              }
            }
          }
          if (target) {
            const ang = Math.atan2(target.y - b.y, target.x - b.x);
            const speed = 560;
            b.vx += (Math.cos(ang) * speed - b.vx) * 6 * dt;
            b.vy += (Math.sin(ang) * speed - b.vy) * 6 * dt;
          }
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        if (b.y < -30 || b.y > LOGICAL_H + 30 || b.x < -30 || b.x > LOGICAL_W + 30) {
          this.playerBullets.splice(i, 1);
          continue;
        }

        let consumed = false;

        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (Math.hypot(b.x - e.x, b.y - e.y) <= b.radius + e.radius) {
            e.hp -= b.dmg;
            e.hitFlash = 0.08;
            if (b.cryo) e.vy = Math.max(25, e.vy * 0.85);
            this.spawnParticles(b.x, b.y, b.color, 3, 90);
            SoundFX.hit();

            if (e.hp <= 0) this.killEnemy(j);

            if (b.pierce > 0) {
              b.pierce -= 1;
            } else {
              consumed = true;
              break;
            }
          }
        }

        if (consumed) {
          this.playerBullets.splice(i, 1);
          continue;
        }

        if (this.boss && !this.boss.entering) {
          const boss = this.boss;
          if (Math.hypot(b.x - boss.x, b.y - boss.y) <= b.radius + boss.radius) {
            this.spawnParticles(b.x, b.y, b.color, 4, 110);
            if (Math.random() < 0.28) {
              this.addFloatingText(b.x + (Math.random() * 20 - 10), b.y, `${b.dmg}`, b.color);
            }
            SoundFX.hit();
            this.damageBoss(b.dmg);
            this.playerBullets.splice(i, 1);
          }
        }
      }
    },

    updateEnemies(dt) {
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        e.age += dt;
        if (e.hitFlash > 0) e.hitFlash -= dt;

        if (e.ai === 'sine') {
          e.x = e.baseX + Math.sin(e.age * 2.6) * 58;
          e.y += e.vy * dt;
        } else if (e.ai === 'dive') {
          const dx = this.player.x - e.x;
          e.x += Math.sign(dx) * Math.min(Math.abs(dx), 70) * dt;
          e.y += e.vy * 1.25 * dt;
        } else {
          e.y += e.vy * dt;
        }

        e.x = Math.max(24, Math.min(LOGICAL_W - 24, e.x));

        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.y > 25 && e.y < LOGICAL_H - 180) {
          const baseRate = Math.max(0.9, 2.5 - this.level * 0.015);
          e.fireTimer = baseRate + Math.random() * 1.2;
          const ang = Math.atan2(this.player.y - e.y, this.player.x - e.x);
          const spd = 195 + Math.min(180, this.level * 1.9);
          this.enemyBullets.push({
            x: e.x,
            y: e.y + 14,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            radius: 5,
            dmg: 14 + Math.floor(this.level * 0.35),
            color: e.color,
            homing: false
          });
        }

        if (Math.hypot(e.x - this.player.x, e.y - this.player.y) <= e.radius + this.player.radius) {
          this.damagePlayer(20 + Math.floor(this.level * 0.3));
          this.killEnemy(i);
          continue;
        }

        if (e.y > LOGICAL_H + 50) {
          this.enemies.splice(i, 1);
        }
      }
    },

    updateEnemyBullets(dt) {
      for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
        const b = this.enemyBullets[i];

        if (b.homing) {
          b.age = (b.age || 0) + dt;
          if (b.age < 2.2) {
            const ang = Math.atan2(this.player.y - b.y, this.player.x - b.x);
            const spd = Math.hypot(b.vx, b.vy) || 190;
            b.vx += (Math.cos(ang) * spd - b.vx) * 2.1 * dt;
            b.vy += (Math.sin(ang) * spd - b.vy) * 2.1 * dt;
          }
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        if (b.x < -30 || b.x > LOGICAL_W + 30 || b.y < -30 || b.y > LOGICAL_H + 30) {
          this.enemyBullets.splice(i, 1);
          continue;
        }

        if (Math.hypot(b.x - this.player.x, b.y - this.player.y) <= b.radius + this.player.radius) {
          this.damagePlayer(b.dmg);
          this.enemyBullets.splice(i, 1);
        }
      }
    },

    updatePowerups(dt) {
      const magnetRadius = 75 + (SpaceWarDB.data.upgrades.magnet - 1) * 28;
      for (let i = this.powerups.length - 1; i >= 0; i--) {
        const p = this.powerups[i];
        p.age += dt;
        p.y += p.vy * dt;

        const dist = Math.hypot(this.player.x - p.x, this.player.y - p.y);
        if (dist < magnetRadius) {
          const ang = Math.atan2(this.player.y - p.y, this.player.x - p.x);
          p.x += Math.cos(ang) * 320 * dt;
          p.y += Math.sin(ang) * 320 * dt;
        }

        if (dist <= p.radius + this.player.radius + 8) {
          SoundFX.powerup();
          if (p.type === 'credit') {
            const gain = Math.round((12 + this.level * 2) * (1 + (SpaceWarDB.data.upgrades.magnet - 1) * 0.1));
            this.runCredits += gain;
            SpaceWarDB.data.player.credits += gain;
            this.addFloatingText(p.x, p.y, `+${gain} 💎`, '#ffbe0b');
          } else if (p.type === 'overdrive') {
            this.overdriveTier = Math.min(3, this.overdriveTier + 1);
            this.overdriveTimer = 10;
            this.addFloatingText(p.x, p.y, '⚡ OVERDRIVE!', '#00f5d4');
          } else if (p.type === 'shield') {
            this.player.shield = Math.min(this.player.maxShield, this.player.shield + 28);
            this.addFloatingText(p.x, p.y, '+SHIELD 🛡️', '#00bbf9');
          } else if (p.type === 'heal') {
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 30);
            this.addFloatingText(p.x, p.y, '+30 HP ❤️', '#ff6ea8');
          } else if (p.type === 'bomb') {
            this.bombs += 1;
            this.addFloatingText(p.x, p.y, '+1 BOMB 💣', '#ffbe0b');
          }
          this.powerups.splice(i, 1);
          continue;
        }

        if (p.y > LOGICAL_H + 30) {
          this.powerups.splice(i, 1);
        }
      }
    },

    updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.r += (r.maxR - r.r) * 7 * dt + 45 * dt;
        r.alpha = Math.max(0, 1 - r.r / r.maxR);
        if (r.r >= r.maxR) this.rings.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const f = this.floatingTexts[i];
        f.y -= 42 * dt;
        f.life -= dt;
        if (f.life <= 0) this.floatingTexts.splice(i, 1);
      }
    },

    updateBoss(dt) {
      const boss = this.boss;
      boss.age += dt;
      if (boss.hitFlash > 0) boss.hitFlash -= dt;

      if (boss.entering) {
        boss.y += 135 * dt;
        if (boss.y >= boss.targetY) {
          boss.y = boss.targetY;
          boss.entering = false;
        }
        return;
      }

      if (boss.dashState === 'telegraph') {
        boss.dashTimer -= dt;
        boss.x += (boss.dashTargetX - boss.x) * 6 * dt;
        if (boss.dashTimer <= 0) {
          boss.dashState = 'lunging';
          boss.dashTimer = 0.55;
        }
      } else if (boss.dashState === 'lunging') {
        boss.y += 580 * dt;
        boss.dashTimer -= dt;
        if (boss.y >= LOGICAL_H - 180 || boss.dashTimer <= 0) {
          boss.dashState = 'returning';
        }
      } else if (boss.dashState === 'returning') {
        boss.y += (boss.targetY - boss.y) * 5 * dt;
        if (Math.abs(boss.y - boss.targetY) < 6) {
          boss.y = boss.targetY;
          boss.dashState = 'idle';
        }
      } else {
        const move = boss.data.move;
        const speedMult = boss.enraged ? 1.35 : 1;

        if (move === 'sine') {
          boss.x = LOGICAL_W / 2 + Math.sin(boss.age * 1.45 * speedMult) * 195;
          boss.y = boss.targetY + Math.cos(boss.age * 2.1 * speedMult) * 22;
        } else if (move === 'figure8') {
          boss.x = LOGICAL_W / 2 + Math.sin(boss.age * 1.6 * speedMult) * 205;
          boss.y = boss.targetY + Math.sin(boss.age * 3.2 * speedMult) * 45;
        } else if (move === 'stalk') {
          const targetX = Math.max(65, Math.min(LOGICAL_W - 65, this.player.x));
          boss.x += (targetX - boss.x) * 1.8 * speedMult * dt;
          boss.y = boss.targetY + Math.sin(boss.age * 2.5) * 18;
        } else if (move === 'circle_orbit') {
          boss.x = LOGICAL_W / 2 + Math.cos(boss.age * 1.5 * speedMult) * 175;
          boss.y = boss.targetY + 25 + Math.sin(boss.age * 1.5 * speedMult) * 55;
        } else if (move === 'hover_dash') {
          boss.x = LOGICAL_W / 2 + Math.sin(boss.age * 2.2 * speedMult) * 210;
          boss.y = boss.targetY + Math.abs(Math.sin(boss.age * 1.8)) * 35;
        } else if (move === 'teleport') {
          boss.subTimer += dt;
          if (boss.subTimer > (boss.enraged ? 3.1 : 4.2)) {
            boss.subTimer = 0;
            this.spawnRing(boss.x, boss.y, boss.data.colors[0], 70);
            boss.x = 80 + Math.random() * (LOGICAL_W - 160);
            boss.y = 95 + Math.random() * 90;
            this.spawnRing(boss.x, boss.y, boss.data.colors[1], 70);
          } else {
            boss.x += Math.sin(boss.age * 3) * 35 * dt;
          }
        }
      }

      if (boss.laserState === 'telegraph') {
        boss.laserTimer -= dt;
        if (boss.laserTimer <= 0) {
          boss.laserState = 'firing';
          boss.laserTimer = 0.75;
          SoundFX.bossWarning();
        }
      } else if (boss.laserState === 'firing') {
        boss.laserTimer -= dt;
        boss.laserX += Math.sin(boss.age * 3.5) * 110 * dt;
        if (Math.abs(this.player.x - boss.laserX) <= 22 + this.player.radius && this.player.y > boss.y) {
          this.damagePlayer(18 + Math.floor(this.level * 0.28));
        }
        if (boss.laserTimer <= 0) {
          boss.laserState = 'idle';
        }
      }

      if (Math.hypot(boss.x - this.player.x, boss.y - this.player.y) <= boss.radius + this.player.radius) {
        this.damagePlayer(25 + Math.floor(this.level * 0.3));
      }

      boss.fireTimer -= dt;
      if (boss.fireTimer <= 0 && boss.laserState === 'idle' && boss.dashState === 'idle') {
        this.executeBossPattern(boss);
      }
    },

    executeBossPattern(boss) {
      const lv = this.level;
      const enragedMult = boss.enraged ? 0.72 : 1;
      const bSpeed = 205 + Math.min(200, lv * 2.1) + (boss.enraged ? 45 : 0);
      const bDmg = 14 + Math.floor(lv * 0.35);
      const bulletColor = boss.data.colors[2] || boss.data.colors[0];

      const shootAngle = (ang, spd = bSpeed, rad = 6, homing = false) => {
        this.enemyBullets.push({
          x: boss.x,
          y: boss.y + 20,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          radius: rad,
          dmg: bDmg,
          color: bulletColor,
          homing
        });
      };

      const aimAng = Math.atan2(this.player.y - boss.y, this.player.x - boss.x);
      let pattern = boss.data.pattern;

      if (pattern === 'chaos_multi') {
        const cycle = ['spiral', 'ring_nova', 'spread_5', 'laser_sweep', 'homing_orbs'];
        pattern = cycle[boss.patternStep % cycle.length];
        boss.patternStep += 1;
      }

      if (pattern === 'single_aim') {
        shootAngle(aimAng, bSpeed * 1.15, 6.5);
        if (boss.enraged) {
          shootAngle(aimAng - 0.18, bSpeed, 5.5);
          shootAngle(aimAng + 0.18, bSpeed, 5.5);
        }
        boss.fireTimer = 0.85 * enragedMult;
      } else if (pattern === 'spread_3') {
        [-0.28, 0, 0.28].forEach(off => shootAngle(aimAng + off, bSpeed));
        boss.fireTimer = 1.05 * enragedMult;
      } else if (pattern === 'spread_5') {
        [-0.45, -0.22, 0, 0.22, 0.45].forEach(off => shootAngle(aimAng + off, bSpeed));
        boss.fireTimer = 1.2 * enragedMult;
      } else if (pattern === 'spiral') {
        const arms = boss.enraged ? 6 : 4;
        for (let i = 0; i < arms; i++) {
          shootAngle(boss.spiralAngle + (Math.PI * 2 * i) / arms, bSpeed * 0.85, 5.5);
        }
        boss.spiralAngle += 0.42;
        boss.fireTimer = 0.34 * enragedMult;
      } else if (pattern === 'ring_nova') {
        const count = boss.enraged ? 16 : 12;
        for (let i = 0; i < count; i++) {
          shootAngle((Math.PI * 2 * i) / count + boss.spiralAngle, bSpeed * 0.8, 6);
        }
        boss.spiralAngle += 0.25;
        boss.fireTimer = 1.45 * enragedMult;
      } else if (pattern === 'cross_burst') {
        const base = boss.patternStep % 2 === 0 ? 0 : Math.PI / 4;
        boss.patternStep += 1;
        for (let i = 0; i < 8; i++) {
          shootAngle(base + (Math.PI * 2 * i) / 8, bSpeed * 0.92, 6);
        }
        boss.fireTimer = 1.0 * enragedMult;
      } else if (pattern === 'homing_orbs') {
        shootAngle(Math.PI / 2 - 0.5, bSpeed * 0.72, 8, true);
        shootAngle(Math.PI / 2 + 0.5, bSpeed * 0.72, 8, true);
        if (boss.enraged) shootAngle(aimAng, bSpeed, 6.5, false);
        boss.fireTimer = 1.55 * enragedMult;
      } else if (pattern === 'laser_sweep') {
        boss.laserState = 'telegraph';
        boss.laserTimer = 0.85;
        boss.laserX = this.player.x;
        boss.fireTimer = 2.1 * enragedMult;
      } else if (pattern === 'dash_charge') {
        boss.dashState = 'telegraph';
        boss.dashTimer = 0.65;
        boss.dashTargetX = this.player.x;
        shootAngle(aimAng - 0.3, bSpeed);
        shootAngle(aimAng + 0.3, bSpeed);
        boss.fireTimer = 2.0 * enragedMult;
      } else if (pattern === 'summoner') {
        if (this.enemies.length < 4) {
          const minionHp = Math.round(25 + lv * 5);
          [-55, 55].forEach(ox => {
            this.enemies.push({
              x: Math.max(30, Math.min(LOGICAL_W - 30, boss.x + ox)),
              y: boss.y + 30,
              baseX: boss.x + ox,
              vy: 90,
              radius: 15,
              hp: minionHp,
              maxHp: minionHp,
              emoji: '🛰️',
              color: boss.data.colors[1],
              ai: 'dive',
              age: 0,
              fireTimer: 1.1,
              hitFlash: 0,
              scoreVal: 30
            });
          });
        }
        shootAngle(aimAng, bSpeed);
        boss.fireTimer = 1.65 * enragedMult;
      }
    },

    render() {
      const sector = this.getSector(this.level);

      ctx.save();

      if (this.shakeTime > 0) {
        const sx = (Math.random() - 0.5) * this.shakeMag * 2;
        const sy = (Math.random() - 0.5) * this.shakeMag * 2;
        ctx.translate(sx, sy);
      }

      const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      bgGrad.addColorStop(0, sector.bg1);
      bgGrad.addColorStop(1, sector.bg2);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      const nebGrad = ctx.createRadialGradient(
        LOGICAL_W * 0.5,
        LOGICAL_H * 0.35,
        20,
        LOGICAL_W * 0.5,
        LOGICAL_H * 0.35,
        LOGICAL_W * 0.75
      );
      nebGrad.addColorStop(0, sector.nebula);
      nebGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = nebGrad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      for (const s of this.stars) {
        ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      for (const r of this.rings) {
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.alpha;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const p of this.powerups) {
        const pulse = 1 + Math.sin(p.age * 7) * 0.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 17 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}33`;
        ctx.fill();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = '20px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
        ctx.fillText(p.emoji, p.x, p.y + 1);
      }

      for (const b of this.playerBullets) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }

      for (const b of this.enemyBullets) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius + 2, 0, Math.PI * 2);
        ctx.fillStyle = `${b.color}55`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.homing ? '#ff006e' : b.color;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }

      for (const e of this.enemies) {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 3, 0, Math.PI * 2);
        ctx.fillStyle = e.hitFlash > 0 ? 'rgba(255,255,255,0.65)' : `${e.color}28`;
        ctx.fill();
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.font = `${e.radius * 1.45}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.fillText(e.emoji, e.x, e.y + 1);

        if (e.hp < e.maxHp) {
          const w = 28;
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(e.x - w / 2, e.y - e.radius - 9, w, 4);
          ctx.fillStyle = e.color;
          ctx.fillRect(e.x - w / 2, e.y - e.radius - 9, w * Math.max(0, e.hp / e.maxHp), 4);
        }
      }

      if (this.boss) {
        this.renderBoss(this.boss);
      }

      if (this.state === 'playing' || this.state === 'paused' || this.state === 'wave_clear') {
        this.renderPlayer();
      }

      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.font = 'bold 14px system-ui, sans-serif';
      for (const f of this.floatingTexts) {
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    },

    renderPlayer() {
      const p = this.player;
      const ship = this.getShip();
      if (p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0) {
        ctx.globalAlpha = 0.4;
      }

      const flicker = 8 + Math.random() * 10;
      ctx.beginPath();
      ctx.moveTo(p.x - 7, p.y + 16);
      ctx.lineTo(p.x + 7, p.y + 16);
      ctx.lineTo(p.x, p.y + 20 + flicker);
      ctx.closePath();
      ctx.fillStyle = ship.colors[0];
      ctx.fill();

      if (p.shield > 0) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 26, 0, Math.PI * 2);
        ctx.strokeStyle = `${ship.colors[0]}88`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.save();
      ctx.shadowColor = ship.colors[0];
      ctx.shadowBlur = 16;
      ctx.font = '34px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillText(ship.emoji, p.x, p.y);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(p.x, p.y + 2, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.globalAlpha = 1;
    },

    renderBoss(boss) {
      const c1 = boss.data.colors[0];
      const c2 = boss.data.colors[1];

      if (boss.dashState === 'telegraph') {
        ctx.fillStyle = 'rgba(255, 0, 110, 0.18)';
        ctx.fillRect(boss.x - 38, boss.y, 76, LOGICAL_H - boss.y);
        ctx.strokeStyle = '#ff006e';
        ctx.setLineDash([8, 8]);
        ctx.strokeRect(boss.x - 38, boss.y, 76, LOGICAL_H - boss.y);
        ctx.setLineDash([]);
      }

      if (boss.laserState === 'telegraph') {
        ctx.strokeStyle = '#ffbe0b';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(boss.laserX, boss.y + 25);
        ctx.lineTo(boss.laserX, LOGICAL_H);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (boss.laserState === 'firing') {
        ctx.save();
        ctx.shadowColor = c1;
        ctx.shadowBlur = 24;
        ctx.fillStyle = c1;
        ctx.fillRect(boss.laserX - 18, boss.y + 20, 36, LOGICAL_H - boss.y);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(boss.laserX - 7, boss.y + 20, 14, LOGICAL_H - boss.y);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(boss.x, boss.y);
      ctx.rotate(boss.age * (boss.enraged ? 2.4 : 1.2));
      ctx.strokeStyle = c1;
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, boss.radius + 12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-boss.age * 2.1);
      ctx.strokeStyle = c2;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, boss.radius + 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(boss.x, boss.y, boss.radius, 0, Math.PI * 2);
      ctx.fillStyle = boss.hitFlash > 0 ? 'rgba(255,255,255,0.65)' : `${c1}2a`;
      ctx.fill();

      ctx.save();
      ctx.shadowColor = boss.enraged ? '#ff006e' : c1;
      ctx.shadowBlur = boss.enraged ? 28 : 20;
      ctx.font = '72px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillText(boss.data.emoji, boss.x, boss.y + 3);
      ctx.restore();
    },

    loop(timestamp) {
      if (!this.lastTime) this.lastTime = timestamp;
      const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
      this.lastTime = timestamp;

      this.update(dt);
      this.render();
      requestAnimationFrame((ts) => this.loop(ts));
    }
  };

  /* --------------------------------------------------------------------------
     8. UI & MODAL CONTROLLER
     -------------------------------------------------------------------------- */
  const UI = {
    el(id) {
      return document.getElementById(id);
    },

    toast(msg) {
      const container = this.el('toast-container');
      const div = document.createElement('div');
      div.className = 'toast';
      div.textContent = msg;
      container.appendChild(div);
      setTimeout(() => div.remove(), 3100);
    },

    hideAllStageOverlays() {
      document.querySelectorAll('.stage-overlay').forEach(o => o.classList.remove('active'));
    },

    showOverlay(id) {
      this.hideAllStageOverlays();
      this.el(id).classList.add('active');
    },

    showBossWarning(bData) {
      this.el('boss-warning-emoji').textContent = bData.emoji;
      this.el('boss-warning-name').textContent = `Wave ${bData.level}: ${bData.name}`;
      this.el('boss-warning-title').textContent = bData.title;
      this.el('boss-warning').classList.remove('hidden');
    },

    hideBossWarning() {
      this.el('boss-warning').classList.add('hidden');
    },

    showBossHud(boss) {
      this.el('boss-hud-emoji').textContent = boss.data.emoji;
      this.el('boss-hud-name').textContent = `W${boss.data.level}: ${boss.data.name}`;
      this.el('boss-hud-title').textContent = boss.data.title;
      this.setBossEnraged(false);
      this.el('boss-hud').classList.remove('hidden');
      this.updateBossHud(boss);
    },

    updateBossHud(boss) {
      const pct = Math.max(0, (boss.hp / boss.maxHp) * 100);
      this.el('boss-hud-hp-bar').style.width = `${pct}%`;
      this.el('boss-hud-hp-text').textContent = `${Math.max(0, Math.ceil(boss.hp)).toLocaleString()}`;
    },

    setBossEnraged(flag) {
      this.el('boss-enraged-tag').classList.toggle('hidden', !flag);
    },

    hideBossHud() {
      this.el('boss-hud').classList.add('hidden');
    },

    showWaveClear(level, bossData, creditsEarned, scoreEarned) {
      this.el('clear-boss-emoji').textContent = bossData.emoji;
      this.el('clear-wave-num').textContent = level;
      this.el('clear-boss-name').textContent = `Defeated: ${bossData.name} (${bossData.title})`;
      this.el('clear-credits-earned').textContent = `+${creditsEarned.toLocaleString()} 💎`;
      this.el('clear-score-earned').textContent = `+${scoreEarned.toLocaleString()}`;
      this.showOverlay('overlay-wave-clear');
    },

    updateClearCountdown(sec) {
      this.el('clear-countdown').textContent = sec;
    },

    showGameOver(level, score, credits) {
      this.el('gameover-wave').textContent = level;
      this.el('gameover-score').textContent = score.toLocaleString();
      this.el('gameover-credits').textContent = `${credits.toLocaleString()} 💎`;
      this.showOverlay('overlay-gameover');
    },

    showVictory(score, credits) {
      this.el('victory-score').textContent = score.toLocaleString();
      this.el('victory-credits').textContent = `${credits.toLocaleString()} 💎`;
      this.showOverlay('overlay-victory');
    },

    syncHud(force = false) {
      const p = Engine.player;
      const db = SpaceWarDB.data;
      const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
      const shPct = Math.max(0, Math.min(100, (p.shield / p.maxShield) * 100));

      this.el('hud-hp-bar').style.width = `${hpPct}%`;
      this.el('hud-hp-text').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
      this.el('hud-shield-bar').style.width = `${shPct}%`;
      this.el('hud-shield-text').textContent = `${Math.ceil(p.shield)}/${p.maxShield}`;

      this.el('hud-score').textContent = Engine.score.toLocaleString();
      this.el('hud-credits').textContent = db.player.credits.toLocaleString();
      this.el('hud-wave').textContent = `W${Engine.level}/100`;
      this.el('hud-sector').textContent = `S${Engine.getSector(Engine.level).id}`;
      this.el('bomb-count-badge').textContent = Engine.bombs;

      if (force) {
        const autoOn = db.settings.autoFire;
        this.el('btn-autofire').classList.toggle('active', autoOn);
        this.el('autofire-label').textContent = autoOn ? '⚡ AUTO-FIRE: ON' : '⚡ AUTO-FIRE: OFF';
        this.el('btn-manual-fire').classList.toggle('hidden', autoOn);
        this.el('btn-mute').textContent = db.settings.sound ? '🔊' : '🔇';
      }
    },

    syncSidebars() {
      const db = SpaceWarDB.data;
      const ship = Engine.getShip();
      const highest = db.player.highestLevelUnlocked;
      const sector = Engine.getSector(Engine.state === 'title' ? highest : Engine.level);

      this.el('pilot-name-display').textContent = db.player.pilotName || 'Commander';
      this.el('ship-preview-emoji').textContent = ship.emoji;
      this.el('ship-preview-name').textContent = ship.name;

      const shownWave = Engine.state === 'title' ? highest : Engine.level;
      this.el('sidebar-wave-text').textContent = `Wave ${shownWave} / 100`;
      this.el('sidebar-sector-text').textContent = `Sector ${sector.id}: ${sector.name}`;
      this.el('sidebar-wave-bar').style.width = `${shownWave}%`;

      this.el('stat-weapon').textContent = `Lv ${db.upgrades.weapon}`;
      this.el('stat-firerate').textContent = `Lv ${db.upgrades.fireRate}`;
      this.el('stat-hull').textContent = `Lv ${db.upgrades.hull}`;
      this.el('stat-shield').textContent = `Lv ${db.upgrades.shield}`;
      this.el('stat-highscore').textContent = db.player.highScore.toLocaleString();

      this.el('title-high-wave').textContent = highest;
      this.el('title-credits').textContent = db.player.credits.toLocaleString();
      this.el('title-continue-btn').textContent = `▶ Launch Wave ${highest}`;

      const lbList = this.el('leaderboard-list');
      lbList.innerHTML = '';
      if (!db.leaderboard.length) {
        const li = document.createElement('li');
        li.className = 'muted-small';
        li.textContent = 'No runs recorded yet';
        lbList.appendChild(li);
      } else {
        db.leaderboard.forEach(entry => {
          const li = document.createElement('li');
          const nameSpan = document.createElement('span');
          nameSpan.textContent = `${entry.pilot} (W${entry.wave})`;
          const scoreStrong = document.createElement('strong');
          scoreStrong.textContent = Number(entry.score).toLocaleString();
          li.append(nameSpan, scoreStrong);
          lbList.appendChild(li);
        });
      }

      this.refreshDbBadge();
    },

    refreshDbBadge() {
      const badge = this.el('db-status-badge');
      const txt = this.el('db-status-text');
      if (SpaceWarDB.fileHandle) {
        badge.textContent = 'DISK LINKED';
        txt.textContent = 'Auto-saving live to local db.json file';
      } else if (SpaceWarDB.opfsActive) {
        badge.textContent = 'OPFS + LS';
        txt.textContent = 'db.json auto-created in browser storage';
      } else {
        badge.textContent = 'ACTIVE';
        txt.textContent = 'db.json saved automatically in browser';
      }
    },

    syncAll() {
      this.syncHud(true);
      this.syncSidebars();
    },

    /* ---------------- MODAL MANAGEMENT ---------------- */
    openModal(modalId) {
      this.closeAllModals(false);

      if (Engine.state === 'playing') {
        Engine.pausedByModal = true;
        Engine.pauseGame(false);
      } else if (Engine.state === 'wave_clear' && modalId === 'modal-hangar') {
        Engine.clearCountdownStop();
        this.el('clear-countdown').textContent = 'Paused';
      }

      if (modalId === 'modal-hangar') this.refreshHangarModal();
      if (modalId === 'modal-levels') this.refreshLevelsModal();
      if (modalId === 'modal-codex') this.refreshCodexModal();
      if (modalId === 'modal-db') this.refreshDbModal();
      if (modalId === 'modal-settings') this.refreshSettingsModal();

      this.el(modalId).classList.remove('hidden');
    },

    closeAllModals(resumeIfModalPaused = true) {
      document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
      if (resumeIfModalPaused && Engine.pausedByModal && Engine.state === 'paused') {
        Engine.resumeGame();
      }
    },

    refreshHangarModal() {
      const db = SpaceWarDB.data;
      this.el('hangar-credits').textContent = db.player.credits.toLocaleString();

      const shipsGrid = this.el('ships-grid');
      shipsGrid.innerHTML = '';
      SHIPS_DATA.forEach(ship => {
        const unlocked = db.player.unlockedShips.includes(ship.id);
        const selected = db.player.selectedShip === ship.id;

        const card = document.createElement('div');
        card.className = `shop-card${selected ? ' selected' : ''}`;

        const top = document.createElement('div');
        top.className = 'shop-top';
        const emoji = document.createElement('span');
        emoji.className = 'shop-emoji';
        emoji.textContent = ship.emoji;
        const meta = document.createElement('div');
        const h5 = document.createElement('h5');
        h5.textContent = ship.name;
        const sub = document.createElement('span');
        sub.className = 'codex-meta';
        sub.style.color = ship.colors[0];
        sub.textContent = `Speed ${ship.speed} • +${ship.hpBonus} HP`;
        meta.append(h5, sub);
        top.append(emoji, meta);

        const desc = document.createElement('p');
        desc.textContent = ship.desc;

        const btn = document.createElement('button');
        btn.type = 'button';
        if (selected) {
          btn.className = 'btn-secondary';
          btn.textContent = '✓ Equipped';
          btn.disabled = true;
        } else if (unlocked) {
          btn.className = 'btn-primary';
          btn.textContent = 'Select Starfighter';
          btn.addEventListener('click', () => {
            db.player.selectedShip = ship.id;
            Engine.refreshMaxVitalsOnly();
            SpaceWarDB.save(false);
            this.syncAll();
            this.refreshHangarModal();
            this.toast(`Equipped ${ship.name}!`);
          });
        } else {
          btn.className = 'btn-primary';
          btn.textContent = `Unlock — ${ship.cost} 💎`;
          btn.addEventListener('click', () => {
            if (db.player.credits < ship.cost) {
              this.toast(`Need ${ship.cost - db.player.credits} more 💎 credits!`);
              return;
            }
            db.player.credits -= ship.cost;
            db.player.unlockedShips.push(ship.id);
            db.player.selectedShip = ship.id;
            Engine.refreshMaxVitalsOnly();
            SoundFX.powerup();
            SpaceWarDB.save(false);
            this.syncAll();
            this.refreshHangarModal();
            this.toast(`Unlocked & equipped ${ship.name}!`);
          });
        }

        card.append(top, desc, btn);
        shipsGrid.appendChild(card);
      });

      const upgradesGrid = this.el('upgrades-grid');
      upgradesGrid.innerHTML = '';
      UPGRADES_DATA.forEach(upg => {
        const curLv = db.upgrades[upg.id] || 1;
        const isMax = curLv >= upg.max;
        const cost = Math.round(upg.baseCost * Math.pow(upg.mult, curLv - 1));

        const card = document.createElement('div');
        card.className = 'shop-card';

        const top = document.createElement('div');
        top.className = 'shop-top';
        const emoji = document.createElement('span');
        emoji.className = 'shop-emoji';
        emoji.textContent = upg.emoji;
        const meta = document.createElement('div');
        const h5 = document.createElement('h5');
        h5.textContent = upg.name;
        const lvTxt = document.createElement('span');
        lvTxt.className = 'codex-meta';
        lvTxt.textContent = `Level ${curLv} / ${upg.max}`;
        meta.append(h5, lvTxt);
        top.append(emoji, meta);

        const desc = document.createElement('p');
        desc.textContent = upg.desc;

        const btn = document.createElement('button');
        btn.type = 'button';
        if (isMax) {
          btn.className = 'btn-secondary';
          btn.textContent = '★ MAXED';
          btn.disabled = true;
        } else {
          btn.className = 'btn-primary';
          btn.textContent = `Upgrade — ${cost} 💎`;
          btn.addEventListener('click', () => {
            if (db.player.credits < cost) {
              this.toast(`Need ${cost - db.player.credits} more 💎 credits!`);
              return;
            }
            db.player.credits -= cost;
            db.upgrades[upg.id] = curLv + 1;
            Engine.refreshMaxVitalsOnly();
            if (upg.id === 'bombs') {
              Engine.bombs = Math.max(Engine.bombs, db.upgrades.bombs);
            }
            SoundFX.powerup();
            SpaceWarDB.save(false);
            this.syncAll();
            this.refreshHangarModal();
            this.toast(`${upg.name} upgraded to Lv ${curLv + 1}!`);
          });
        }

        card.append(top, desc, btn);
        upgradesGrid.appendChild(card);
      });
    },

    populateSectorSelect() {
      const sel = this.el('sector-filter');
      if (sel.options.length > 1) return;
      SECTORS_DATA.forEach(s => {
        const opt = document.createElement('option');
        opt.value = String(s.id);
        const start = (s.id - 1) * 10 + 1;
        const end = s.id * 10;
        opt.textContent = `Sector ${s.id}: ${s.name} (W${start}–${end})`;
        sel.appendChild(opt);
      });
    },

    refreshLevelsModal() {
      this.populateSectorSelect();
      const db = SpaceWarDB.data;
      const highest = db.player.highestLevelUnlocked;
      const filterVal = this.el('sector-filter').value;
      this.el('levels-summary').textContent = `${highest} / 100 Unlocked`;

      const grid = this.el('levels-grid');
      grid.innerHTML = '';

      BOSSES_DATA.forEach(b => {
        const secId = Math.floor((b.level - 1) / 10) + 1;
        if (filterVal !== 'all' && Number(filterVal) !== secId) return;

        const unlocked = b.level <= highest;
        const completed = db.player.completedLevels.includes(b.level);

        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = `level-tile${completed ? ' completed' : ''}`;
        tile.disabled = !unlocked;

        const num = document.createElement('div');
        num.className = 'level-num';
        num.textContent = completed ? `W${b.level} ✓` : unlocked ? `W${b.level}` : `W${b.level} 🔒`;

        const emo = document.createElement('div');
        emo.className = 'level-emoji';
        emo.textContent = unlocked ? b.emoji : '❔';

        const bName = document.createElement('div');
        bName.className = 'level-boss-name';
        bName.textContent = unlocked ? b.name : 'Locked';

        tile.append(num, emo, bName);
        if (unlocked) {
          tile.addEventListener('click', () => {
            this.closeAllModals(false);
            Engine.startWave(b.level, true);
          });
        }
        grid.appendChild(tile);
      });
    },

    refreshCodexModal() {
      const defeated = SpaceWarDB.data.bossCodex.defeatedIds;
      const filter = this.el('codex-filter').value;
      this.el('codex-summary').textContent = `${defeated.length} / 100 Defeated`;

      const grid = this.el('codex-grid');
      grid.innerHTML = '';

      BOSSES_DATA.forEach(b => {
        const isDefeated = defeated.includes(b.level);
        if (filter === 'defeated' && !isDefeated) return;
        if (filter === 'undiscovered' && isDefeated) return;

        const card = document.createElement('div');
        card.className = `codex-card${isDefeated ? '' : ' undiscovered'}`;

        const top = document.createElement('div');
        top.className = 'codex-top';

        const emo = document.createElement('div');
        emo.className = 'codex-emoji';
        emo.textContent = isDefeated ? b.emoji : '❓';
        if (isDefeated) {
          emo.style.boxShadow = `0 0 12px ${b.colors[0]}55`;
        }

        const info = document.createElement('div');
        const h5 = document.createElement('h5');
        h5.textContent = isDefeated ? `Wave ${b.level}: ${b.name}` : `Wave ${b.level}: Unknown Boss`;
        const meta = document.createElement('div');
        meta.className = 'codex-meta';
        meta.textContent = isDefeated ? `${b.title} • ${b.pattern.replace('_', ' ')}` : 'Defeat wave boss to unlock';
        info.append(h5, meta);
        top.append(emo, info);

        const lore = document.createElement('p');
        lore.className = 'codex-lore';
        lore.textContent = isDefeated ? b.lore : 'Cosmic radar signature undetected. Conquer this wave to archive boss telemetry.';

        const dots = document.createElement('div');
        dots.className = 'color-dots';
        b.colors.forEach(col => {
          const d = document.createElement('span');
          d.className = 'color-dot';
          d.style.backgroundColor = isDefeated ? col : '#334155';
          dots.appendChild(d);
        });

        card.append(top, lore, dots);
        grid.appendChild(card);
      });
    },

    refreshDbModal() {
      const lsStatus = 'localStorage (space_war_db_json): ACTIVE';
      const opfsStatus = SpaceWarDB.opfsActive
        ? 'Origin Private File System (db.json): AUTO-CREATED'
        : 'Origin Private File System: Available when served on localhost / HTTPS';
      const diskStatus = SpaceWarDB.fileHandle
        ? 'Physical Disk File (db.json): LINKED (Live Auto-Sync ON)'
        : 'Physical Disk File: Not linked yet (click "Save / Link db.json on Disk" or "Download db.json")';

      this.el('db-storage-details').textContent = `${lsStatus} | ${opfsStatus} | ${diskStatus}`;
      this.el('db-json-preview').textContent = JSON.stringify(SpaceWarDB.data, null, 2);
    },

    refreshSettingsModal() {
      const db = SpaceWarDB.data;
      this.el('input-pilot-name').value = db.player.pilotName || 'Commander';
      this.el('toggle-sound').checked = !!db.settings.sound;
      this.el('toggle-autofire').checked = !!db.settings.autoFire;
      this.el('toggle-shake').checked = !!db.settings.screenShake;
      this.el('select-particles').value = db.settings.particles || 'high';
    }
  };

  /* --------------------------------------------------------------------------
     9. EVENT BINDINGS & BOOTSTRAP
     -------------------------------------------------------------------------- */
  function bindEvents() {
    // Resize observer for perfect responsive canvas scaling
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(() => Engine.resizeCanvas()).observe(stageEl);
    }
    window.addEventListener('resize', () => Engine.resizeCanvas());

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      Engine.keys.add(e.code);

      if (e.code === 'KeyB' || e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        Engine.triggerMegaBomb();
      }

      if (e.code === 'KeyP' || e.code === 'Escape') {
        const anyModalOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some(
          m => !m.classList.contains('hidden')
        );
        if (anyModalOpen) {
          UI.closeAllModals(true);
        } else if (Engine.state === 'playing') {
          Engine.pauseGame(true);
        } else if (Engine.state === 'paused') {
          Engine.resumeGame();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      Engine.keys.delete(e.code);
    });

    // Pointer / Touch Canvas Drag Steering (relative 1:1 movement so fingers never block ship)
    canvas.addEventListener('pointerdown', (e) => {
      SoundFX.ensureContext();
      Engine.pointer.active = true;
      Engine.pointer.lastX = e.clientX;
      Engine.pointer.lastY = e.clientY;
      Engine.pointer.isTouch = e.pointerType === 'touch';
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!Engine.pointer.active || Engine.state !== 'playing') return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const scaleX = LOGICAL_W / rect.width;
      const scaleY = LOGICAL_H / rect.height;
      const mult = Engine.pointer.isTouch ? 1.15 : 1.0;

      const dx = (e.clientX - Engine.pointer.lastX) * scaleX * mult;
      const dy = (e.clientY - Engine.pointer.lastY) * scaleY * mult;

      Engine.player.x = Math.max(24, Math.min(LOGICAL_W - 24, Engine.player.x + dx));
      Engine.player.y = Math.max(45, Math.min(LOGICAL_H - 30, Engine.player.y + dy));

      Engine.pointer.lastX = e.clientX;
      Engine.pointer.lastY = e.clientY;
    });

    const stopPointer = () => {
      Engine.pointer.active = false;
    };
    canvas.addEventListener('pointerup', stopPointer);
    canvas.addEventListener('pointercancel', stopPointer);

    // Bottom Action Strip
    UI.el('btn-bomb').addEventListener('click', (e) => {
      e.currentTarget.blur();
      Engine.triggerMegaBomb();
    });

    UI.el('btn-autofire').addEventListener('click', (e) => {
      e.currentTarget.blur();
      SpaceWarDB.data.settings.autoFire = !SpaceWarDB.data.settings.autoFire;
      SpaceWarDB.save(false);
      UI.syncHud(true);
    });

    const manualBtn = UI.el('btn-manual-fire');
    manualBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      Engine.manualFireHeld = true;
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => {
      manualBtn.addEventListener(ev, () => {
        Engine.manualFireHeld = false;
      });
    });

    // Top HUD Action Buttons
    UI.el('btn-mute').addEventListener('click', (e) => {
      e.currentTarget.blur();
      SpaceWarDB.data.settings.sound = !SpaceWarDB.data.settings.sound;
      SpaceWarDB.save(false);
      UI.syncHud(true);
      UI.toast(SpaceWarDB.data.settings.sound ? 'Sound FX Enabled' : 'Sound FX Muted');
    });

    UI.el('btn-pause').addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (Engine.state === 'playing') Engine.pauseGame(true);
      else if (Engine.state === 'paused') Engine.resumeGame();
    });

    UI.el('btn-mobile-menu').addEventListener('click', () => UI.openModal('mobile-drawer'));

    // Title Overlay Buttons
    UI.el('title-continue-btn').addEventListener('click', () => {
      Engine.startWave(SpaceWarDB.data.player.highestLevelUnlocked, true);
    });
    UI.el('title-start-btn').addEventListener('click', () => {
      Engine.startWave(1, true);
    });

    // Pause Overlay Buttons
    UI.el('pause-resume-btn').addEventListener('click', () => Engine.resumeGame());
    UI.el('pause-restart-btn').addEventListener('click', () => Engine.startWave(Engine.level, false));
    UI.el('pause-hangar-btn').addEventListener('click', () => UI.openModal('modal-hangar'));
    UI.el('pause-menu-btn').addEventListener('click', () => {
      Engine.state = 'title';
      UI.hideBossHud();
      UI.hideBossWarning();
      UI.syncSidebars();
      UI.showOverlay('overlay-title');
    });

    // Wave Clear Overlay Buttons
    UI.el('clear-next-btn').addEventListener('click', () => Engine.startWave(Engine.level + 1, false));
    UI.el('clear-hangar-btn').addEventListener('click', () => UI.openModal('modal-hangar'));

    // Game Over Overlay Buttons
    UI.el('gameover-retry-btn').addEventListener('click', () => Engine.startWave(Engine.level, true));
    UI.el('gameover-hangar-btn').addEventListener('click', () => UI.openModal('modal-hangar'));
    UI.el('gameover-menu-btn').addEventListener('click', () => {
      Engine.state = 'title';
      UI.syncSidebars();
      UI.showOverlay('overlay-title');
    });

    // Victory Overlay Buttons
    UI.el('victory-codex-btn').addEventListener('click', () => UI.openModal('modal-codex'));
    UI.el('victory-replay-btn').addEventListener('click', () => UI.openModal('modal-levels'));

    // Modal Open / Close Triggers
    document.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => UI.openModal(btn.getAttribute('data-open-modal')));
    });

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => UI.closeAllModals(true));
    });

    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) UI.closeAllModals(true);
      });
    });

    // Filters
    UI.el('sector-filter').addEventListener('change', () => UI.refreshLevelsModal());
    UI.el('codex-filter').addEventListener('change', () => UI.refreshCodexModal());

    // db.json Manager Controls
    UI.el('btn-db-link').addEventListener('click', () => SpaceWarDB.linkPhysicalDbFile());
    UI.el('btn-db-download').addEventListener('click', () => SpaceWarDB.downloadDbJson());
    UI.el('input-db-import').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        await SpaceWarDB.importDbJson(file);
      } catch (err) {
        UI.toast('Invalid db.json file format.');
      }
      e.target.value = '';
    });
    UI.el('btn-db-reset').addEventListener('click', async () => {
      if (window.confirm('Reset all Space War credits, ships, upgrades, and 100-wave progress?')) {
        await SpaceWarDB.resetAll();
      }
    });

    // Settings Save Button
    UI.el('btn-save-settings').addEventListener('click', async () => {
      const db = SpaceWarDB.data;
      const rawName = UI.el('input-pilot-name').value.trim();
      db.player.pilotName = rawName || 'Commander';
      db.settings.sound = UI.el('toggle-sound').checked;
      db.settings.autoFire = UI.el('toggle-autofire').checked;
      db.settings.screenShake = UI.el('toggle-shake').checked;
      db.settings.particles = UI.el('select-particles').value;
      await SpaceWarDB.save(false);
      UI.syncAll();
      UI.closeAllModals(true);
      UI.toast('Settings saved to db.json!');
    });
  }

  async function bootstrap() {
    await SpaceWarDB.init();
    Engine.initStars();
    Engine.resizeCanvas();
    Engine.resetPlayerStats(true);
    bindEvents();
    UI.syncAll();
    UI.showOverlay('overlay-title');
    requestAnimationFrame((ts) => Engine.loop(ts));
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
