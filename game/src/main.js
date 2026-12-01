// NEON VORTEX — Arena Protocol: fixed-timestep game loop and state machine.
// States: title -> play -> pause -> gameover, with wave escalation and boss fights.
import { ARENA_W, ARENA_H, STEP, SCORE_TABLE, COMBO_WINDOW, MAX_MULTIPLIER } from './config.js';
import { createRng, dist2 } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createPlayer } from './player.js';
import { updateEnemy, drawEnemy, spawnEnemy } from './enemies.js';
import { createBullets } from './bullets.js';
import { createPowerups } from './powerups.js';
import { createParticles } from './particles.js';
import { createWaveManager } from './waves.js';
import { createStarfield, drawBackground, drawHud, drawBossBar, drawBanner, drawTitle, drawGameOver, drawPause } from './render.js';
import { parseShotParams, setupShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = ARENA_W; canvas.height = ARENA_H;
const ctx = canvas.getContext('2d');
const params = parseShotParams(window.location.search);
const rng = createRng(params.shot ? params.seed : (Date.now() % 1000000000));
const input = createInput(canvas);
const audio = createAudio();
const player = createPlayer();
const bullets = createBullets();
const power = createPowerups();
const fx = createParticles();
const waves = createWaveManager();
const stars = createStarfield(createRng(42));
const state = { mode: 'title', score: 0, multiplier: 1, bestMultiplier: 1, comboTimer: 0, kills: 0, flash: 0, time: 0, player, enemies: [], bullets, power, fx, waves };
const spawnQueue = [];
let betweenTimer = 0;
let shotFrames = 0;

function startGame() {
  player.reset(); state.enemies.length = 0; bullets.clear(); power.clear(); fx.clear(); waves.reset();
  state.score = 0; state.multiplier = 1; state.bestMultiplier = 1; state.comboTimer = 0; state.kills = 0; state.flash = 0;
  state.mode = 'play'; betweenTimer = 0;
  waves.startWave(1, state.enemies, rng, audio);
  audio.start();
  setStatus('Wave 1. Good luck, pilot.');
}
function setStatus(text) { const el = document.getElementById('status'); if (el) el.textContent = text; }
function addScore(base, x, y) {
  const gained = base * state.multiplier;
  state.score += gained;
  fx.popup(x, y - 14, '+' + gained, state.multiplier >= 4 ? '#ffe600' : '#ffffff');
}
function bumpCombo() {
  state.comboTimer = COMBO_WINDOW;
  state.multiplier = Math.min(MAX_MULTIPLIER, state.multiplier + 1);
  state.bestMultiplier = Math.max(state.bestMultiplier, state.multiplier);
}
function killEnemy(e, index) {
  state.enemies.splice(index, 1);
  state.kills += 1; bumpCombo();
  addScore(SCORE_TABLE[e.type] || 100, e.x, e.y);
  const big = e.type === 'boss';
  fx.explode(e.x, e.y, e.color, rng, big ? 120 : 24, big ? 480 : 280);
  fx.addShake(big ? 16 : 3); audio.explosion(big);
  if (e.type === 'splitter') {
    for (const s of [-1, 1]) { const m = spawnEnemy('mini', e.x + s * 16, e.y, rng, waves.wave); m.warp = 0; state.enemies.push(m); }
  }
  if (big) { fx.ring(e.x, e.y, '#ffe600', rng, 48, 520); fx.popup(e.x, e.y - 60, 'VORTEX CORE DOWN!', '#ffe600'); }
  else power.maybeDrop(e.x, e.y, rng);
}
function triggerBomb(x, y) {
  state.flash = 0.55; fx.ring(x, y, '#ffe600', rng, 60, 640); fx.addShake(12); audio.bomb();
  for (let i = state.enemies.length - 1; i >= 0; i--) { const e = state.enemies[i]; if (e.type === 'boss') { e.hp -= 25; } else killEnemy(e, i); }
}
function onPickup(kind, x, y) {
  audio.powerup(); fx.popup(x, y - 18, power.label(kind).name + '!', power.label(kind).color);
  if (power.apply(kind, player)) triggerBomb(player.x, player.y);
}
function hurtPlayer() {
  const result = player.takeHit(fx, audio, rng);
  if (result === 'hurt' || result === 'shielded') { state.multiplier = 1; state.comboTimer = 0; }
  if (result === 'dead') { state.mode = 'gameover'; audio.gameOver(); setStatus('Game over. Final score ' + state.score); }
}
function updatePlay(dt) {
  state.flash = Math.max(0, state.flash - dt * 1.4);
  if (state.comboTimer > 0) { state.comboTimer -= dt; if (state.comboTimer <= 0) state.multiplier = 1; }
  player.update(dt, input, bullets, fx, audio, power, rng);
  waves.update(dt, state.enemies, rng);
  while (spawnQueue.length) { const t = spawnQueue.shift(); const e = spawnEnemy(t, ARENA_W / 2 + rng.range(-260, 260), 150, rng, waves.wave); state.enemies.push(e); }
  for (const e of state.enemies) updateEnemy(e, dt, player, bullets, audio, rng, spawnQueue);
  bullets.update(dt);
  power.update(dt, player, onPickup);
  for (let i = bullets.player.length - 1; i >= 0; i--) {
    const b = bullets.player[i]; let consumed = false;
    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const e = state.enemies[j]; if (e.warp > 0) continue;
      const rr = e.radius + b.radius;
      if (dist2(b.x, b.y, e.x, e.y) < rr * rr) { consumed = true; e.hp -= 1; fx.sparks(b.x, b.y, e.color, rng, 4); if (e.hp <= 0) killEnemy(e, j); break; }
    }
    if (consumed) bullets.player.splice(i, 1);
  }
  if (player.alive) {
    for (let i = bullets.enemy.length - 1; i >= 0; i--) {
      const b = bullets.enemy[i]; const rr = player.radius + b.radius;
      if (dist2(b.x, b.y, player.x, player.y) < rr * rr) { bullets.enemy.splice(i, 1); hurtPlayer(); break; }
    }
    for (const e of state.enemies) {
      if (e.warp > 0) continue; const rr = player.radius + e.radius * 0.85;
      if (dist2(player.x, player.y, e.x, e.y) < rr * rr) { hurtPlayer(); break; }
    }
  }
  if (state.mode === 'play' && waves.cleared(state.enemies)) {
    betweenTimer += dt;
    if (betweenTimer > 0.2 && waves.banner <= 0) { waves.bannerText = 'WAVE ' + waves.wave + ' CLEARED'; waves.banner = 1.8; audio.waveClear(); state.score += 250 * waves.wave; }
    if (betweenTimer > 2.0) { betweenTimer = 0; waves.startWave(waves.wave + 1, state.enemies, rng, audio); setStatus('Wave ' + waves.wave); }
  } else betweenTimer = 0;
}
function update(dt) {
  state.time += dt;
  if (input.wasPressed('enter')) { audio.unlock(); if (state.mode === 'title') startGame(); else if (state.mode === 'gameover') { state.mode = 'title'; } }
  if (input.wasPressed('p')) { if (state.mode === 'play') state.mode = 'pause'; else if (state.mode === 'pause') state.mode = 'play'; }
  if (input.wasPressed('r') && state.mode === 'gameover') startGame();
  if (state.mode === 'play') updatePlay(dt);
  fx.update(dt);
  input.endFrame();
}
function draw() {
  const off = fx.shakeOffset(rng);
  ctx.save(); ctx.translate(off.x, off.y);
  drawBackground(ctx, stars, state.time);
  power.draw(ctx, state.time);
  for (const e of state.enemies) drawEnemy(ctx, e, state.time);
  bullets.draw(ctx);
  if (state.mode !== 'title') player.draw(ctx, state.time);
  fx.draw(ctx);
  ctx.restore();
  if (state.mode === 'play' || state.mode === 'pause') {
    drawHud(ctx, state);
    drawBossBar(ctx, state.enemies.find((e) => e.type === 'boss'));
    if (waves.banner > 0) drawBanner(ctx, waves.bannerText, waves.banner);
  }
  if (state.mode === 'title') drawTitle(ctx, state.time);
  if (state.mode === 'pause') drawPause(ctx);
  if (state.mode === 'gameover') drawGameOver(ctx, state);
}
if (params.shot) { setupShot(state, params.shot, rng); }
let last = performance.now(); let acc = 0;
function frame(now) {
  acc += Math.min(0.12, (now - last) / 1000); last = now;
  while (acc >= STEP) { if (params.shot) { state.time += STEP; if (state.mode === 'play') { bullets.update(STEP * 0.15); fx.update(STEP * 0.3); } shotFrames++; } else update(STEP); acc -= STEP; }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
// Expose a tiny read-only handle for local debugging in devtools.
window.__neonVortex = { state, startGame };
window.addEventListener('keydown', () => audio.unlock(), { once: true });
