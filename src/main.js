import { initInput, getInputState, wasPressed, cloneKeys, isJumpPressed, isDashPressed } from './input.js';
import { Player } from './player.js';
import { LevelEngine } from './levelEngine.js';
import { Renderer } from './renderer.js';
import { getLevelById, DOORS } from './levels.js';
import { CANVAS_W, CANVAS_H, PLAYER_W, PLAYER_H } from './constants.js';
import {
  initAudio, toggleAudio, playJump, playLand, playDeath, playWin,
  playCrumble, playSpikeExtend, playCheckpoint, playMenuClick,
  playMenuBack, playFalling
} from './audio.js';

// ===================== GAME STATE =====================
const STATES = {
  LOADING: 'loading',
  TITLE: 'title',
  LEVEL_SELECT: 'levelSelect',
  PLAYING: 'playing',
  LEVEL_COMPLETE: 'levelComplete',
  TRANSITION: 'transition',
};

let currentState = STATES.LOADING;
let prevKeys = {};
let transitionCallback = null;
let transitionFrom = STATES.LOADING;

// Progress data
const progress = {
  completedLevels: [],
  doorsCompleted: [],
  totalDeaths: 0,
};

// Selection state
let selectedDoor = 0;
let selectedLevel = 1;

// Game state
let player = null;
let levelEngine = null;
let currentLevelData = null;
let levelDataOriginal = null; // pristine copy for respawn reset
let levelDeaths = 0;
let levelStartTime = 0;
let won = false;
let levelCoinsCollected = 0;
let levelCoinsTotal = 0;

// Ghost stack: records of past attempts
let ghostStack = [];
let currentRunPositions = [];
let audioInitialized = false;

// Track land sound
let wasGrounded = false;

// Renderer
const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);

// Loading state
let loadProgress = 0;
let loadingComplete = false;

// ===================== INIT =====================
initInput();

function ensureAudio() {
  if (!audioInitialized) {
    initAudio();
    audioInitialized = true;
  }
}

// Fullscreen support
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF') {
    toggleFullscreen();
  }
});

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    canvas.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
}

// ===================== SAVE / LOAD PROGRESS =====================
function loadProgressData() {
  try {
    const saved = localStorage.getItem('levelDevilProgress');
    if (saved) {
      const data = JSON.parse(saved);
      progress.completedLevels = data.completedLevels || [];
      progress.doorsCompleted = data.doorsCompleted || [];
      progress.totalDeaths = data.totalDeaths || 0;
    }
  } catch (e) {
    console.warn('Could not load progress');
  }
}

function saveProgress() {
  try {
    localStorage.setItem('levelDevilProgress', JSON.stringify(progress));
  } catch (e) {
    console.warn('Could not save progress');
  }
}

function isLevelUnlocked(levelId) {
  if (levelId === 1) return true;
  const doorIndex = DOORS.findIndex(d => d.levels.includes(levelId));
  if (doorIndex === 0) return true;
  const prevDoor = DOORS[doorIndex - 1];
  return progress.doorsCompleted.includes(prevDoor.id);
}

function isDoorUnlocked(doorIndex) {
  if (doorIndex === 0) return true;
  const prevDoor = DOORS[doorIndex - 1];
  return progress.doorsCompleted.includes(prevDoor.id);
}

function markLevelComplete(levelId) {
  if (!progress.completedLevels.includes(levelId)) {
    progress.completedLevels.push(levelId);
  }
  for (const door of DOORS) {
    const allCompleted = door.levels.every(lid => progress.completedLevels.includes(lid));
    if (allCompleted && !progress.doorsCompleted.includes(door.id)) {
      progress.doorsCompleted.push(door.id);
    }
  }
  saveProgress();
}

// ===================== LEVEL LOADING =====================
function loadLevel(levelId) {
  const raw = getLevelById(levelId);
  if (!raw) return false;

  // Keep pristine copy for respawns
  levelDataOriginal = getLevelById(levelId);
  currentLevelData = JSON.parse(JSON.stringify(levelDataOriginal));

  levelEngine = new LevelEngine(currentLevelData);
  player = new Player(currentLevelData.start.x, currentLevelData.start.y);
  levelDeaths = 0;
  levelStartTime = performance.now();
  won = false;
  wasGrounded = false;
  levelCoinsCollected = 0;
  levelCoinsTotal = (currentLevelData.coins || []).length;
  ghostStack = [];
  currentRunPositions = [];

  window.gameDeaths = levelDeaths;
  window.gameLevel = levelId;
  window.gameCoins = levelCoinsCollected;
  window.gameCoinsTotal = levelCoinsTotal;

  return true;
}

