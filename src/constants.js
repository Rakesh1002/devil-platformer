// Game constants
export const CANVAS_W = 800;
export const CANVAS_H = 600;
export const PLAYER_W = 24;
export const PLAYER_H = 32;
export const GRAVITY = 0.6;
export const JUMP_FORCE = -12;
export const MOVE_SPEED = 4;
export const MAX_FALL_SPEED = 12;
export const GROUND_FRICTION = 0.82;
export const AIR_FRICTION = 0.95;

// New mechanics
export const DASH_FORCE = 10;
export const DASH_DURATION = 10;
export const DASH_COOLDOWN = 40;
export const WALL_JUMP_FORCE_X = 5;
export const WALL_JUMP_FORCE_Y = -10;
export const WALL_SLIDE_SPEED = 2;
export const COYOTE_TIME = 6;
export const JUMP_BUFFER = 6;

// Colors
export const COLORS = {
  bg: '#0d0d0d',
  bgLight: '#16161a',
  platform: '#2a2a35',
  platformEdge: '#3e3e50',
  platformHighlight: '#4a4a60',
  spike: '#e63946',
  spikeDark: '#9b2226',
  player: '#06d6a0',
  playerDark: '#047857',
  playerEye: '#ffffff',
  checkpoint: '#ffd166',
  goal: '#118ab2',
  goalDark: '#073b4c',
  goalLight: '#4cc9f0',
  fakeGoal: '#f72585',
  fakeGoalDark: '#b5179e',
  crumble: '#fb8500',
  crumbleWarning: '#ff006e',
  crumbleShake: '#ffb703',
  moving: '#7209b7',
  movingLight: '#9d4edd',
  text: '#edf2f4',
  textDark: '#8d99ae',
  hidden: '#1a1a24',
  hiddenHint: '#2a2a35',
  particleGreen: '#06d6a0',
  particleRed: '#e63946',
  particleGold: '#ffd166',
  shadow: 'rgba(0,0,0,0.4)',
};

// Level dimensions
export const LEVEL_W = CANVAS_W;
export const LEVEL_H = CANVAS_H;

// Wall thickness (off-screen boundary walls)
export const WALL_THICK = 40;
