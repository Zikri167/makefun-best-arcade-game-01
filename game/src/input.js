// Keyboard + mouse input. Last device used wins for aiming (mouse vs IJKL keys).
import { ARENA_W, ARENA_H } from './config.js';
export function createInput(canvas) {
  const keys = new Set();
  const state = { keys, mouseX: ARENA_W / 2, mouseY: ARENA_H / 3, mouseDown: false, aimMode: 'mouse', pressed: new Set() };
  function toArena(ev) {
    const r = canvas.getBoundingClientRect();
    const sx = ARENA_W / r.width, sy = ARENA_H / r.height;
    state.mouseX = (ev.clientX - r.left) * sx;
    state.mouseY = (ev.clientY - r.top) * sy;
  }
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!keys.has(k)) state.pressed.add(k);
    keys.add(k);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (['i', 'j', 'k', 'l'].includes(k)) state.aimMode = 'keys';
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', (e) => { toArena(e); state.aimMode = 'mouse'; });
  canvas.addEventListener('mousedown', (e) => { toArena(e); state.mouseDown = true; state.aimMode = 'mouse'; });
  window.addEventListener('mouseup', () => { state.mouseDown = false; });
  state.down = (...ks) => ks.some((k) => keys.has(k));
  state.wasPressed = (k) => state.pressed.has(k);
  state.endFrame = () => state.pressed.clear();
  state.moveVector = () => {
    let x = 0, y = 0;
    if (state.down('a', 'arrowleft')) x -= 1;
    if (state.down('d', 'arrowright')) x += 1;
    if (state.down('w', 'arrowup')) y -= 1;
    if (state.down('s', 'arrowdown')) y += 1;
    const m = Math.hypot(x, y) || 1;
    return { x: x / m, y: y / m, active: x !== 0 || y !== 0 };
  };
  state.aimVector = (px, py) => {
    if (state.aimMode === 'keys') {
      let x = 0, y = 0;
      if (keys.has('j')) x -= 1; if (keys.has('l')) x += 1;
      if (keys.has('i')) y -= 1; if (keys.has('k')) y += 1;
      if (x || y) return Math.atan2(y, x);
      return null;
    }
    return Math.atan2(state.mouseY - py, state.mouseX - px);
  };
  state.firing = () => state.mouseDown || keys.has(' ');
  state.anyKey = () => keys.size > 0;
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('blur', () => { keys.clear(); state.mouseDown = false; });
  return state;
}
