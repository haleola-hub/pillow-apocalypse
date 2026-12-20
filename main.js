// =============================================================================
// PILLOW APOCALYPSE — by Austin (age 9)
// Slice 4: Quality pass — audio, shadows, screen shake, better art,
//          floating damage numbers, boss health bar, polished particles,
//          item magnetism, low-HP vignette, animated title screen.
//
// HOW TO TWEAK THE GAME:
//   - Change CONFIG values to make the game easier/harder
//   - Edit BOSS_TIERS to change boss stats / order
//   - Edit RECIPES to change what crafting needs
//   - Edit PILLOW_VARIANTS to add new pillow looks
//   - Edit LEVEL_PALETTES to retint each level's ground and sky
// =============================================================================

const CONFIG = {
  WORLD_WIDTH: 1000,
  WORLD_HEIGHT: 700,

  PLAYER_SPEED: 220,
  PLAYER_HP: 5,
  PLAYER_INVULN_SEC: 1.0,

  PUNCH_RANGE: 70,
  PUNCH_DAMAGE: 1,
  PUNCH_COOLDOWN: 0.28,

  SWORD_RANGE: 105,
  SWORD_DAMAGE: 2,

  BOW_COOLDOWN: 0.40,
  ARROW_SPEED: 700,
  ARROW_DAMAGE: 1,
  ARROW_LIFE: 1.6,

  SHIELD_BLOCK_CHANCE: 0.40,

  WINGS_SPEED_MULT: 1.5,
  WINGS_HIT_INVULN_SEC: 1.0,

  POWERUP_DURATION_SEC: 15,
  POWERUP_BLINK_SEC:    3,

  PILLOW_SPEED: 70,
  PILLOW_HP: 1,
  PILLOW_DAMAGE: 1,
  PILLOW_SPAWN_SEC: 1.2,

  BOSS_DAMAGE_TICK: 1.0,

  BONUS_FEATHER_CHANCE: 0.50,
  HEART_DROP_CHANCE:    0.08,
  STRING_DROP_CHANCE:   0.35,

  // Item magnetism — pickups glide toward player when close
  PICKUP_MAGNET_RADIUS: 80,
  PICKUP_MAGNET_SPEED:  260,

  // Shake magnitudes (pixels)
  SHAKE_PUNCH: 2,
  SHAKE_SWORD: 4,
  SHAKE_HURT:  8,
  SHAKE_BOSS_HIT: 6,
  SHAKE_BOSS_DEATH: 20,
};

function pillowsForLevel(level) { return level * 10; }

// Per-level color palette for ground & sky accents
const LEVEL_PALETTES = [
  { sky: [55, 60, 75],    ground: [70, 72, 85],   accent: [160, 150, 180] },
  { sky: [60, 55, 80],    ground: [80, 70, 95],   accent: [180, 150, 200] },
  { sky: [70, 55, 70],    ground: [90, 70, 90],   accent: [200, 150, 190] },
  { sky: [70, 55, 55],    ground: [95, 70, 70],   accent: [220, 160, 160] },
  { sky: [55, 45, 50],    ground: [80, 60, 70],   accent: [210, 150, 180] },
  { sky: [40, 40, 60],    ground: [60, 60, 85],   accent: [180, 150, 220] },
  { sky: [25, 30, 55],    ground: [45, 55, 85],   accent: [150, 160, 230] },
];
function paletteForLevel(level) {
  return LEVEL_PALETTES[Math.min(level - 1, LEVEL_PALETTES.length - 1)];
}

const BOSS_TIERS = [
  { name: "Dorm Bed",        hp: 6,  speed: 55, size: [150, 95],  pillowCount: 1,
    frame: [120, 80, 50],    sheet: [240, 220, 190],  drops: { wood: 1, feathers: 5 } },
  { name: "Twin Bed",        hp: 9,  speed: 58, size: [180, 115], pillowCount: 1,
    frame: [110, 70, 50],    sheet: [220, 200, 240],  drops: { wood: 2, feathers: 5 } },
  { name: "Full Bed",        hp: 13, speed: 60, size: [215, 135], pillowCount: 2,
    frame: [100, 60, 50],    sheet: [200, 220, 240],  drops: { wood: 2, feathers: 7, string: 1 } },
  { name: "Queen Bed",       hp: 18, speed: 62, size: [255, 160], pillowCount: 2,
    frame: [90, 55, 45],     sheet: [220, 240, 210],  drops: { wood: 3, feathers: 8, string: 2 } },
  { name: "King Bed",        hp: 24, speed: 65, size: [295, 185], pillowCount: 3,
    frame: [80, 50, 40],     sheet: [240, 210, 170],  drops: { wood: 3, feathers: 10, string: 2 } },
  { name: "California King", hp: 32, speed: 68, size: [330, 210], pillowCount: 3,
    frame: [70, 45, 35],     sheet: [230, 170, 190],  drops: { wood: 4, feathers: 12, string: 3 } },
  { name: "Alaskan King",    hp: 45, speed: 70, size: [400, 250], pillowCount: 4,
    frame: [60, 40, 30],     sheet: [200, 220, 255],  drops: { wood: 6, feathers: 18, string: 5 } },
];

const PILLOW_VARIANTS = [
  { color: [252, 250, 245], pattern: "plain"    },
  { color: [240, 232, 232], pattern: "stripes"  },
  { color: [255, 240, 245], pattern: "dots"     },
  { color: [240, 245, 255], pattern: "plain"    },
  { color: [255, 250, 230], pattern: "stripes"  },
  { color: [245, 240, 250], pattern: "dots"     },
  { color: [230, 245, 240], pattern: "checker"  },
  { color: [255, 230, 230], pattern: "stars"    },
];

const ITEMS = {
  feather: { glyph: "🪶", color: [250, 250, 250], stat: "feathers" },
  heart:   { glyph: "❤", color: [255, 80, 100],  heal: true        },
  string:  { glyph: "🧵", color: [230, 200, 160], stat: "string"   },
  wood:    { glyph: "🪵", color: [160, 110, 70],  stat: "wood"     },
};

const RECIPES = {
  wings: {
    label: "Wings", glyph: "🪽",
    cost: { feathers: 10 },
    flag: "hasWings",
    desc: "Fly 50% faster + brief invuln on pillow hit (15s)",
  },
  sword: {
    label: "Sword", glyph: "⚔️",
    cost: { feathers: 10, wood: 1 },
    flag: "hasSword",
    desc: "Bigger swing, double damage",
  },
  shield: {
    label: "Shield", glyph: "🛡️",
    cost: { wood: 3 },
    flag: "hasShield",
    desc: "40% chance to block any hit",
  },
  bow: {
    label: "Bow & Arrow", glyph: "🏹",
    cost: { feathers: 1, string: 1, wood: 2 },
    flag: "hasBow",
    desc: "Press F to shoot arrows",
  },
};

const CRAFT_KEYS = {
  wings:  { letter: "q", digit: "1" },
  sword:  { letter: "e", digit: "2" },
  shield: { letter: "r", digit: "3" },
  bow:    { letter: "t", digit: "4" },
};

const PLAYER_BODY_RGB = [80, 130, 220];

// =============================================================================
// INIT
// =============================================================================
kaboom({
  width: CONFIG.WORLD_WIDTH,
  height: CONFIG.WORLD_HEIGHT,
  background: [55, 60, 75],
  letterbox: true,
  global: true,
  crisp: true,
});

// =============================================================================
// AUDIO — Web Audio synthesis (no files needed)
// =============================================================================
let audioCtx = null;
let musicGain = null;

function initAudio() {
  if (audioCtx) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    musicGain = audioCtx.createGain();
    musicGain.gain.value = 0.04;
    musicGain.connect(audioCtx.destination);
  } catch (e) { audioCtx = null; }
}

function tone({ freq=440, type="square", dur=0.1, vol=0.12, slide=null, attack=0.005 }) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise({ dur=0.2, vol=0.15, highpass=200, lowpass=8000 }) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * dur, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const hp = audioCtx.createBiquadFilter();
  hp.type = "highpass"; hp.frequency.value = highpass;
  const lp = audioCtx.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = lowpass;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(hp).connect(lp).connect(g).connect(audioCtx.destination);
  src.start(t);
}

