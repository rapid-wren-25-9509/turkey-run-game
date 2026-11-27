// Keyboard, pointer, and action handling for Turkey Escape.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_JUMP = 4;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const JUMP = new Set(['ArrowUp', 'KeyW', 'Space']);
const DASH = new Set(['ArrowDown', 'KeyS', 'ShiftLeft', 'ShiftRight']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let left = false;
  let right = false;
  let jump = false;
  let dash = false;
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (JUMP.has(event.code)) {
      jump = true;
      if (!event.repeat) actions |= ACTION_JUMP;
    } else if (DASH.has(event.code)) dash = true;
    
    if (CONFIRM.has(event.code) && !event.repeat) {
      actions |= ACTION_CONFIRM;
    }
    if (PAUSE.has(event.code) && !event.repeat) {
      actions |= ACTION_PAUSE;
    }

    // Prevent scrolling default keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
    else if (JUMP.has(event.code)) jump = false;
    else if (DASH.has(event.code)) dash = false;
  });

  window.addEventListener('blur', () => {
    left = false;
    right = false;
    jump = false;
    dash = false;
  });

  target.addEventListener('pointerdown', (e) => {
    actions |= ACTION_CONFIRM;
    actions |= ACTION_JUMP;
  });

  return {
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    isJumping() {
      return jump;
    },
    isDashing() {
      return dash;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