// ===================== TRANSITIONS =====================
function startTransition(fromState, toState, callback) {
  currentState = STATES.TRANSITION;
  transitionFrom = fromState;
  transitionCallback = () => {
    currentState = toState;
    if (callback) callback();
  };
  renderer.startFadeOut();
}

function updateTransitionLogic() {
  if (renderer.transitionAlpha >= 1) {
    if (transitionCallback) {
      transitionCallback();
      transitionCallback = null;
    }
    renderer.startFadeIn();
  }
}

// ===================== MAIN LOOP =====================
function gameLoop() {
  const now = performance.now();
  const input = getInputState();

  // Always update transition animation
  renderer.updateTransition();

  switch (currentState) {
    case STATES.LOADING:
      updateLoading();
      break;
    case STATES.TITLE:
      updateTitle(input);
      break;
    case STATES.LEVEL_SELECT:
      updateLevelSelect(input);
      break;
    case STATES.PLAYING:
      updatePlaying(input);
      break;
    case STATES.LEVEL_COMPLETE:
      updateLevelComplete(input);
      break;
    case STATES.TRANSITION:
      updateTransitionLogic();
      break;
  }

  // Render
  switch (currentState) {
    case STATES.LOADING:
      renderer.drawLoading(loadProgress);
      break;
    case STATES.TITLE:
      renderer.drawTitle(now);
      break;
    case STATES.LEVEL_SELECT:
      renderer.drawLevelSelect(DOORS, progress, selectedDoor, selectedLevel, now);
      break;
    case STATES.PLAYING:
      renderer.drawGame(levelEngine, player, ghostStack, performance.now() - levelStartTime);
      break;
    case STATES.LEVEL_COMPLETE:
      renderer.drawLevelComplete(window.gameLevel || 1, levelDeaths, levelCoinsCollected, levelCoinsTotal, now);
      break;
    case STATES.TRANSITION:
      if (transitionFrom === STATES.LOADING) renderer.drawLoading(1);
      else if (transitionFrom === STATES.TITLE) renderer.drawTitle(now);
      else if (transitionFrom === STATES.LEVEL_SELECT) renderer.drawLevelSelect(DOORS, progress, selectedDoor, selectedLevel, now);
      else if (transitionFrom === STATES.PLAYING) renderer.drawGame(levelEngine, player, ghostStack, performance.now() - levelStartTime);
      else if (transitionFrom === STATES.LEVEL_COMPLETE) renderer.drawLevelComplete(window.gameLevel || 1, levelDeaths, levelCoinsCollected, levelCoinsTotal, now);
      break;
  }
  renderer.drawTransitionOverlay();

  prevKeys = cloneKeys();
  requestAnimationFrame(gameLoop);
}

// ===================== STATE UPDATES =====================
function updateLoading() {
  if (loadingComplete) return;
  loadProgress += 0.02;
  if (loadProgress >= 1) {
    loadProgress = 1;
    loadProgressData();
    loadingComplete = true;
    setTimeout(() => {
      startTransition(STATES.LOADING, STATES.TITLE);
    }, 400);
  }
}

function updateTitle(input) {
  if (wasPressed('Space', prevKeys) || wasPressed('Enter', prevKeys)) {
    ensureAudio();
    playMenuClick();
    startTransition(STATES.TITLE, STATES.LEVEL_SELECT);
  }
}