const SFX = {
  punch:      () => noise({ dur: 0.08, vol: 0.18, highpass: 400, lowpass: 2500 }),
  sword:      () => { tone({ freq: 900, type: "sawtooth", dur: 0.12, vol: 0.10, slide: 300 });
                      noise({ dur: 0.1, vol: 0.08, highpass: 2000 }); },
  poof:       () => noise({ dur: 0.15, vol: 0.12, highpass: 800, lowpass: 3000 }),
  pickup:     () => { tone({ freq: 660, type: "square", dur: 0.06, vol: 0.10 });
                      tone({ freq: 990, type: "square", dur: 0.06, vol: 0.10 }); },
  heal:       () => { tone({ freq: 523, type: "triangle", dur: 0.09, vol: 0.14 });
                      setTimeout(() => tone({ freq: 784, type: "triangle", dur: 0.12, vol: 0.14 }), 70); },
  craft:      () => { tone({ freq: 523, type: "triangle", dur: 0.09, vol: 0.14 });
                      setTimeout(() => tone({ freq: 659, type: "triangle", dur: 0.09, vol: 0.14 }), 80);
                      setTimeout(() => tone({ freq: 784, type: "triangle", dur: 0.12, vol: 0.14 }), 160);
                      setTimeout(() => tone({ freq: 1047, type: "triangle", dur: 0.18, vol: 0.14 }), 240); },
  bossHit:    () => { tone({ freq: 180, type: "square", dur: 0.14, vol: 0.14, slide: 80 });
                      noise({ dur: 0.1, vol: 0.10, highpass: 100, lowpass: 1500 }); },
  bossDeath:  () => { tone({ freq: 220, type: "sawtooth", dur: 0.6, vol: 0.18, slide: 50 });
                      noise({ dur: 0.6, vol: 0.15, highpass: 100, lowpass: 2000 }); },
  bow:        () => tone({ freq: 500, type: "triangle", dur: 0.12, vol: 0.1, slide: 180 }),
  arrowHit:   () => noise({ dur: 0.07, vol: 0.1, highpass: 1500 }),
  hurt:       () => { tone({ freq: 200, type: "square", dur: 0.18, vol: 0.14, slide: 80 });
                      noise({ dur: 0.1, vol: 0.08, highpass: 100, lowpass: 800 }); },
  expire:     () => { tone({ freq: 440, type: "triangle", dur: 0.2, vol: 0.1, slide: 150 }); },
  bossIntro:  () => { tone({ freq: 90, type: "sawtooth", dur: 0.8, vol: 0.18, slide: 50 });
                      noise({ dur: 0.8, vol: 0.12, highpass: 50, lowpass: 400 }); },
  win:        () => { const notes = [523, 659, 784, 1047];
                      notes.forEach((f, i) => setTimeout(() => tone({ freq: f, type: "triangle", dur: 0.25, vol: 0.14 }), i * 140)); },
  lose:       () => { tone({ freq: 400, type: "sawtooth", dur: 0.9, vol: 0.18, slide: 80 }); },
  blocked:    () => tone({ freq: 800, type: "square", dur: 0.08, vol: 0.12 }),
  levelClear: () => { const notes = [659, 784, 1047, 1319];
                      notes.forEach((f, i) => setTimeout(() => tone({ freq: f, type: "square", dur: 0.18, vol: 0.12 }), i * 100)); },
};

// =============================================================================
// HELPERS
// =============================================================================
function formatCost(cost) {
  return Object.entries(cost)
    .map(([stat, qty]) => qty + " " + ITEMS[stat === "feathers" ? "feather" : stat].glyph)
    .join("  ");
}
function emptyInventory() {
  return {
    feathers: 0, wood: 0, string: 0,
    hasWings: false, hasSword: false, hasShield: false, hasBow: false,
  };
}

// Attach a soft elliptical shadow underneath the object (as a sibling added first)
function addShadow(x, y, w, h, opacity_=0.32) {
  return add([
    rect(w, h, { radius: Math.min(w, h) / 2 }),
    pos(x, y),
    anchor("center"),
    color(0, 0, 0),
    opacity(opacity_),
    "shadow",
    { followTarget: null, followOffsetY: 0 },
  ]);
}

// =============================================================================
// COMPOSITE ART HELPERS
// =============================================================================

function attachCharacterArt(parent) {
  // Hair
  parent.add([rect(22, 6, { radius: 3 }), pos(0, -30), anchor("center"), color(80, 50, 30)]);
  // Head
  parent.add([circle(11), pos(0, -22), anchor("center"), color(255, 220, 180), outline(2, rgb(180, 130, 90))]);
  // Eyes
  parent.add([circle(1.8), pos(-3.5, -23), anchor("center"), color(30, 25, 20)]);
  parent.add([circle(1.8), pos( 3.5, -23), anchor("center"), color(30, 25, 20)]);
  // Mouth
  parent.add([rect(5, 1.8, { radius: 1 }), pos(0, -18), anchor("center"), color(120, 60, 60)]);
  // Arms
  parent.add([rect(6, 16, { radius: 3 }), pos(-19, -2), anchor("center"),
              color(255, 220, 180), outline(2, rgb(180, 130, 90)), "armL"]);
  parent.add([rect(6, 16, { radius: 3 }), pos(19, -2), anchor("center"),
              color(255, 220, 180), outline(2, rgb(180, 130, 90)), "armR"]);
  // Shirt stripe (adds some pop)
  parent.add([rect(32, 6), pos(0, 2), anchor("center"), color(255, 255, 255), opacity(0.25)]);
  // Legs
  parent.add([rect(8, 14, { radius: 2 }), pos(-7, 22), anchor("center"),
              color(50, 50, 90), outline(2, rgb(20, 20, 50)), "legL"]);
  parent.add([rect(8, 14, { radius: 2 }), pos( 7, 22), anchor("center"),
              color(50, 50, 90), outline(2, rgb(20, 20, 50)), "legR"]);
  // Shoes
  parent.add([rect(10, 4, { radius: 1 }), pos(-7, 30), anchor("center"), color(30, 30, 30)]);
  parent.add([rect(10, 4, { radius: 1 }), pos( 7, 30), anchor("center"), color(30, 30, 30)]);
}

