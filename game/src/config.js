// Pasar Malam Rush — configuration: stalls, dishes, customers, power-ups.
// Every number here is a design choice for this game only, written fresh.

// The ten dishes sold across the night market. Each wave serves three of them.
export const DISHES = {
  sate:      { id: 'sate',     name: 'Sate',        color: '#e07840', icon: 'skewer', price: 100 },
  esteh:     { id: 'esteh',    name: 'Es Teh',      color: '#f2c14e', icon: 'glass',  price: 80 },
  bakso:     { id: 'bakso',    name: 'Bakso',       color: '#d8c49a', icon: 'bowl',   price: 120 },
  gorengan:  { id: 'gorengan', name: 'Gorengan',    color: '#c98a2e', icon: 'fry',    price: 90 },
  kerupuk:   { id: 'kerupuk',  name: 'Kerupuk',     color: '#f6e3c5', icon: 'cracker', price: 60 },
  martabak:  { id: 'martabak', name: 'Martabak',    color: '#a86f3c', icon: 'pan',    price: 150 },
  jagung:    { id: 'jagung',   name: 'Jagung Bakar', color: '#f2d54e', icon: 'corn',  price: 110 },
  escampur:  { id: 'escampur', name: 'Es Campur',   color: '#e88ca0', icon: 'cup',    price: 130 },
  nasgor:    { id: 'nasgor',   name: 'Nasi Goreng', color: '#e8a34c', icon: 'plate',  price: 140 },
  durian:    { id: 'durian',   name: 'Durian',      color: '#c9d64f', icon: 'spiky',  price: 200 },
};

// The ten named waves: one market stall per wave. Quota grows with the wave.
export const WAVES = [
  { name: 'Sate Madura',    dishes: ['sate', 'kerupuk', 'esteh'],    color: '#e07840', quota: 6,  crowd: 0.55 },
  { name: 'Es Teh Manis',   dishes: ['esteh', 'gorengan', 'kerupuk'], color: '#f2c14e', quota: 7,  crowd: 0.65 },
  { name: 'Kerupuk Rambak', dishes: ['kerupuk', 'sate', 'bakso'],     color: '#f6e3c5', quota: 8,  crowd: 0.75 },
  { name: 'Gorengan Abang', dishes: ['gorengan', 'esteh', 'nasgor'],  color: '#c98a2e', quota: 9,  crowd: 0.85 },
  { name: 'Bakso Solo',     dishes: ['bakso', 'kerupuk', 'esteh'],    color: '#d8c49a', quota: 10, crowd: 1.00, boss: true },
  { name: 'Martabak Manis', dishes: ['martabak', 'escampur', 'sate'], color: '#a86f3c', quota: 11, crowd: 1.10 },
  { name: 'Jagung Bakar',   dishes: ['jagung', 'gorengan', 'esteh'],  color: '#f2d54e', quota: 12, crowd: 1.20 },
  { name: 'Es Campur 88',   dishes: ['escampur', 'kerupuk', 'bakso'], color: '#e88ca0', quota: 13, crowd: 1.30 },
  { name: 'Nasi Goreng',    dishes: ['nasgor', 'sate', 'esteh'],      color: '#e8a34c', quota: 14, crowd: 1.40 },
  { name: 'Durian Montong', dishes: ['durian', 'escampur', 'nasgor'], color: '#c9d64f', quota: 15, crowd: 1.55, boss: true },
];

// Six customer types. Patience is seconds before they storm off (and cost a life).
export const CUSTOMERS = {
  bocah: { name: 'Bocah',  patience: 6,  speed: 95,  color: '#7ec8e3', points: 100, size: 26 },
  abang: { name: 'Abang',  patience: 7,  speed: 85,  color: '#e36b6b', points: 120, size: 34 },
  ibu:   { name: 'Ibu',    patience: 9,  speed: 70,  color: '#e8a34c', points: 150, size: 34 },
  bapak: { name: 'Bapak',  patience: 12, speed: 55,  color: '#8fae6b', points: 150, size: 38 },
  turis: { name: 'Turis',  patience: 10, speed: 65,  color: '#c9a0e8', points: 250, size: 36 },
  nenek: { name: 'Nenek',  patience: 15, speed: 40,  color: '#d8d8d8', points: 200, size: 32 },
};
export const CUSTOMER_TYPES = ['bocah', 'abang', 'ibu', 'bapak', 'turis', 'nenek'];

// Five named power-ups that fall from the string lights; catch one with the cart.
export const POWERUPS = {
  payung:  { id: 'payung',  name: 'Payung Hujan',  desc: 'Crowd slows 50% for 10s', color: '#5aa9e6', icon: 'umbrella' },
  kipas:   { id: 'kipas',   name: 'Kipas Angin',   desc: 'Clears the whole lane',    color: '#7ee0c2', icon: 'fan' },
  lampu:   { id: 'lampu',   name: 'Lampu Pelangi', desc: 'Double points for 10s',   color: '#f2a6ff', icon: 'lamp' },
  es:      { id: 'es',      name: 'Es Batu',       desc: 'Patience frozen for 8s',  color: '#a0d8ff', icon: 'ice' },
  kerupuk: { id: 'kerupuk', name: 'Kerupuk Emas',  desc: '+1 life (max 5)',         color: '#ffd94d', icon: 'star' },
};
export const POWERUP_TYPES = ['payung', 'kipas', 'lampu', 'es', 'kerupuk'];
// Pasar Malam Rush — configuration, part 2: arena, boss, scoring, palette.

// The arena: one canvas, 1280 x 720, the cart's lane along the bottom.
export const ARENA = {
  width: 1280,
  height: 720,
  counterY: 528,      // the serving counter line where customers wait
  cartY: 612,         // the cart's home line
  cartMinX: 90,
  cartMaxX: 1190,
  cartSpeed: 560,     // pixels per second
  spawnTopY: 96,      // where customers walk in
  walkerMinY: 200,
  walkerMaxY: 470,
};

// The boss who blocks the lane on waves 5 and 10.
export const BOSS = {
  name: 'Preman Pasar',
  hits: 3,            // serves needed to chase him off
  speed: 46,
  width: 92,
  height: 108,
  color: '#3a3f4a',
};

// Scoring: serve fast, serve in a row, take risks.
export const SCORING = {
  baseServe: 100,          // points per serve, times the dish price factor
  comboStep: 3,            // combo multiplier grows every 3 serves in a row
  comboMax: 5,             // x5 is the ceiling
  fastBonus: 50,           // serving while patience is still over half
  waveClear: 500,          // bonus for clearing a wave, times the wave number
  bossServe: 300,          // points per boss serve
  bossClear: 1500,         // chasing the boss off
  startLives: 3,
  maxLives: 5,
};

// The warm night-market palette: string lights, steam, batik awnings, dusk sky.
// Deliberately NOT neon space: amber, chili red, teal awnings, deep indigo night.
export const PALETTE = {
  skyTop: '#1c1440',
  skyBottom: '#3d1e4d',
  ground: '#2a1a2e',
  lane: '#43304a',
  counter: '#6b4a2f',
  counterTop: '#8a6238',
  cartWood: '#a86f3c',
  cartCloth: '#c0392b',
  awningRed: '#c0392b',
  awningCream: '#f6e3c5',
  awningTeal: '#1f7a6d',
  bulbColors: ['#ffd94d', '#ff8a5c', '#7ee0c2', '#ff6b9d', '#a0d8ff'],
  text: '#fff3d6',
  textDim: '#d8c49a',
  hudBg: 'rgba(20, 10, 30, 0.72)',
  danger: '#ff5c5c',
  good: '#7ee0a3',
};
