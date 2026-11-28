// Gobble Dash — Thanksgiving Escape
// input.js — keyboard and mouse/touch input, translated into game actions.
// The game reads a fresh set of "pressed this frame" flags every update, so
// a key held down never fires twice and a click means the same as Space.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // keys pressed since the last consume()
  let pointerJump = false; // a mouse click / tap asking for a jump
  let pointerPos = { x: 0, y: 0 };

  function onKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code);
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onPointerDown(e) {
    const rect = canvas.getBoundingClientRect();
    pointerPos = {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
    pointerJump = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // True while the key is held.
    held(code) {
      return keys.has(code);
    },
    // True once per physical press; clears after the game reads it.
    consumePressed(code) {
      if (pressed.has(code)) {
        pressed.delete(code);
        return true;
      }
      return false;
    },
    consumePointerJump() {
      const v = pointerJump;
      pointerJump = false;
      return v;
    },
    pointerPos() {
      return pointerPos;
    },
    jumpRequested() {
      return (
        this.consumePressed('Space') ||
        this.consumePressed('ArrowUp') ||
        this.consumePressed('KeyW') ||
        this.consumePointerJump()
      );
    },
    slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    dashRequested() {
      return this.consumePressed('ShiftLeft') || this.consumePressed('ShiftRight');
    },
    hideRequested() {
      return this.consumePressed('KeyH');
    },
    restartRequested() {
      return this.consumePressed('KeyR') || this.consumePressed('Enter');
    },
    muteRequested() {
      return this.consumePressed('KeyM');
    },
    anyKey() {
      return pressed.size > 0 || pointerJump;
    },
    clearPresses() {
      pressed.clear();
      pointerJump = false;
    },
  };
}