function attachBedArt(boss, tier, levelTint) {
  const [w, h] = tier.size;
  const [fr, fg, fb] = tier.frame;
  const [sr, sg, sb] = tier.sheet;

  // Bed-frame shadow underside (darker)
  boss.add([
    rect(w * 0.98, h * 0.2, { radius: 10 }),
    pos(0, h * 0.42),
    anchor("center"),
    color(Math.max(0, fr - 30), Math.max(0, fg - 30), Math.max(0, fb - 30)),
    opacity(0.9),
  ]);
  // Headboard
  boss.add([
    rect(w * 0.12, h * 1.0, { radius: 6 }),
    pos(-w / 2 + w * 0.06, -h * 0.03),
    anchor("center"),
    color(fr, fg, fb),
    outline(2, rgb(Math.max(0, fr - 30), Math.max(0, fg - 30), Math.max(0, fb - 30))),
  ]);
  // Headboard decorative stripe
  boss.add([
    rect(w * 0.08, h * 0.08, { radius: 3 }),
    pos(-w / 2 + w * 0.06, -h * 0.35),
    anchor("center"),
    color(Math.min(255, fr + 40), Math.min(255, fg + 40), Math.min(255, fb + 40)),
  ]);
  // Footboard
  boss.add([
    rect(w * 0.07, h * 0.65, { radius: 4 }),
    pos(w / 2 - w * 0.035, h * 0.05),
    anchor("center"),
    color(fr, fg, fb),
    outline(2, rgb(Math.max(0, fr - 30), Math.max(0, fg - 30), Math.max(0, fb - 30))),
  ]);
  // Mattress (bright sheet)
  boss.add([
    rect(w * 0.76, h * 0.52, { radius: 10 }),
    pos(w * 0.05, h * 0.00),
    anchor("center"),
    color(sr, sg, sb),
    outline(2, rgb(Math.max(0, sr - 50), Math.max(0, sg - 50), Math.max(0, sb - 50))),
  ]);
  // Comforter fold (diagonal stripe)
  boss.add([
    rect(w * 0.76, h * 0.12, { radius: 4 }),
    pos(w * 0.05, h * 0.18),
    anchor("center"),
    color(Math.max(0, sr - 40), Math.max(0, sg - 40), Math.max(0, sb - 40)),
    opacity(0.75),
  ]);
  // Decorative stitching dots on mattress
  for (let i = -3; i <= 3; i++) {
    boss.add([
      circle(1.5),
      pos(w * 0.05 + i * (w * 0.1), h * 0.08),
      anchor("center"),
      color(Math.max(0, sr - 80), Math.max(0, sg - 80), Math.max(0, sb - 80)),
      opacity(0.6),
    ]);
  }
  // Pillows on top of bed
  const pillowSlot = w * 0.5 / Math.max(1, tier.pillowCount);
  for (let i = 0; i < tier.pillowCount; i++) {
    const px = -w * 0.18 + i * pillowSlot;
    // Pillow body
    boss.add([
      rect(Math.min(52, w * 0.19), 18, { radius: 6 }),
      pos(px, -h * 0.22),
      anchor("center"),
      color(255, 245, 250),
      outline(1, rgb(190, 180, 185)),
    ]);
    // Pillow stripe
    boss.add([
      rect(Math.min(44, w * 0.16), 3, { radius: 1 }),
      pos(px, -h * 0.22),
      anchor("center"),
      color(230, 200, 220),
      opacity(0.5),
    ]);
  }
  // Bed legs (4 corners)
  boss.add([rect(10, 14, { radius: 2 }), pos(-w/2 + 16, h/2 - 2), anchor("center"), color(30, 20, 15)]);
  boss.add([rect(10, 14, { radius: 2 }), pos( w/2 - 16, h/2 - 2), anchor("center"), color(30, 20, 15)]);
  // Menacing red "eyes" on the headboard (gives it personality)
  boss.add([circle(3), pos(-w / 2 + w * 0.09, -h * 0.2), anchor("center"), color(255, 50, 50)]);
  boss.add([circle(3), pos(-w / 2 + w * 0.09, -h * 0.05), anchor("center"), color(255, 50, 50)]);
  // Boss name floating above
  boss.add([
    text(tier.name, { size: 16 }),
    pos(0, -h / 2 - 20),
    anchor("center"),
    color(255, 220, 100),
    outline(2, rgb(80, 40, 0)),
  ]);
}

function attachPillowArt(pillow, variant) {
  // Stitching along the border
  const dots = [
    [-13, -8], [-4, -10], [4, -10], [13, -8],
    [-13,  8], [-4,  10], [4,  10], [13,  8],
  ];
  for (const [dx, dy] of dots) {
    pillow.add([circle(1.4), pos(dx, dy), anchor("center"), color(170, 160, 165)]);
  }
  // Pattern overlay
  if (variant.pattern === "stripes") {
    for (const dx of [-9, 0, 9]) {
      pillow.add([rect(2, 18, { radius: 1 }), pos(dx, 0), anchor("center"),
                  color(180, 165, 175), opacity(0.55)]);
    }
  } else if (variant.pattern === "dots") {
    for (const [dx, dy] of [[-7, -3], [7, 3], [0, 0], [-5, 5], [5, -5]]) {
      pillow.add([circle(2), pos(dx, dy), anchor("center"),
                  color(220, 180, 200), opacity(0.65)]);
    }
  } else if (variant.pattern === "checker") {
    for (const [dx, dy] of [[-8, -4], [0, -4], [8, -4], [-4, 4], [4, 4]]) {
      pillow.add([rect(4, 4), pos(dx, dy), anchor("center"),
                  color(200, 220, 210), opacity(0.7)]);
    }
  } else if (variant.pattern === "stars") {
    for (const [dx, dy] of [[-6, -3], [6, -3], [0, 4]]) {
      pillow.add([text("✦", { size: 9 }), pos(dx, dy), anchor("center"),
                  color(230, 180, 180)]);
    }
  }
  // Central button
  pillow.add([circle(1.8), pos(0, 0), anchor("center"), color(150, 130, 140)]);
}

// =============================================================================
// TITLE SCENE
// =============================================================================
scene("title", () => {
  // Animated falling-pillow background
  loop(0.35, () => {
    add([
      rect(28 + rand(0, 12), 20 + rand(0, 6), { radius: 6 }),
      pos(rand(0, width()), -40),
      anchor("center"),
      color(245, 245, 250),
      outline(1, rgb(180, 180, 190)),
      opacity(0.25),
      move(vec2(0, 1), 60 + rand(0, 40)),
      rotate(rand(0, 360)),
      lifespan(12, { fade: 2 }),
      "titleBgPillow",
    ]);
  });

  // Sunrise gradient disc behind the title
  add([
    circle(280),
    pos(width() / 2, 290),
    anchor("center"),
    color(255, 180, 90),
    opacity(0.15),
  ]);

  add([
    text("PILLOW APOCALYPSE", { size: 60 }),
    pos(width() / 2, 270),
    anchor("center"),
    color(255, 180, 100),
    outline(3, rgb(90, 40, 20)),
  ]);
  add([
    text("Survive. Gather. Craft. Beat all 7 bosses.", { size: 22 }),
    pos(width() / 2, 320),
    anchor("center"),
    color(220, 220, 220),
  ]);

  // Controls panel
  const panelY = 480;
  const panelW = 720;
  const panelH = 240;
  add([
    rect(panelW, panelH, { radius: 14 }),
    pos(width() / 2, panelY),
    anchor("center"),
    color(25, 28, 38),
    outline(2, rgb(90, 90, 120)),
    opacity(0.92),
  ]);
  add([
    text("CONTROLS", { size: 22 }),
    pos(width() / 2, panelY - panelH / 2 + 24),
    anchor("center"),
    color(255, 200, 100),
  ]);

  const colLeftKeyX  = width() / 2 - 200;
  const colLeftLblX  = width() / 2 - 175;
  const colRightKeyX = width() / 2 + 60;
  const colRightLblX = width() / 2 + 85;
  const rowsTop = panelY - 60;
  const rowH    = 28;

  const leftRows = [
    ["WASD / Arrows", "Move"],
    ["SPACE",         "Attack (punch / sword)"],
    ["F",             "Shoot bow"],
    ["P / ESC",       "Pause + Quit menu"],
  ];
  const rightRows = [
    ["Q",  "Craft 🪽 Wings"],
    ["E",  "Craft ⚔️ Sword"],
    ["R",  "Craft 🛡️ Shield"],
    ["T",  "Craft 🏹 Bow"],
  ];
  for (let i = 0; i < leftRows.length; i++) {
    add([text(leftRows[i][0], { size: 16 }), pos(colLeftKeyX, rowsTop + i * rowH),
         anchor("right"), color(255, 230, 130)]);
    add([text(leftRows[i][1], { size: 16 }), pos(colLeftLblX, rowsTop + i * rowH),
         anchor("left"),  color(220, 220, 220)]);
  }
  for (let i = 0; i < rightRows.length; i++) {
    add([text(rightRows[i][0], { size: 16 }), pos(colRightKeyX, rowsTop + i * rowH),
         anchor("right"), color(255, 230, 130)]);
    add([text(rightRows[i][1], { size: 16 }), pos(colRightLblX, rowsTop + i * rowH),
         anchor("left"),  color(220, 220, 220)]);
  }

  const startLabel = add([
    text("Press SPACE to start", { size: 28 }),
    pos(width() / 2, 635),
    anchor("center"),
    color(255, 255, 100),
  ]);
  startLabel.onUpdate(() => {
    startLabel.opacity = 0.5 + 0.5 * Math.sin(time() * 4);
  });

  add([
    text("a game by Austin", { size: 16 }),
    pos(width() / 2, height() - 22),
    anchor("center"),
    color(140, 140, 160),
  ]);

  onKeyPress("space", () => {
    initAudio();
    SFX.pickup();
    go("game", { level: 1, inventory: emptyInventory() });
  });
});

