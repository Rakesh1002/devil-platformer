import { WALL_THICK, CANVAS_W, CANVAS_H, PLAYER_H } from './constants.js';

const CW = CANVAS_W;      // 800
const CH = CANVAS_H;      // 600
const FL = CH - 48;       // floor Y = 552
const FH = 48;            // floor thickness
const S = FL - PLAYER_H;  // spawn Y = 520 (player sits ON floor)

// ---------- helpers ----------
function plat(x, y, w, h) { return { type: 'platform', x, y, w, h }; }
function spike(x, y, w, h, dir = 'up') { return { type: 'spike', x, y, w, h, dir }; }
function goal(x, y) { return { type: 'goal', x, y, w: 32, h: 48 }; }
function fakeGoal(x, y) { return { type: 'fakeGoal', x, y, w: 32, h: 48, triggered: false }; }
function crumble(x, y, w, h, delay = 50) { return { type: 'crumble', x, y, w, h, delay, timer: 0, active: true, shaking: false }; }
function moving(x, y, w, h, dx, dy, speed = 1.5) { return { type: 'moving', x, y, w, h, ox: x, oy: y, dx, dy, speed, t: 0 }; }
function trigger(x, y, w, h, id) { return { type: 'trigger', x, y, w, h, id, fired: false }; }
function fallingSpike(x, y, w, h, triggerId, delay = 0) { return { type: 'fallingSpike', x, y, w, h, triggerId, delay, delayTimer: 0, vy: 0, falling: false, landed: false }; }
function hiddenBlock(x, y, w, h) { return { type: 'hidden', x, y, w, h }; }
function popupSpike(x, y, w, h, triggerId, dir = 'up') { return { type: 'popupSpike', x, y, w, h, triggerId, dir, extended: false, extendTimer: 0 }; }
function movingGoal(x, y, moveToX, moveToY, speed = 3) { return { type: 'movingGoal', x, y, w: 32, h: 48, ox: x, oy: y, dx: moveToX, dy: moveToY, triggered: false, speed }; }
function fallingBlock(x, y, w, h, triggerId = null) { return { type: 'fallingBlock', x, y, w, h, triggerId, ox: x, oy: y, vy: 0, falling: false, opacity: 1 }; }
function coin(x, y) { return { type: 'coin', x: x - 8, y: y - 8, w: 16, h: 16, collected: false }; }

function boundaryWalls() {
  return [
    plat(-WALL_THICK, -WALL_THICK, WALL_THICK, CH + WALL_THICK * 2), // left
    plat(CW, -WALL_THICK, WALL_THICK, CH + WALL_THICK * 2),          // right
    plat(-WALL_THICK, CH, CW + WALL_THICK * 2, WALL_THICK),          // bottom kill floor
  ];
}

// ============================================
// DOOR 1: The Introduction (Levels 1-5)
// ============================================

const level1 = {
  id: 1, name: 'First Steps', door: 1,
  start: { x: 60, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, CW, FH),
  ],
  hazards: [], dynamics: [], triggers: [],
  interactables: [ goal(720, FL - 48) ],
  hints: ['ARROWS or WASD to move', 'SPACE to jump', 'SHIFT or X to DASH', 'Wall slide by holding toward walls', 'Reach the BLUE DOOR'],
};

const level2 = {
  id: 2, name: 'Pointy Problems', door: 1,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 250, FH),
    plat(320, 480, 60, 20),   // safe mid-air platform over spike gap
    plat(430, 480, 60, 20),   // second mid-air platform
    plat(550, FL, 250, FH),
  ],
  hazards: [
    spike(250, FL - 32, 300, 32),
  ],
  dynamics: [], triggers: [],
  interactables: [ goal(720, FL - 48) ],
  hints: ['RED spikes = instant death', 'Jump across the gap'],
};

const level3 = {
  id: 3, name: 'Shake n Break', door: 1,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 250, FH),
    plat(550, FL, 250, FH),
  ],
  hazards: [
    spike(250, FL - 32, 300, 32),
  ],
  dynamics: [
    crumble(360, 500, 80, 20, 45),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  coins: [ coin(400, 450) ],
  hints: ['ORANGE platforms SHAKE', 'Jump off before they vanish!'],
};