function updateLevelSelect(input) {
  const currentDoor = DOORS[selectedDoor];
  let moved = false;

  if (wasPressed('ArrowRight', prevKeys) || wasPressed('KeyD', prevKeys)) {
    if (selectedDoor < DOORS.length - 1 && isDoorUnlocked(selectedDoor + 1)) {
      selectedDoor++;
      selectedLevel = DOORS[selectedDoor].levels[0];
      moved = true;
    }
  }
  if (wasPressed('ArrowLeft', prevKeys) || wasPressed('KeyA', prevKeys)) {
    if (selectedDoor > 0) {
      selectedDoor--;
      selectedLevel = DOORS[selectedDoor].levels[0];
      moved = true;
    }
  }
  if (wasPressed('ArrowDown', prevKeys) || wasPressed('KeyS', prevKeys)) {
    const idx = currentDoor.levels.indexOf(selectedLevel);
    if (idx < currentDoor.levels.length - 1) {
      selectedLevel = currentDoor.levels[idx + 1];
      moved = true;
    }
  }
  if (wasPressed('ArrowUp', prevKeys) || wasPressed('KeyW', prevKeys)) {
    const idx = currentDoor.levels.indexOf(selectedLevel);
    if (idx > 0) {
      selectedLevel = currentDoor.levels[idx - 1];
      moved = true;
    }
  }

  if (moved) playMenuClick();

  if (wasPressed('Space', prevKeys) || wasPressed('Enter', prevKeys)) {
    ensureAudio();
    playMenuClick();
    if (loadLevel(selectedLevel)) {
      startTransition(STATES.LEVEL_SELECT, STATES.PLAYING);
    }
  }

  if (wasPressed('Escape', prevKeys)) {
    playMenuBack();
    startTransition(STATES.LEVEL_SELECT, STATES.TITLE);
  }

  if (wasPressed('KeyM', prevKeys)) {
    toggleAudio();
  }
}

function updatePlaying(input) {
  if (won) return;

  // Jump with buffer
  if (isJumpPressed(prevKeys)) {
    ensureAudio();
    if (player.tryJump()) {
      playJump();
    }
  }

  // Dash
  if (isDashPressed(prevKeys)) {
    ensureAudio();
    player.dash();
  }

  if (wasPressed('KeyR', prevKeys)) {
    respawn();
    return;
  }

  if (wasPressed('Escape', prevKeys)) {
    startTransition(STATES.PLAYING, STATES.LEVEL_SELECT);
    return;
  }

  if (wasPressed('KeyM', prevKeys)) {
    const on = toggleAudio();
    levelEngine.setMessage(on ? 'SOUND ON' : 'MUTED', 60);
  }

  // Track crumble count before update
  const prevCrumbleCount = levelEngine.dynamics.filter(d => d.type === 'crumble' && d.active).length;
  const prevFallingCount = levelEngine.dynamics.filter(d => d.type === 'fallingSpike' && d.landed).length;
  const prevCoinCount = levelEngine.coins.filter(c => c.collected).length;

  player.update(input, levelEngine);

  // Record position for ghost stack
  if (!player.dead && !player.won) {
    currentRunPositions.push({ x: player.x, y: player.y });
    if (currentRunPositions.length > 1200) {
      currentRunPositions.shift(); // cap memory
    }
  }

  // Landed sound
  if (player.grounded && !wasGrounded && !player.dead) {
    playLand();
  }
  wasGrounded = player.grounded;

  // Check hazards
  if (!player.dead) {
    const hazards = levelEngine.getAllHazards();
    for (const h of hazards) {
      if (rectOverlap(player, h)) {
        killPlayer();
        return;
      }
    }
  }

  // Update level dynamics (triggers, falling spikes, crumble, etc.)
  levelEngine.update(player);

  // Detect crumble disappearance
  const newCrumbleCount = levelEngine.dynamics.filter(d => d.type === 'crumble' && d.active).length;
  if (newCrumbleCount < prevCrumbleCount) {
    playCrumble();
  }

  // Detect falling spike landing
  const newFallingCount = levelEngine.dynamics.filter(d => d.type === 'fallingSpike' && d.landed).length;
  if (newFallingCount > prevFallingCount) {
    playFalling();
  }

  // Detect coin collection
  const newCoinCount = levelEngine.coins.filter(c => c.collected).length;
  if (newCoinCount > prevCoinCount) {
    levelCoinsCollected = newCoinCount;
    window.gameCoins = levelCoinsCollected;
  }

  // Detect specific events for sounds
  if (levelEngine.message === 'IT WAS A TRAP!' && !levelEngine._trapSoundPlayed) {
    levelEngine._trapSoundPlayed = true;
    playSpikeExtend();
  }
  if (levelEngine.shake > 5 && !levelEngine._shakeSoundPlayed) {
    levelEngine._shakeSoundPlayed = true;
    if (levelEngine.message === 'TOO EASY') {
      // falling already handled by newFallingCount > prevFallingCount
    }
  }

  // Re-check hazards after update
  if (!player.dead) {
    const hazards = levelEngine.getAllHazards();
    for (const h of hazards) {
      if (rectOverlap(player, h)) {
        killPlayer();
        return;
      }
    }
  }

  // Check interactables
  if (!player.dead) {
    for (const item of levelEngine.getGoals()) {
      if (rectOverlap(player, item)) {
        if (item.type === 'goal') {
          winLevel();
          return;
        } else if (item.type === 'fakeGoal' && !item.triggered) {
          item.triggered = true;
          levelEngine.activateFakeGoal();
          levelEngine._trapSoundPlayed = false;
        } else if (item.type === 'movingGoal') {
          if (!item.triggered) {
            item.triggered = true;
          } else {
            const dist = Math.hypot(item.x - item.dx, item.y - item.dy);
            if (dist < 10) {
              winLevel();
              return;
            }
          }
        }
      }
    }
  }

  // Update moving goal
  for (const item of levelEngine.getGoals()) {
    if (item.type === 'movingGoal' && item.triggered) {
      const dx = item.dx - item.x;
      const dy = item.dy - item.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2) {
        item.x += (dx / dist) * item.speed;
        item.y += (dy / dist) * item.speed;
      }
    }
  }

  // Instant respawn
  if (player.dead) {
    respawn();
  }
}

