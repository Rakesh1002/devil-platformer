export const KEYS = {};

export function initInput() {
  window.addEventListener('keydown', (e) => {
    KEYS[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    KEYS[e.code] = false;
  });
}

export function isDown(code) {
  return !!KEYS[code];
}

export function wasPressed(code, prevKeys) {
  return !!KEYS[code] && !prevKeys[code];
}

export function getInputState() {
  return {
    left: isDown('ArrowLeft') || isDown('KeyA'),
    right: isDown('ArrowRight') || isDown('KeyD'),
    jump: isDown('ArrowUp') || isDown('Space') || isDown('KeyW'),
    dash: isDown('ShiftLeft') || isDown('ShiftRight') || isDown('KeyX'),
    action: isDown('Space') || isDown('Enter'),
    back: isDown('Escape') || isDown('KeyB'),
  };
}

export function isJumpPressed(prevKeys) {
  return wasPressed('ArrowUp', prevKeys) || wasPressed('Space', prevKeys) || wasPressed('KeyW', prevKeys);
}

export function isDashPressed(prevKeys) {
  return wasPressed('ShiftLeft', prevKeys) || wasPressed('ShiftRight', prevKeys) || wasPressed('KeyX', prevKeys);
}

export function cloneKeys() {
  return { ...KEYS };
}
