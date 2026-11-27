// Every tuning number, palette color and stage config for Turkey Escape: Thanksgiving Run.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

export const STEP = 1 / 60;

export const PLAYER = {
  width: 76,
  height: 60,
  speed: 480,
  jumpVelocity: -780,
  gravity: 1900,
  invulnerable: 1.5,
};

export const FARMER = {
  width: 70,
  height: 90,
  baseDistance: 40, // Distance behind in meters (0 = caught)
  maxDistance: 60,
  catchRate: 2.5, // Loss per second when slowed/hit
  recoverRate: 2.0, // Recovery per second when running cleanly
};

export const LIVES = 3;
export const WIN_DISTANCE = 1000; // Meters to win (Freedom Forest)

export const KNIFE = {
  minWidth: 40,
  maxWidth: 90,
  height: 44,
  speed: 280,
  speedPerLevel: 25,
  interval: 0.7,
  minInterval: 0.2,
  dodgePoints: 5,
};

export const OVEN = {
  width: 90,
  height: 80,
  speed: 320,
  interval: 2.8,
  minInterval: 1.2,
  points: 15,
};

export const CORN = {
  size: 32,
  speed: 260,
  interval: 1.2,
  points: 20,
  distanceBoost: 3,
};

export const PIE = {
  size: 36,
  speed: 240,
  interval: 6.0,
  points: 50,
  boostDuration: 3.5,
};

export const LEVEL = { seconds: 10, max: 10 };
export const POOL_SIZE = 80;

export const STAGES = [
  { name: 'The Farmyard', endDist: 350, bgTop: '#2b1b17', bgBottom: '#5c3a21', ground: '#4a2f1b', accent: '#d97724' },
  { name: 'The Feast Kitchen', endDist: 700, bgTop: '#1a1829', bgBottom: '#3d2645', ground: '#2e1e36', accent: '#b83b5e' },
  { name: 'Freedom Forest', endDist: 1000, bgTop: '#0f2027', bgBottom: '#203a43', ground: '#1c313a', accent: '#27ae60' },
];

export const PALETTE = {
  backdrop: '#0f111a',
  sky: '#1b1d2a',
  ground: '#342217',
  groundAccent: '#523727',
  playerBody: '#8b4513',
  playerFeather1: '#d2691e',
  playerFeather2: '#e67e22',
  playerFeather3: '#f39c12',
  playerHead: '#e74c3c',
  playerWattle: '#c0392b',
  playerBeak: '#f1c40f',
  farmerHat: '#e67e22',
  farmerOveralls: '#2980b9',
  farmerSkin: '#ffcc99',
  knife: '#bdc3c7',
  knifeHandle: '#7f8c8d',
  ovenBody: '#2c3e50',
  ovenGrate: '#e74c3c',
  ovenFlame: '#f39c12',
  corn: '#f1c40f',
  cornLeaf: '#27ae60',
  pieCrust: '#d35400',
  pieFilling: '#e67e22',
  panel: '#1e222d',
  panelBorder: '#d35400',
  text: '#ecf0f1',
  muted: '#bdc3c7',
  gold: '#f1c40f',
  green: '#2ecc71',
  red: '#e74c3c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'turkey-run.best';