const level4 = {
  id: 4, name: 'Watch Your Head', door: 1,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 200, FH),          // left safe ground
    plat(260, 490, 100, 20),        // mid platform (lower and wider)
    plat(400, 490, 100, 20),        // second mid platform
    plat(540, FL, 260, FH),         // right safe ground
  ],
  hazards: [
    spike(200, FL - 32, 340, 32),   // floor spikes in the gap
  ],
  dynamics: [
    // Ceiling spike drops BEHIND you after you pass (delay=60)
    fallingSpike(100, -50, 80, 40, 'ceiling1', 60),
  ],
  triggers: [
    // Walk past x=140 to start the countdown
    trigger(140, FL - 80, 60, 60, 'ceiling1'),
  ],
  interactables: [ goal(720, FL - 48) ],
  hints: ['Walk forward to trigger the trap', 'The ceiling drops BEHIND you', 'Jump the two easy gaps!'],
};

const level5 = {
  id: 5, name: 'The Gauntlet', door: 1,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 200, FH),
    plat(600, FL, 200, FH),
  ],
  hazards: [
    spike(200, FL - 32, 400, 32),
  ],
  dynamics: [
    crumble(240, 480, 70, 20, 40),
    crumble(350, 420, 70, 20, 35),
    crumble(460, 360, 70, 20, 30),
    crumble(570, 300, 70, 20, 25),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  coins: [ coin(600, 270) ],
  hints: ['Four crumble platforms', 'Keep moving, do not stop!'],
};

// ============================================
// DOOR 2: The Deception (Levels 6-10)
// ============================================

const level6 = {
  id: 6, name: 'Too Good To Be True', door: 2,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, CW, FH),
  ],
  hazards: [],
  dynamics: [
    popupSpike(200, FL - 80, 300, 80, 'fakeGoal', 'up'),
  ],
  triggers: [],
  interactables: [
    fakeGoal(340, FL - 48),
    goal(720, FL - 48),
  ],
  hints: ['A tempting door in the open...', 'Some doors are TRAPS', 'The real exit is to the right!'],
};

const level7 = {
  id: 7, name: 'Up and Over', door: 2,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 200, FH),
    plat(600, FL, 200, FH),
  ],
  hazards: [
    spike(200, FL - 32, 400, 32),
  ],
  dynamics: [
    hiddenBlock(230, 480, 60, 20),
    hiddenBlock(340, 420, 60, 20),
    hiddenBlock(450, 360, 60, 20),
    hiddenBlock(560, 300, 60, 20),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  hints: ['The floor is DEADLY', 'Invisible blocks appear nearby', 'Look for faint outlines!'],
};

const level8 = {
  id: 8, name: 'Moving Target', door: 2,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 200, FH),
    plat(600, FL, 200, FH),
  ],
  hazards: [
    spike(200, FL - 32, 400, 32),
  ],
  dynamics: [
    moving(250, 500, 80, 20, 470, 500, 1.2),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  coins: [ coin(380, 450) ],
  hints: ['Ride the PURPLE platform', 'Time your jump onto it'],
};

const level9 = {
  id: 9, name: 'Vanishing Path', door: 2,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 200, FH),
    plat(600, FL, 200, FH),
  ],
  hazards: [
    spike(200, FL - 32, 400, 32),
  ],
  dynamics: [
    fallingBlock(220, 500, 70, 20),
    fallingBlock(300, 500, 70, 20),
    fallingBlock(380, 500, 70, 20),
    fallingBlock(460, 500, 70, 20),
    fallingBlock(540, 500, 70, 20),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  hints: ['The bridge collapses under you', 'RUN across!', 'Do not hesitate!'],
};

const level10 = {
  id: 10, name: 'Speed Run', door: 2,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 150, FH),
    plat(650, FL, 150, FH),
  ],
  hazards: [
    spike(150, FL - 32, 500, 32),
  ],
  dynamics: [
    crumble(180, 500, 60, 20, 35),
    crumble(280, 480, 60, 20, 30),
    crumble(380, 460, 60, 20, 25),
    crumble(480, 440, 60, 20, 20),
    crumble(580, 420, 60, 20, 15),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  coins: [ coin(400, 420) ],
  hints: ['Faster and faster!', 'The platforms crumble quicker each time'],
};

// ============================================
// DOOR 3: Devils Lair (Levels 11-15)
// ============================================