function killPlayer() {
  player.die();
  levelDeaths++;
  progress.totalDeaths++;
  window.gameDeaths = levelDeaths;
  levelEngine.addParticles(player.x + player.w / 2, player.y + player.h / 2, '#06d6a0', 15);
  levelEngine.shake = 6;
  levelEngine.shakeTimer = 8;
  playDeath();

  // Save run to ghost stack (max 8 ghosts)
  if (currentRunPositions.length > 10) {
    ghostStack.push([...currentRunPositions]);
    if (ghostStack.length > 8) ghostStack.shift();
  }
}

function respawn() {
  // Deep-clone from original to fully reset level state
  currentLevelData = JSON.parse(JSON.stringify(levelDataOriginal));
  levelEngine = new LevelEngine(currentLevelData);
  player.reset(currentLevelData.start.x, currentLevelData.start.y);
  wasGrounded = false;
  currentRunPositions = [];

  // Clear per-level sound flags on new engine
  levelEngine._trapSoundPlayed = false;
  levelEngine._shakeSoundPlayed = false;
}

function winLevel() {
  won = true;
  player.won = true;
  markLevelComplete(currentLevelData.id);
  const goals = levelEngine.getGoals();
  const gx = goals.length > 0 ? goals[0].x + 16 : 400;
  const gy = goals.length > 0 ? goals[0].y + 24 : 300;
  levelEngine.addParticles(gx, gy, '#118ab2', 20);
  playWin();
  setTimeout(() => {
    startTransition(STATES.PLAYING, STATES.LEVEL_COMPLETE);
  }, 800);
}

function updateLevelComplete(input) {
  if (wasPressed('Space', prevKeys) || wasPressed('Enter', prevKeys)) {
    playMenuClick();
    const allLevels = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
    const currentIdx = allLevels.indexOf(currentLevelData.id);
    const nextLevelId = allLevels[currentIdx + 1];

    if (nextLevelId && isLevelUnlocked(nextLevelId)) {
      selectedLevel = nextLevelId;
      for (let i = 0; i < DOORS.length; i++) {
        if (DOORS[i].levels.includes(nextLevelId)) {
          selectedDoor = i;
          break;
        }
      }
      if (loadLevel(nextLevelId)) {
        startTransition(STATES.LEVEL_COMPLETE, STATES.PLAYING);
        return;
      }
    }
    startTransition(STATES.LEVEL_COMPLETE, STATES.LEVEL_SELECT);
  }
}

function rectOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// ===================== START =====================
loadProgressData();
requestAnimationFrame(gameLoop);