// =============================================================================
// GAME SCENE — handles ALL levels
// =============================================================================
scene("game", ({ level = 1, inventory = null } = {}) => {
  const inv = inventory || emptyInventory();
  const tier = BOSS_TIERS[Math.min(level - 1, BOSS_TIERS.length - 1)];
  const pillowGoal = pillowsForLevel(level);
  const palette = paletteForLevel(level);

  // Recolor the sky per level
  setBackground(palette.sky[0], palette.sky[1], palette.sky[2]);

  const state = {
    level,
    pillowGoal,
    pillowsKilled: 0,
    feathers: inv.feathers,
    wood: inv.wood,
    string: inv.string,
    hasWings: !!inv.hasWings,
    hasSword: !!inv.hasSword,
    hasShield: !!inv.hasShield,
    hasBow: !!inv.hasBow,
    powerupTimers: {
      hasWings:  inv.hasWings  ? CONFIG.POWERUP_DURATION_SEC : 0,
      hasSword:  inv.hasSword  ? CONFIG.POWERUP_DURATION_SEC : 0,
      hasShield: inv.hasShield ? CONFIG.POWERUP_DURATION_SEC : 0,
      hasBow:    inv.hasBow    ? CONFIG.POWERUP_DURATION_SEC : 0,
    },
    icons: { hasWings: null, hasSword: null, hasShield: null, hasBow: null },
    swordSwingTimer: 0,
    bossSpawned: false,
    bossDead: false,
    paused: false,
    player: null,
    facing: vec2(1, 0),
    walkPhase: 0,
    punchCooldown: 0,
    bowCooldown: 0,
    invulnTimer: 0,
    bossContactTimer: 0,
    playerShadow: null,
  };

  // ---- BACKGROUND: ground tile + street grid ----
  // Ground base
  add([
    rect(width(), height()),
    pos(0, 0),
    color(palette.ground[0], palette.ground[1], palette.ground[2]),
  ]);
  // Grid lines (subtle lane marks)
  for (let x = 0; x < width(); x += 80) {
    add([
      rect(1, height()),
      pos(x, 0),
      color(palette.accent[0], palette.accent[1], palette.accent[2]),
      opacity(0.08),
    ]);
  }
  for (let y = 0; y < height(); y += 80) {
    add([
      rect(width(), 1),
      pos(0, y),
      color(palette.accent[0], palette.accent[1], palette.accent[2]),
      opacity(0.08),
    ]);
  }
  // Decorative sidewalks around edges
  add([rect(width(), 14), pos(0, 0),
       color(palette.accent[0], palette.accent[1], palette.accent[2]), opacity(0.22)]);
  add([rect(width(), 14), pos(0, height() - 74),
       color(palette.accent[0], palette.accent[1], palette.accent[2]), opacity(0.22)]);

  // ---- PILLOW BUILDINGS (stacked pillow look) ----
  const buildings = [
    [120, 110, 140, 130, [220, 200, 230]],
    [740, 110, 140, 130, [200, 220, 230]],
    [120, 460, 140, 130, [230, 215, 200]],
    [740, 460, 140, 130, [210, 230, 215]],
    [430,  70, 140,  70, [230, 200, 215]],
    [430, 560, 140,  70, [215, 220, 235]],
  ];
  for (const [x, y, w, h, [r, g, b]] of buildings) {
    // Shadow
    add([rect(w + 8, h + 8, { radius: 18 }), pos(x - 2, y + 6),
         color(0, 0, 0), opacity(0.22)]);
    // Stacked pillow rows
    const rows = Math.max(2, Math.floor(h / 24));
    const rowH = h / rows;
    for (let i = 0; i < rows; i++) {
      add([
        rect(w - i * 4, rowH - 2, { radius: 10 }),
        pos(x + (i * 4) / 2, y + i * rowH),
        color(r - i * 4, g - i * 4, b - i * 4),
        outline(2, rgb(130, 115, 140)),
      ]);
    }
    // Front stitching
    add([rect(w - 20, 2), pos(x + 10, y + 6), color(130, 115, 140), opacity(0.4)]);
  }

  // ---- Level intro splash ----
  add([
    text("LEVEL " + level, { size: 64 }),
    pos(width() / 2, height() / 2 - 30),
    anchor("center"),
    color(255, 255, 120),
    outline(3, rgb(80, 50, 0)),
    lifespan(1.6, { fade: 1.0 }),
  ]);
  add([
    text("Boss: " + tier.name + "   |   " + pillowGoal + " pillows", { size: 24 }),
    pos(width() / 2, height() / 2 + 30),
    anchor("center"),
    color(220, 220, 220),
    lifespan(1.6, { fade: 1.0 }),
  ]);

  // ---- PLAYER ----
  // Shadow below player (top-level so it never rotates with the body)
  state.playerShadow = add([
    rect(34, 10, { radius: 5 }),
    pos(width() / 2, height() / 2 + 28),
    anchor("center"),
    color(0, 0, 0),
    opacity(0.3),
  ]);

  const player = add([
    rect(36, 42, { radius: 6 }),
    pos(width() / 2, height() / 2),
    anchor("center"),
    color(...PLAYER_BODY_RGB),
    outline(2, rgb(40, 80, 160)),
    area(),
    health(CONFIG.PLAYER_HP),
    "player",
    { maxHp: CONFIG.PLAYER_HP },
  ]);
  state.player = player;
  attachCharacterArt(player);

  // ---- POWER-UP ICONS (above head) ----
  const POWERUP_GLYPHS = {
    hasWings:  "🪽", hasSword: "⚔️", hasShield: "🛡️", hasBow: "🏹",
  };
  const POWERUP_ORDER = ["hasWings", "hasSword", "hasShield", "hasBow"];

  function layoutPowerupIcons() {
    const active = POWERUP_ORDER.filter((f) => state[f] && state.icons[f]);
    const spacing = 26;
    const startX = -((active.length - 1) * spacing) / 2;
    active.forEach((flag, i) => {
      state.icons[flag].pos = vec2(startX + i * spacing, -50);
    });
  }
  function addPowerupIcon(flag) {
    if (state.icons[flag]) return;
    const icon = player.add([
      text(POWERUP_GLYPHS[flag], { size: 22 }),
      pos(0, -50),
      anchor("center"),
      rotate(0),
    ]);
    state.icons[flag] = icon;
    layoutPowerupIcons();
  }
  function removePowerupIcon(flag) {
    if (state.icons[flag]) { destroy(state.icons[flag]); state.icons[flag] = null; }
    layoutPowerupIcons();
  }

  // Restore icons for power-ups carried over from the previous level
  for (const flag of POWERUP_ORDER) {
    if (state[flag]) addPowerupIcon(flag);
  }

  // ---- MOVEMENT ----
  const moveKeys = [
    { keys: ["a", "left"],  dir: vec2(-1, 0) },
    { keys: ["d", "right"], dir: vec2(1, 0) },
    { keys: ["w", "up"],    dir: vec2(0, -1) },
    { keys: ["s", "down"],  dir: vec2(0, 1) },
  ];

  onUpdate(() => {
    if (state.paused) return;
    let moveDir = vec2(0, 0);
    for (const { keys, dir } of moveKeys) {
      for (const k of keys) if (isKeyDown(k)) moveDir = moveDir.add(dir);
    }
    const moving = moveDir.x !== 0 || moveDir.y !== 0;
    if (moving) {
      moveDir = moveDir.unit();
      state.facing = moveDir;
      const speed = state.hasWings
        ? CONFIG.PLAYER_SPEED * CONFIG.WINGS_SPEED_MULT
        : CONFIG.PLAYER_SPEED;
      player.move(moveDir.scale(speed));
      state.walkPhase += dt() * 12;
    } else {
      state.walkPhase += dt() * 2; // gentle idle breathing
    }
    player.pos.x = Math.max(20, Math.min(width() - 20, player.pos.x));
    player.pos.y = Math.max(40, Math.min(height() - 40, player.pos.y));

    // Update shadow to follow player
    if (state.playerShadow && state.playerShadow.exists()) {
      state.playerShadow.pos = vec2(player.pos.x, player.pos.y + 28);
    }

    // Walk/idle bob — animate arms + legs
    const bob = Math.sin(state.walkPhase) * (moving ? 3 : 0.8);
    const armL = player.get("armL")[0];
    const armR = player.get("armR")[0];
    const legL = player.get("legL")[0];
    const legR = player.get("legR")[0];
    if (armL && armR && legL && legR) {
      armL.pos.y = -2 + bob;
      armR.pos.y = -2 - bob;
      legL.pos.y = 22 + bob;
      legR.pos.y = 22 - bob;
    }

    if (state.punchCooldown > 0) state.punchCooldown -= dt();
    if (state.bowCooldown > 0)   state.bowCooldown   -= dt();
    if (state.invulnTimer > 0)   state.invulnTimer   -= dt();

    // Power-up timers + expiration
    let minRemaining = Infinity;
    for (const flag of ["hasWings", "hasSword", "hasShield", "hasBow"]) {
      if (state[flag]) {
        state.powerupTimers[flag] -= dt();
        if (state.powerupTimers[flag] <= 0) {
          expirePowerup(flag);
        } else if (state.powerupTimers[flag] < minRemaining) {
          minRemaining = state.powerupTimers[flag];
        }
      }
    }
    // Blink in last 3s
    if (minRemaining < CONFIG.POWERUP_BLINK_SEC) {
      player.opacity = (Math.sin(time() * 14) > 0) ? 1 : 0.35;
    } else {
      player.opacity = 1;
    }

    // Sword swing animation
    if (state.icons.hasSword) {
      if (state.swordSwingTimer > 0) {
        state.swordSwingTimer -= dt();
        const t = 1 - Math.max(0, state.swordSwingTimer) / CONFIG.PUNCH_COOLDOWN;
        state.icons.hasSword.angle = t * 540;
      } else {
        state.icons.hasSword.angle = 0;
      }
    }
  });

  function expirePowerup(flag) {
    state[flag] = false;
    state.powerupTimers[flag] = 0;
    removePowerupIcon(flag);
    const recipeName = Object.keys(RECIPES).find((n) => RECIPES[n].flag === flag);
    if (recipeName) {
      showFloating(player.pos.add(vec2(0, -50)),
        RECIPES[recipeName].glyph + " expired!", rgb(255, 180, 100));
    }
    SFX.expire();
  }

  // ---- ATTACK (SPACE) ----
  onKeyPress("space", () => {
    if (state.paused) return;

    if (state.bossDead) {
      const carry = {
        feathers: state.feathers, wood: state.wood, string: state.string,
        hasWings: state.hasWings, hasSword: state.hasSword,
        hasShield: state.hasShield, hasBow: state.hasBow,
      };
      if (state.level >= BOSS_TIERS.length) {
        go("win", carry);
      } else {
        go("game", { level: state.level + 1, inventory: carry });
      }
      return;
    }

    if (state.punchCooldown > 0) return;
    state.punchCooldown = CONFIG.PUNCH_COOLDOWN;
    if (state.hasSword) state.swordSwingTimer = CONFIG.PUNCH_COOLDOWN;

    const range  = state.hasSword ? CONFIG.SWORD_RANGE  : CONFIG.PUNCH_RANGE;
    const damage = state.hasSword ? CONFIG.SWORD_DAMAGE : CONFIG.PUNCH_DAMAGE;
    const punchPos = player.pos.add(state.facing.scale(40));

    // Slash arc visual
    if (state.hasSword) {
      SFX.sword();
      shake(CONFIG.SHAKE_SWORD);
      const angleDeg = Math.atan2(state.facing.y, state.facing.x) * 180 / Math.PI;
      add([
        rect(90, 14, { radius: 7 }),
        pos(punchPos),
        anchor("center"),
        rotate(angleDeg),
        color(240, 250, 255),
        opacity(0.9),
        lifespan(0.15, { fade: 0.12 }),
      ]);
      // Trail sparkles
      for (let i = 0; i < 6; i++) {
        const a = angleDeg + rand(-30, 30);
        const dir = vec2(Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180));
        add([
          circle(2 + rand(0, 2)),
          pos(punchPos.add(dir.scale(10))),
          color(255, 255, 220),
          opacity(0.9),
          move(dir, 220 + rand(0, 100)),
          lifespan(0.3, { fade: 0.2 }),
        ]);
      }
    } else {
      SFX.punch();
      shake(CONFIG.SHAKE_PUNCH);
      add([
        circle(28),
        pos(punchPos),
        anchor("center"),
        color(255, 255, 200),
        opacity(0.85),
        lifespan(0.14, { fade: 0.1 }),
      ]);
    }

    let anyHit = false;
    get("pillow").forEach((pillow) => {
      if (pillow.pos.dist(punchPos) < range) { damageEnemy(pillow, damage); anyHit = true; }
    });
    get("boss").forEach((boss) => {
      if (boss.pos.dist(punchPos) < range + 30) { damageEnemy(boss, damage); anyHit = true; }
    });
  });

  // ---- BOW (F) ----
  onKeyPress("f", () => {
    if (state.paused) return;
    if (state.bossDead) return;
    if (!state.hasBow) {
      showFloating(player.pos.add(vec2(0, -40)), "Need a 🏹 Bow!", rgb(255, 150, 150));
      return;
    }
    if (state.bowCooldown > 0) return;
    state.bowCooldown = CONFIG.BOW_COOLDOWN;
    SFX.bow();

    const dir = state.facing.unit();
    const angleDeg = Math.atan2(dir.y, dir.x) * 180 / Math.PI;
    const arrow = add([
      rect(26, 5, { radius: 2 }),
      pos(player.pos.add(dir.scale(28))),
      anchor("center"),
      rotate(angleDeg),
      color(180, 130, 80),
      outline(1, rgb(60, 40, 20)),
      area(),
      move(dir, CONFIG.ARROW_SPEED),
      lifespan(CONFIG.ARROW_LIFE),
      "arrow",
    ]);
    // Arrowhead
    arrow.add([rect(6, 10, { radius: 2 }), pos(12, 0), anchor("center"), color(200, 200, 210)]);
    arrow.add([rect(6, 10), pos(-12, 0), anchor("center"), color(255, 255, 255)]); // fletching
    arrow.onCollide("enemy", (e) => {
      damageEnemy(e, CONFIG.ARROW_DAMAGE);
      SFX.arrowHit();
      destroy(arrow);
    });
  });

  // ---- CRAFTING ----
  for (const [name, hotkeys] of Object.entries(CRAFT_KEYS)) {
    const handler = () => {
      if (state.paused) return;
      tryCraft(name);
    };
    onKeyPress(hotkeys.letter, handler);
    onKeyPress(hotkeys.digit, handler);
  }

  function tryCraft(name) {
    const recipe = RECIPES[name];
    if (state[recipe.flag]) {
      showFloating(player.pos.add(vec2(0, -40)),
        "Already have " + recipe.glyph, rgb(180, 180, 180));
      return;
    }
    for (const [stat, qty] of Object.entries(recipe.cost)) {
      if (state[stat] < qty) {
        showFloating(player.pos.add(vec2(0, -40)),
          "Need: " + formatCost(recipe.cost), rgb(255, 150, 150));
        return;
      }
    }
    for (const [stat, qty] of Object.entries(recipe.cost)) { state[stat] -= qty; }
    state[recipe.flag] = true;
    state.powerupTimers[recipe.flag] = CONFIG.POWERUP_DURATION_SEC;
    onCrafted(name);
  }

  function onCrafted(name) {
    const recipe = RECIPES[name];
    SFX.craft();
    shake(3);
    add([
      text(recipe.glyph + "  " + recipe.label.toUpperCase() + " CRAFTED!", { size: 34 }),
      pos(width() / 2, height() / 2 - 40),
      anchor("center"),
      color(255, 255, 120),
      outline(3, rgb(80, 50, 0)),
      lifespan(2.0, { fade: 1.2 }),
    ]);
    add([
      text(recipe.desc, { size: 22 }),
      pos(width() / 2, height() / 2 + 5),
      anchor("center"),
      color(220, 220, 220),
      lifespan(2.0, { fade: 1.2 }),
    ]);
    // Burst of stars
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      add([
        circle(4 + rand(0, 3)),
        pos(player.pos),
        color(255, 240, 150),
        opacity(1),
        move(vec2(Math.cos(angle), Math.sin(angle)), 220 + rand(0, 80)),
        lifespan(0.8, { fade: 0.5 }),
      ]);
    }
    addPowerupIcon(recipe.flag);
  }

  // ---- ENEMY SPAWNING ----
  loop(CONFIG.PILLOW_SPAWN_SEC, () => {
    if (state.paused) return;
    if (state.bossSpawned) return;
    if (state.pillowsKilled >= state.pillowGoal) return;
    spawnPillow();
  });
  spawnPillow();
  spawnPillow();

  function spawnPillow() {
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if      (edge === 0) { x = Math.random() * width(); y = -20; }
    else if (edge === 1) { x = width() + 20;            y = Math.random() * height(); }
    else if (edge === 2) { x = Math.random() * width(); y = height() + 20; }
    else                 { x = -20;                     y = Math.random() * height(); }

    const variant = PILLOW_VARIANTS[Math.floor(Math.random() * PILLOW_VARIANTS.length)];

    // Shadow first (so pillow body renders on top)
    const shadow = add([
      rect(34, 10, { radius: 5 }),
      pos(x, y + 14),
      anchor("center"),
      color(0, 0, 0),
      opacity(0.25),
      "pillowShadow",
    ]);

    const pillow = add([
      rect(38, 28, { radius: 12 }),
      pos(x, y),
      anchor("center"),
      color(...variant.color),
      outline(2, rgb(180, 170, 175)),
      area(),
      health(CONFIG.PILLOW_HP),
      "pillow",
      "enemy",
      { speed: CONFIG.PILLOW_SPEED, shadow, wobble: rand(0, Math.PI * 2) },
    ]);
    attachPillowArt(pillow, variant);
  }

  onUpdate("enemy", (e) => {
    if (state.paused) return;
    if (!player.exists()) return;
    const dir = player.pos.sub(e.pos).unit();
    e.move(dir.scale(e.speed));
    // Pillows wobble as they walk
    if (e.is("pillow")) {
      e.wobble += dt() * 10;
      e.angle = Math.sin(e.wobble) * 6;
      if (e.shadow && e.shadow.exists()) {
        e.shadow.pos = vec2(e.pos.x, e.pos.y + 14);
      }
    }
  });

  // ---- COLLISIONS ----
  player.onCollide("pillow", (e) => {
    if (state.invulnTimer > 0) return;
    if (state.hasWings) {
      showFloating(player.pos.add(vec2(0, -40)), "🪽 dodge!", rgb(180, 230, 255));
      state.invulnTimer = CONFIG.WINGS_HIT_INVULN_SEC;
      return;
    }
    if (state.hasShield && Math.random() < CONFIG.SHIELD_BLOCK_CHANCE) {
      showFloating(player.pos.add(vec2(0, -40)), "🛡️ BLOCKED!", rgb(120, 200, 255));
      SFX.blocked();
      state.invulnTimer = CONFIG.PLAYER_INVULN_SEC * 0.5;
      return;
    }
    player.hurt(CONFIG.PILLOW_DAMAGE);
    state.invulnTimer = CONFIG.PLAYER_INVULN_SEC;
    flashHit();
    if (player.hp() <= 0) goGameover();
  });

  player.onCollideUpdate("boss", () => {
    if (state.paused) return;
    if (state.bossDead) return;
    state.bossContactTimer += dt();
    if (state.bossContactTimer >= CONFIG.BOSS_DAMAGE_TICK) {
      state.bossContactTimer = 0;
      if (state.hasShield && Math.random() < CONFIG.SHIELD_BLOCK_CHANCE) {
        showFloating(player.pos.add(vec2(0, -40)), "🛡️ BLOCKED!", rgb(120, 200, 255));
        SFX.blocked();
        return;
      }
      player.hurt(1);
      flashHit();
      if (player.hp() <= 0) goGameover();
    }
  });
  player.onCollideEnd("boss", () => { state.bossContactTimer = 0; });

  function flashHit() {
    SFX.hurt();
    shake(CONFIG.SHAKE_HURT);
    player.color = rgb(255, 100, 100);
    wait(0.18, () => { if (player.exists()) player.color = rgb(...PLAYER_BODY_RGB); });
    // Blood puff
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2;
      add([
        circle(3),
        pos(player.pos),
        color(220, 80, 80),
        opacity(0.9),
        move(vec2(Math.cos(a), Math.sin(a)), 120),
        lifespan(0.35, { fade: 0.2 }),
      ]);
    }
  }
  function goGameover() {
    SFX.lose();
    go("gameover", {
      level: state.level,
      feathers: state.feathers, wood: state.wood, string: state.string,
    });
  }

  // ---- ITEM MAGNETISM + PICKUP ----
  onUpdate("item", (item) => {
    if (state.paused) return;
    const d = item.pos.dist(player.pos);
    if (d < CONFIG.PICKUP_MAGNET_RADIUS) {
      const dir = player.pos.sub(item.pos).unit();
      item.move(dir.scale(CONFIG.PICKUP_MAGNET_SPEED * (1 - d / CONFIG.PICKUP_MAGNET_RADIUS + 0.2)));
    }
    // Hovering bob
    item.bobT = (item.bobT || 0) + dt() * 4;
    item.scale = vec2(1 + Math.sin(item.bobT) * 0.08);
  });

  player.onCollide("item", (item) => {
    const def = ITEMS[item.itemKey];
    if (def.heal) {
      if (player.hp() < player.maxHp) { player.heal(1); SFX.heal(); }
      else SFX.pickup();
    } else if (def.stat) {
      state[def.stat] += 1;
      SFX.pickup();
    }
    // Pickup burst
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      add([
        circle(2.5),
        pos(item.pos),
        color(...def.color),
        opacity(1),
        move(vec2(Math.cos(a), Math.sin(a)), 140),
        lifespan(0.3, { fade: 0.2 }),
      ]);
    }
    destroy(item);
  });

  // ---- DAMAGE & DEATH ----
  function damageEnemy(e, amount) {
    if (e.invuln) return;
    e.hurt(amount);
    floatDamage(e.pos, amount);
    if (e.is("boss")) {
      e.invuln = true;
      SFX.bossHit();
      shake(CONFIG.SHAKE_BOSS_HIT);
      const orig = e.color;
      e.color = rgb(255, 130, 130);
      wait(0.18, () => {
        if (e.exists()) {
          e.color = rgb(...e.baseColor);
          e.invuln = false;
        }
      });
      if (e.hp() <= 0) onBossDeath(e);
    } else if (e.hp() <= 0) {
      onPillowDeath(e);
    }
  }

  function floatDamage(p, amount) {
    add([
      text("-" + amount, { size: 20 }),
      pos(p.add(vec2(rand(-10, 10), -20))),
      anchor("center"),
      color(255, 230, 100),
      outline(2, rgb(80, 40, 0)),
      move(vec2(0, -1), 90),
      lifespan(0.6, { fade: 0.4 }),
    ]);
  }

  function onPillowDeath(pillow) {
    SFX.poof();
    poof(pillow.pos);
    dropPillowLoot(pillow.pos);
    if (pillow.shadow && pillow.shadow.exists()) destroy(pillow.shadow);
    destroy(pillow);
    state.pillowsKilled++;
    if (state.pillowsKilled >= state.pillowGoal && !state.bossSpawned) {
      get("pillow").forEach((p) => { if (p.shadow && p.shadow.exists()) destroy(p.shadow); destroy(p); });
      spawnBoss();
    }
  }

  function onBossDeath(boss) {
    SFX.bossDeath();
    shake(CONFIG.SHAKE_BOSS_DEATH);
    poof(boss.pos, 60);
    SFX.levelClear();
    const bossPos = boss.pos.clone();
    destroy(boss);

    let lootText = "LOOT  ";
    for (const [stat, qty] of Object.entries(tier.drops)) {
      state[stat] += qty;
      const itemKey = stat === "feathers" ? "feather" : stat;
      lootText += "+" + qty + " " + ITEMS[itemKey].glyph + "  ";
    }
    add([
      text(lootText.trim(), { size: 32 }),
      pos(bossPos),
      anchor("center"),
      color(255, 230, 100),
      outline(3, rgb(80, 50, 0)),
      move(vec2(0, -1), 50),
      lifespan(3.5, { fade: 2.0 }),
    ]);
    state.bossDead = true;
  }

  function poof(p, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 100 + Math.random() * 100;
      // Feather-like shape
      add([
        rect(6, 12, { radius: 3 }),
        pos(p),
        anchor("center"),
        color(255, 250, 240),
        opacity(0.95),
        rotate(Math.random() * 360),
        move(vec2(Math.cos(angle), Math.sin(angle)), speed),
        lifespan(0.8, { fade: 0.5 }),
      ]);
    }
    // Central flash
    add([
      circle(20),
      pos(p),
      anchor("center"),
      color(255, 255, 220),
      opacity(0.7),
      lifespan(0.2, { fade: 0.15 }),
    ]);
  }

  function dropPillowLoot(p) {
    spawnPickup(p, "feather");
    if (Math.random() < CONFIG.BONUS_FEATHER_CHANCE) spawnPickup(p.add(vec2(28, 14)), "feather");
    if (Math.random() < CONFIG.HEART_DROP_CHANCE)    spawnPickup(p.add(vec2(22,  0)), "heart");
    if (Math.random() < CONFIG.STRING_DROP_CHANCE)   spawnPickup(p.add(vec2(-22, 0)), "string");
  }

  function spawnPickup(p, key) {
    const def = ITEMS[key];
    const pickup = add([
      circle(11),
      pos(p),
      anchor("center"),
      color(...def.color),
      outline(2, rgb(40, 40, 50)),
      area(),
      scale(1),
      "item",
      { itemKey: key, bobT: 0 },
    ]);
    pickup.add([text(def.glyph, { size: 14 }), anchor("center")]);
    // Glow ring
    pickup.add([
      circle(14),
      anchor("center"),
      color(...def.color),
      opacity(0.2),
    ]);
  }

  function showFloating(p, msg, col) {
    add([
      text(msg, { size: 18 }),
      pos(p),
      anchor("center"),
      color(col),
      outline(2, rgb(0, 0, 0)),
      move(vec2(0, -1), 40),
      lifespan(1.0, { fade: 0.6 }),
    ]);
  }

  function spawnBoss() {
    state.bossSpawned = true;
    SFX.bossIntro();
    shake(10);

    // Dramatic screen flash
    const flash = add([
      rect(width(), height()),
      pos(0, 0),
      color(255, 60, 60),
      opacity(0.4),
      lifespan(0.3, { fade: 0.25 }),
    ]);

    add([
      text("THE " + tier.name.toUpperCase() + " APPROACHES", { size: 40 }),
      pos(width() / 2, height() / 2),
      anchor("center"),
      color(255, 90, 90),
      outline(3, rgb(60, 0, 0)),
      lifespan(2.0, { fade: 1.0 }),
    ]);

    wait(1.6, () => {
      const baseColor = [
        Math.max(80, 180 - state.level * 12),
        Math.max(60, 130 - state.level * 9),
        Math.max(40, 90 - state.level * 7),
      ];
      // Boss shadow
      const bossShadow = add([
        rect(tier.size[0] * 0.95, tier.size[1] * 0.3, { radius: 20 }),
        pos(width() / 2, -tier.size[1] / 2 + tier.size[1] * 0.42),
        anchor("center"),
        color(0, 0, 0),
        opacity(0.35),
      ]);
      const boss = add([
        rect(tier.size[0], tier.size[1], { radius: 14 }),
        pos(width() / 2, -tier.size[1] / 2),
        anchor("center"),
        color(...baseColor),
        outline(4, rgb(60, 30, 20)),
        area(),
        health(tier.hp),
        "boss",
        "enemy",
        { speed: tier.speed, invuln: false, maxHp: tier.hp, baseColor, bossShadow },
      ]);
      attachBedArt(boss, tier, state.level * 3);
      // Shake on boss landing
      wait(1.0, () => shake(8));
    });
  }

  // Boss shadow follows the boss
  onUpdate("boss", (b) => {
    if (b.bossShadow && b.bossShadow.exists()) {
      b.bossShadow.pos = vec2(b.pos.x, b.pos.y + tier.size[1] * 0.42);
    }
  });

  // ---- PAUSE / EXIT MENU ----
  function openPauseMenu() {
    state.paused = true;
    add([rect(width(), height()), pos(0, 0), color(0, 0, 0), opacity(0.55), "pauseLabel"]);
    add([text("PAUSED", { size: 56 }), pos(width()/2, height()/2 - 80),
         anchor("center"), color(255, 255, 100), "pauseLabel"]);
    add([text("[P] or [ESC]   Resume", { size: 24 }), pos(width()/2, height()/2),
         anchor("center"), color(220, 220, 220), "pauseLabel"]);
    add([text("[Q]            Quit to Title", { size: 24 }), pos(width()/2, height()/2 + 36),
         anchor("center"), color(220, 220, 220), "pauseLabel"]);
  }
  function closePauseMenu() {
    state.paused = false;
    get("pauseLabel").forEach(destroy);
  }
  function togglePause() { if (state.paused) closePauseMenu(); else openPauseMenu(); }
  onKeyPress("p", togglePause);
  onKeyPress("escape", togglePause);
  onKeyPress("q", () => { if (state.paused) go("title"); });

  // ---- HUD ----
  onDraw(() => {
    // Low-HP red vignette
    if (player.hp() <= 1 && !state.bossDead) {
      const pulse = 0.25 + 0.15 * Math.sin(time() * 6);
      // 4 edge bars
      drawRect({ width: width(), height: 50, pos: vec2(0, 0),
                 color: rgb(255, 50, 50), opacity: pulse });
      drawRect({ width: width(), height: 50, pos: vec2(0, height() - 50),
                 color: rgb(255, 50, 50), opacity: pulse });
      drawRect({ width: 50, height: height(), pos: vec2(0, 0),
                 color: rgb(255, 50, 50), opacity: pulse });
      drawRect({ width: 50, height: height(), pos: vec2(width() - 50, 0),
                 color: rgb(255, 50, 50), opacity: pulse });
    }

    // HP hearts
    for (let i = 0; i < player.maxHp; i++) {
      drawText({
        text: i < player.hp() ? "❤️" : "🖤",
        size: 28,
        pos: vec2(20 + i * 36, 20),
      });
    }

    // Resources
    drawText({
      text: "🪶 " + state.feathers + "   🪵 " + state.wood + "   🧵 " + state.string,
      size: 22,
      pos: vec2(width() - 20, 20),
      anchor: "topright",
      color: rgb(255, 255, 255),
    });

    // Equipped row with countdowns
    const eqParts = [];
    const fmt = (g, t) => g + " " + Math.max(0, Math.ceil(t)) + "s";
    if (state.hasWings)  eqParts.push(fmt("🪽", state.powerupTimers.hasWings));
    if (state.hasSword)  eqParts.push(fmt("⚔️", state.powerupTimers.hasSword));
    if (state.hasShield) eqParts.push(fmt("🛡️", state.powerupTimers.hasShield));
    if (state.hasBow)    eqParts.push(fmt("🏹", state.powerupTimers.hasBow));
    if (eqParts.length) {
      drawText({
        text: eqParts.join("  "),
        size: 20,
        pos: vec2(width() - 20, 56),
        anchor: "topright",
        color: rgb(255, 230, 130),
      });
    }

    // Center status
    if (state.bossDead) {
      const isFinal = state.level >= BOSS_TIERS.length;
      drawText({
        text: isFinal
          ? "FINAL VICTORY! Press SPACE"
          : "LEVEL " + state.level + " CLEARED — SPACE for Level " + (state.level + 1),
        size: 22, pos: vec2(width()/2, 20), anchor: "top", color: rgb(120, 255, 130),
      });
      drawText({
        text: "(Craft now while you can — Q E R T)",
        size: 16, pos: vec2(width()/2, 50), anchor: "top", color: rgb(180, 220, 180),
      });
    } else if (state.bossSpawned) {
      const boss = get("boss")[0];
      if (boss) {
        // Boss name
        drawText({
          text: tier.name.toUpperCase(),
          size: 22, pos: vec2(width()/2, 10), anchor: "top", color: rgb(255, 100, 100),
        });
        // Boss health bar
        const barW = 380;
        const barH = 16;
        const barX = (width() - barW) / 2;
        const barY = 42;
        drawRect({ width: barW, height: barH, pos: vec2(barX, barY),
                   color: rgb(40, 20, 20), outline: { color: rgb(120, 60, 60), width: 2 } });
        const pct = Math.max(0, boss.hp() / boss.maxHp);
        drawRect({ width: barW * pct, height: barH, pos: vec2(barX, barY),
                   color: rgb(220, 60, 60) });
        drawText({
          text: boss.hp() + " / " + boss.maxHp,
          size: 14, pos: vec2(width()/2, barY + barH/2 - 7), anchor: "top",
          color: rgb(255, 230, 230),
        });
      }
    } else {
      drawText({
        text: "LVL " + state.level + " — Pillows: " + state.pillowsKilled + " / " + state.pillowGoal,
        size: 22, pos: vec2(width()/2, 25), anchor: "top", color: rgb(255, 255, 255),
      });
      // Pillow progress bar
      const barW = 300;
      const barH = 6;
      const barX = (width() - barW) / 2;
      const barY = 54;
      drawRect({ width: barW, height: barH, pos: vec2(barX, barY),
                 color: rgb(40, 40, 50) });
      const pct = Math.min(1, state.pillowsKilled / state.pillowGoal);
      drawRect({ width: barW * pct, height: barH, pos: vec2(barX, barY),
                 color: rgb(255, 220, 120) });
    }

    // Crafting hint bar
    drawRect({
      width: width(),
      height: 60,
      pos: vec2(0, height() - 60),
      color: rgb(20, 22, 30),
      opacity: 0.88,
    });
    let x = 10;
    const slotW = 195;
    for (const [name, hotkeys] of Object.entries(CRAFT_KEYS)) {
      const recipe = RECIPES[name];
      const has = state[recipe.flag];
      const can = !has &&
        Object.entries(recipe.cost).every(([s, q]) => state[s] >= q);
      const labelTxt = "[" + hotkeys.letter.toUpperCase() + "] " + recipe.glyph + " " + formatCost(recipe.cost);
      drawText({
        text: has ? "✓ " + recipe.glyph + " " + recipe.label : labelTxt,
        size: 15,
        pos: vec2(x, height() - 38),
        color: has ? rgb(150, 220, 150) : (can ? rgb(255, 255, 120) : rgb(140, 140, 160)),
      });
      x += slotW;
    }
    drawText({
      text: state.hasBow ? "[F] 🏹" : "[F] bow",
      size: 15,
      pos: vec2(width() - 10, height() - 38),
      anchor: "topright",
      color: state.hasBow ? rgb(255, 220, 120) : rgb(120, 120, 140),
    });
  });
});