const level11 = {
  id: 11, name: 'Double Trouble', door: 3,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 150, FH),
    plat(350, FL, 100, FH),
    plat(650, FL, 150, FH),
  ],
  hazards: [
    spike(150, FL - 32, 200, 32),
    spike(450, FL - 32, 200, 32),
  ],
  dynamics: [
    moving(170, 500, 70, 20, 270, 500, 1.5),
    moving(480, 500, 70, 20, 580, 500, 1.5),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  hints: ['Two moving platforms', 'Two spike gaps', 'Time both jumps!'],
};

const level12 = {
  id: 12, name: 'The Squeeze', door: 3,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 200, FH),
    plat(300, FL, 200, FH),
    plat(600, FL, 200, FH),
    plat(500, 300, 20, 252), // Wall for wall jump
  ],
  hazards: [
    spike(200, FL - 32, 100, 32),
    spike(500, FL - 32, 100, 32),
  ],
  dynamics: [
    crumble(230, 480, 50, 20, 25),
    crumble(340, 440, 50, 20, 20),
    crumble(400, 380, 50, 20, 20),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  coins: [ coin(490, 260) ],
  hints: ['Three quick crumble jumps', 'Between two spike pits', 'Use the WALL to get up', 'Hold toward wall + jump to wall jump!'],
};

const level13 = {
  id: 13, name: 'The Trick', door: 3,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 250, FH),
    plat(500, FL, 300, FH),
  ],
  hazards: [
    spike(250, FL - 32, 250, 32),
  ],
  dynamics: [
    // Falling spike with delay so you can cross before it lands
    fallingSpike(260, -50, 230, 45, 'trick', 55),
  ],
  triggers: [
    trigger(200, FL - 80, 50, 60, 'trick'),
  ],
  interactables: [ goal(720, FL - 48) ],
  hints: ['Looks safe...', 'The ceiling drops when you walk under it', 'But it has a DELAY - run!'],
};

const level14 = {
  id: 14, name: 'No Rest', door: 3,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 200, FH),
    plat(600, FL, 200, FH),
    plat(380, 320, 60, 20),
    plat(120, 250, 60, 20),
  ],
  hazards: [
    spike(200, FL - 32, 400, 32),
  ],
  dynamics: [
    moving(220, 500, 70, 20, 480, 500, 2),
    moving(220, 400, 70, 20, 480, 400, 3),
  ],
  triggers: [],
  interactables: [ goal(720, FL - 48) ],
  coins: [ coin(150, 210) ],
  hints: ['Two moving platforms', 'One is FASTER!', 'Use the top route for a breather'],
};

const level15 = {
  id: 15, name: 'The Final Exit', door: 3,
  start: { x: 40, y: S },
  platforms: [
    ...boundaryWalls(),
    plat(0, FL, 150, FH),
    plat(250, 480, 50, 20),
    plat(350, 420, 50, 20),
    plat(480, 380, 80, 20),
    plat(620, 320, 80, 20),
    plat(500, 220, 50, 20),
    plat(650, 150, 150, 20),
  ],
  hazards: [
    spike(150, FL - 32, 650, 32),
  ],
  dynamics: [
    crumble(200, 460, 40, 20, 30),
    crumble(300, 400, 40, 20, 25),
    moving(400, 340, 50, 20, 550, 340, 2),
    crumble(580, 280, 40, 20, 20),
    fallingBlock(560, 200, 60, 20),
  ],
  triggers: [],
  interactables: [ goal(720, 150 - 48) ],
  coins: [ coin(270, 430), coin(520, 290), coin(670, 120) ],
  hints: ['The ultimate test', 'Precision jumps to the top!', 'Use DASH for the final leap'],
};

export const ALL_LEVELS = [
  level1, level2, level3, level4, level5,
  level6, level7, level8, level9, level10,
  level11, level12, level13, level14, level15,
];

export const DOORS = [
  { id: 1, name: 'The Introduction', levels: [1, 2, 3, 4, 5], color: '#118ab2' },
  { id: 2, name: 'The Deception', levels: [6, 7, 8, 9, 10], color: '#7209b7' },
  { id: 3, name: 'Devils Lair', levels: [11, 12, 13, 14, 15], color: '#e63946' },
];

export function getLevelById(id) {
  const lvl = ALL_LEVELS.find(l => l.id === id);
  if (!lvl) return null;
  return JSON.parse(JSON.stringify(lvl));
}