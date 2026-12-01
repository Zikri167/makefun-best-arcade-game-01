// Deterministic screenshot scenes selected with ?shot=<scene>&seed=<n>.
// Each scene hard-codes positions, score, lives and wave, then the main loop
// renders fixed frames so headless captures are stable.
import { spawnEnemy } from './enemies.js';
export const SHOT_SCENES = ['title', 'wave', 'boss', 'gameover'];
export function parseShotParams(search) {
  const q = new URLSearchParams(search || '');
  return { shot: q.get('shot') || '', seed: Number(q.get('seed') || 7) || 7 };
}
export function setupShot(state, scene, rng) {
  const { player, enemies, bullets, power, fx, waves } = state;
  enemies.length = 0; bullets.clear(); power.clear(); fx.clear();
  player.reset();
  if (scene === 'title') { state.mode = 'title'; state.score = 0; waves.wave = 0; return; }
  if (scene === 'wave') {
    state.mode = 'play'; state.score = 12450; state.multiplier = 4; state.bestMultiplier = 4; state.comboTimer = 2.1; state.kills = 38;
    player.lives = 3; player.x = 560; player.y = 470; player.angle = -0.5;
    waves.wave = 3; waves.queue = []; waves.banner = 0;
    const layout = [
      ['chaser', 300, 240], ['weaver', 880, 230], ['shooter', 1040, 440], ['splitter', 240, 560],
      ['dasher', 780, 170], ['chaser', 980, 630], ['weaver', 430, 160], ['shooter', 180, 360]
    ];
    for (const [type, x, y] of layout) { const e = spawnEnemy(type, x, y, rng, 3); e.warp = 0; enemies.push(e); }
    for (let i = 0; i < 8; i++) bullets.firePlayer(585 + i * 36, 452 - i * 19, -0.5, 720);
    for (let i = 0; i < 4; i++) bullets.firePlayer(575 + i * 30, 485 - i * 8, -0.15, 720);
    bullets.fireEnemy(1010, 445, 2.6, 240); bullets.fireEnemy(975, 465, 2.8, 240); bullets.fireEnemy(215, 375, 0.5, 240);
    fx.explode(720, 345, '#ff3df0', rng, 42, 340); fx.explode(360, 400, '#ff2e4d', rng, 32, 300);
    fx.explode(640, 580, '#ff9a1f', rng, 24, 260); fx.ring(720, 345, '#ff3df0', rng, 20, 380);
    fx.popup(720, 318, '+600', '#ffe600'); fx.popup(360, 372, '+400', '#ffffff'); fx.popup(640, 555, '+1,000', '#2eff7a');
    power.forceDrop(840, 540, 'spread'); power.forceDrop(330, 640, 'shield');
    power.active.rapid = 7;
    return;
  }
  if (scene === 'boss') {
    state.mode = 'play'; state.score = 48750; state.multiplier = 6; state.bestMultiplier = 6; state.comboTimer = 2.4; state.kills = 92;
    player.lives = 2; player.shield = true; player.x = 640; player.y = 620; player.angle = -Math.PI / 2;
    waves.wave = 5; waves.queue = []; waves.banner = 0;
    const boss = spawnEnemy('boss', 640, 260, rng, 5); boss.warp = 0; boss.hp = Math.floor(boss.maxHp * 0.68); enemies.push(boss);
    const c1 = spawnEnemy('chaser', 320, 300, rng, 5); c1.warp = 0; enemies.push(c1);
    const c2 = spawnEnemy('weaver', 960, 320, rng, 5); c2.warp = 0; enemies.push(c2);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283 + 0.4; bullets.fireEnemy(640 + Math.cos(a) * 90, 260 + Math.sin(a) * 90, a, 210); }
    for (let i = 0; i < 6; i++) bullets.firePlayer(640, 590 - i * 42, -Math.PI / 2, 720);
    fx.explode(640, 380, '#ffe600', rng, 22, 300);
    power.active.spread = 6;
    return;
  }
  if (scene === 'gameover') {
    state.mode = 'gameover'; state.score = 96240; state.multiplier = 1; state.bestMultiplier = 8; state.kills = 187;
    player.lives = 0; player.alive = false; waves.wave = 9; waves.queue = [];
    return;
  }
  state.mode = 'title';
}