// =============================================================================
// GAMEOVER
// =============================================================================
scene("gameover", ({ level = 1, feathers = 0, wood = 0, string = 0 } = {}) => {
  setBackground(30, 20, 25);
  // Dark falling pillows (sad)
  loop(0.5, () => {
    add([
      rect(28, 20, { radius: 6 }),
      pos(rand(0, width()), -40),
      anchor("center"),
      color(80, 70, 85),
      move(vec2(0, 1), 40 + rand(0, 20)),
      rotate(rand(0, 360)),
      opacity(0.4),
      lifespan(12, { fade: 2 }),
    ]);
  });

  add([
    text("YOU GOT SMOTHERED", { size: 56 }),
    pos(width() / 2, height() / 2 - 100),
    anchor("center"),
    color(255, 90, 90),
    outline(3, rgb(60, 0, 0)),
  ]);
  add([
    text("Made it to Level " + level, { size: 26 }),
    pos(width() / 2, height() / 2 - 30),
    anchor("center"),
    color(220, 220, 220),
  ]);
  add([
    text("🪶 " + feathers + "   🪵 " + wood + "   🧵 " + string, { size: 26 }),
    pos(width() / 2, height() / 2 + 20),
    anchor("center"),
    color(255, 255, 255),
  ]);
  const retryLabel = add([
    text("Press SPACE to retry from Level 1", { size: 22 }),
    pos(width() / 2, height() / 2 + 110),
    anchor("center"),
    color(255, 255, 100),
  ]);
  retryLabel.onUpdate(() => { retryLabel.opacity = 0.5 + 0.5 * Math.sin(time() * 4); });

  onKeyPress("space", () => go("game", { level: 1, inventory: emptyInventory() }));
});

