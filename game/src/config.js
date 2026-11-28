// Gobble Dash — Thanksgiving Escape
// config.js — every tunable number of the game in one place: canvas size,
// physics, stages, scoring and the autumn palette. No other file hard-codes
// a gameplay number; change it here and the whole game follows.

export const CANVAS_W = 960;
export const CANVAS_H = 540;
export const GROUND_Y = 452; // y of the ground line the turkey runs on

export const GRAVITY = 2600; // px / s^2, pulls the turkey back down
export const JUMP_VELOCITY = -980; // px / s, first jump
export const DOUBLE_JUMP_VELOCITY = -860; // px / s, second jump in the air
export const SLIDE_TIME = 0.55; // seconds a slide lasts
export const DASH_TIME = 0.35; // seconds a dash lasts
export const DASH_COOLDOWN = 3.0; // seconds between dashes
export const DASH_SPEED_BONUS = 340; // extra px / s while dashing

export const BASE_SPEED = 300; // world scroll speed at the start, px / s
export const MAX_SPEED = 520; // world scroll speed at the hardest stage
export const SPEED_RAMP_METERS = 1000; // distance over which speed ramps up

export const ESCAPE_DISTANCE = 1000; // meters to the forest: reach it and win
export const METERS_PER_PX = 0.055; // how far one scrolled pixel counts

export const START_LIVES = 3;
export const CORN_SCORE = 10;
export const FEATHER_SCORE = 50;
export const PIE_SCORE = 25;
export const HIDE_FARMER_PUSHBACK = 26; // meters the farmer loses when fooled
export const CORN_FARMER_PUSHBACK = 4; // meters the farmer loses per corn

// The farmer starts this far behind the turkey (in meters of chase gap).
// A stumble shrinks the gap; corn and hiding grow it. Gap 0 means caught.
export const FARMER_START_GAP = 55;
export const FARMER_STUMBLE_CATCHUP = 14; // meters he gains on a stumble
export const FARMER_IDLE_DRIFT = 1.6; // meters per second he gains, always
export const FARMER_DANGER_GAP = 18; // below this the alarm sounds

// Three stages, farmyard to kitchen. Each stage sets the obstacle mix, the
// spawn gap and the farmer's temper. The kitchen is the hardest stretch.
export const STAGES = [
  {
    key: 'farmyard',
    name: 'The Farmyard',
    from: 0,
    to: 300,
    spawnEvery: [1.15, 1.75], // seconds between obstacle spawns, min-max
    kinds: ['fence', 'pumpkin', 'haybale'],
    farmerDrift: 1.2,
    sky: ['#ffd9a0', '#ffb347', '#ff8c42'],
  },
  {
    key: 'barn',
    name: 'The Barn',
    from: 300,
    to: 650,
    spawnEvery: [0.95, 1.5],
    kinds: ['fence', 'pumpkin', 'haybale', 'knife', 'branch'],
    farmerDrift: 1.7,
    sky: ['#ffc98a', '#f4843a', '#d95f2b'],
  },
  {
    key: 'kitchen',
    name: 'The Kitchen',
    from: 650,
    to: 1000,
    spawnEvery: [0.8, 1.3],
    kinds: ['fence', 'pumpkin', 'knife', 'branch', 'oven'],
    farmerDrift: 2.2,
    sky: ['#ffb37a', '#e56b2f', '#b23a1d'],
  },
];

// Autumn palette, shared by every drawing file.
export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#a06a35',
  turkeyFeather: '#c97b2d',
  turkeyTail: '#b4551f',
  beak: '#e8a020',
  wattle: '#d43d2a',
  farmerHat: '#7a5c2e',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5fa3',
  farmerSkin: '#e8b98a',
  ground: '#7a4a21',
  groundTop: '#9c6b30',
  grass: '#7da23c',
  hay: '#e0b64f',
  pumpkin: '#e8762a',
  knifeBlade: '#cfd6dd',
  knifeHandle: '#5b3a1e',
  ovenBody: '#4a4a52',
  ovenGlow: '#ff7b24',
  corn: '#ffd94d',
  featherGold: '#f5c542',
  pie: '#d94f70',
  hudBg: 'rgba(40, 20, 8, 0.55)',
  hudText: '#fff3d6',
};