// =============================================================================
// FINAL WIN
// =============================================================================
scene("win", ({ feathers = 0, wood = 0, string = 0,
  hasWings = false, hasSword = false, hasShield = false, hasBow = false } = {}) => {
  setBackground(25, 30, 55);
  SFX.win();

  // Celebratory pillow shower (dense!)
  loop(0.1, () => {
    add([
      rect(32, 24, { radius: 8 }),
      pos(rand(0, width()), -50),
      anchor("center"),
      color(255, 240, 240 + rand(-30, 15)),
      outline(2, rgb(180, 180, 190)),
      move(vec2(rand(-20, 20), 1), 80 + rand(0, 100)),
      rotate(rand(0, 360)),
      opacity(0.8),
      lifespan(8, { fade: 4 }),
    ]);
  });

  // Fireworks sparks
  loop(0.3, () => {
    const cx = rand(100, width() - 100);
    const cy = rand(100, 400);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      add([
        circle(3),
        pos(cx, cy),
        color(255, rand(150, 255), rand(100, 255)),
        move(vec2(Math.cos(a), Math.sin(a)), 180),
        lifespan(0.8, { fade: 0.6 }),
      ]);
    }
  });

  add([
    text("PILLOW APOCALYPSE", { size: 44 }),
    pos(width() / 2, height() / 2 - 200),
    anchor("center"),
    color(255, 200, 100),
    outline(3, rgb(80, 40, 0)),
  ]);
  add([
    text("DEFEATED!", { size: 80 }),
    pos(width() / 2, height() / 2 - 110),
    anchor("center"),
    color(120, 255, 140),
    outline(3, rgb(0, 60, 20)),
  ]);
  add([
    text("You toppled all 7 beds.\nThe city sleeps in peace.", { size: 22, align: "center" }),
    pos(width() / 2, height() / 2 - 10),
    anchor("center"),
    color(220, 220, 220),
  ]);
  add([
    text("🪶 " + feathers + "   🪵 " + wood + "   🧵 " + string, { size: 26 }),
    pos(width() / 2, height() / 2 + 70),
    anchor("center"),
    color(220, 220, 220),
  ]);
  let eq = "";
  if (hasWings)  eq += "🪽 ";
  if (hasSword)  eq += "⚔️ ";
  if (hasShield) eq += "🛡️ ";
  if (hasBow)    eq += "🏹 ";
  if (eq) {
    add([
      text("Crafted: " + eq.trim(), { size: 24 }),
      pos(width() / 2, height() / 2 + 110),
      anchor("center"),
      color(255, 230, 120),
    ]);
  }
  const ngLabel = add([
    text("Press SPACE for New Game+\n(everything resets — try to do it faster)", {
      size: 22, align: "center",
    }),
    pos(width() / 2, height() / 2 + 190),
    anchor("center"),
    color(255, 255, 100),
  ]);
  ngLabel.onUpdate(() => { ngLabel.opacity = 0.6 + 0.4 * Math.sin(time() * 4); });

  onKeyPress("space", () => go("game", { level: 1, inventory: emptyInventory() }));
});

go("title");
