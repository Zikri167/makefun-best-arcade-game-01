// Five enemy archetypes plus the VORTEX CORE boss, each with distinct shape and behaviour.
import { ARENA_W, ARENA_H, ENEMY_COLORS, ENEMY_BULLET_SPEED, WARP_TIME } from './config.js';
import { angleTo, clamp } from './random.js';
const BASE = {
  chaser: { hp: 1, radius: 14, speed: 125 },
  weaver: { hp: 2, radius: 14, speed: 105 },
  shooter: { hp: 3, radius: 16, speed: 70 },
  splitter: { hp: 3, radius: 19, speed: 65 },
  dasher: { hp: 2, radius: 13, speed: 90 },
  mini: { hp: 1, radius: 9, speed: 175 },
  boss: { hp: 140, radius: 62, speed: 34 }
};
export function spawnEnemy(type, x, y, rng, wave = 1) {
  const b = BASE[type] || BASE.chaser;
  const scale = 1 + Math.min(0.6, (wave - 1) * 0.05);
  return { type, x, y, vx: 0, vy: 0, hp: Math.round(b.hp * (type === 'boss' ? 1 + wave * 0.12 : scale)), maxHp: Math.round(b.hp * (type === 'boss' ? 1 + wave * 0.12 : scale)), radius: b.radius, speed: b.speed * scale, color: ENEMY_COLORS[type], warp: WARP_TIME, t: rng.range(0, 6.28), fireTimer: rng.range(1.2, 2.4), state: 'approach', stateT: 0, dashAngle: 0, spiral: 0, phase: 1, summonTimer: 4 };
}
export function updateEnemy(e, dt, player, bullets, audio, rng, spawnQueue) {
  e.t += dt;
  if (e.warp > 0) { e.warp -= dt; return; }
  const toPlayer = angleTo(e.x, e.y, player.x, player.y);
  const d = Math.hypot(player.x - e.x, player.y - e.y);
  if (e.type === 'chaser' || e.type === 'mini') { e.vx = Math.cos(toPlayer) * e.speed; e.vy = Math.sin(toPlayer) * e.speed; }
  else if (e.type === 'weaver') { const wob = Math.sin(e.t * 5.2) * 1.1; const a = toPlayer + wob * 0.55; e.vx = Math.cos(a) * e.speed; e.vy = Math.sin(a) * e.speed; }
  else if (e.type === 'shooter') {
    const want = 300; const dir = d < want - 30 ? toPlayer + Math.PI : d > want + 40 ? toPlayer : toPlayer + Math.PI / 2;
    e.vx = Math.cos(dir) * e.speed; e.vy = Math.sin(dir) * e.speed;
    e.fireTimer -= dt; if (e.fireTimer <= 0 && player.alive) { e.fireTimer = rng.range(1.6, 2.6); bullets.fireEnemy(e.x, e.y, toPlayer, ENEMY_BULLET_SPEED); audio.enemyShoot(); }
  }
  else if (e.type === 'splitter') { e.vx = Math.cos(toPlayer) * e.speed; e.vy = Math.sin(toPlayer) * e.speed; }
  else if (e.type === 'dasher') {
    e.stateT -= dt;
    if (e.state === 'approach') { e.vx = Math.cos(toPlayer) * e.speed; e.vy = Math.sin(toPlayer) * e.speed; if (d < 330) { e.state = 'telegraph'; e.stateT = 0.65; e.dashAngle = toPlayer; } }
    else if (e.state === 'telegraph') { e.vx = 0; e.vy = 0; e.dashAngle = toPlayer; if (e.stateT <= 0) { e.state = 'dash'; e.stateT = 0.42; } }
    else if (e.state === 'dash') { e.vx = Math.cos(e.dashAngle) * 620; e.vy = Math.sin(e.dashAngle) * 620; if (e.stateT <= 0) { e.state = 'approach'; e.stateT = 0.8; } }
  }
  else if (e.type === 'boss') { updateBoss(e, dt, player, bullets, audio, rng, spawnQueue, toPlayer); return; }
  e.x = clamp(e.x + e.vx * dt, 16, ARENA_W - 16); e.y = clamp(e.y + e.vy * dt, 16, ARENA_H - 16);
}
function updateBoss(e, dt, player, bullets, audio, rng, spawnQueue, toPlayer) {
  e.phase = e.hp < e.maxHp * 0.5 ? 2 : 1;
  const cx = ARENA_W / 2, cy = 250;
  e.vx = (cx + Math.sin(e.t * 0.4) * 180 - e.x) * 0.35; e.vy = (cy + Math.cos(e.t * 0.3) * 50 - e.y) * 0.35;
  e.x += e.vx * dt; e.y += e.vy * dt;
  e.spiral += dt * (e.phase === 2 ? 3.4 : 2.2);
  e.fireTimer -= dt;
  if (e.fireTimer <= 0 && player.alive) {
    e.fireTimer = e.phase === 2 ? 0.16 : 0.22;
    bullets.fireEnemy(e.x, e.y, e.spiral, 210); bullets.fireEnemy(e.x, e.y, e.spiral + Math.PI, 210);
    if (e.phase === 2 && Math.floor(e.t * 2) % 3 === 0) { for (let i = 0; i < 10; i++) bullets.fireEnemy(e.x, e.y, (i / 10) * 6.283 + e.t, 180); }
    audio.enemyShoot();
  }
  if (e.phase === 2) { e.summonTimer -= dt; if (e.summonTimer <= 0) { e.summonTimer = 5; spawnQueue.push('chaser', 'chaser'); } }
}
function poly(ctx, x, y, r, sides, rot) { ctx.beginPath(); for (let i = 0; i < sides; i++) { const a = rot + (i / sides) * 6.283; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.closePath(); }
export function drawEnemy(ctx, e, time) {
  if (e.warp > 0) { const p = 1 - e.warp / WARP_TIME; ctx.strokeStyle = e.color; ctx.lineWidth = 2; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(e.x, e.y, e.radius * (2.4 - p * 1.4), 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; return; }
  ctx.strokeStyle = e.color; ctx.globalAlpha = 0.28; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(e.x, e.y, e.radius + 3, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = e.color; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
  const blink = e.type === 'dasher' && e.state === 'telegraph' && Math.floor(time * 16) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  if (e.type === 'chaser' || e.type === 'mini') { const a = Math.atan2(e.vy, e.vx); ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(e.radius, 0); ctx.lineTo(-e.radius * 0.8, e.radius * 0.7); ctx.lineTo(-e.radius * 0.8, -e.radius * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  else if (e.type === 'weaver') { poly(ctx, e.x, e.y, e.radius, 4, e.t * 2.4); ctx.fill(); ctx.stroke(); }
  else if (e.type === 'shooter') { poly(ctx, e.x, e.y, e.radius, 4, Math.PI / 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x, e.y, 4, 0, 6.283); ctx.fill(); }
  else if (e.type === 'splitter') { poly(ctx, e.x, e.y, e.radius, 6, e.t * 0.8); ctx.fill(); ctx.stroke(); poly(ctx, e.x, e.y, e.radius * 0.5, 6, -e.t); ctx.stroke(); }
  else if (e.type === 'dasher') { const a = e.state === 'dash' ? e.dashAngle : Math.atan2(e.vy, e.vx); ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(e.radius + 5, 0); ctx.lineTo(-e.radius, 7); ctx.lineTo(-4, 0); ctx.lineTo(-e.radius, -7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  else if (e.type === 'boss') { drawBoss(ctx, e, time); }
  ctx.globalAlpha = 1;
}
function drawBoss(ctx, e, time) {
  // VORTEX CORE: outer shield ring, rotating octagon hull, pulsing eye core.
  ctx.strokeStyle = '#ffe600'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e.x, e.y, e.radius + 14 + Math.sin(time * 3) * 3, 0, 6.283); ctx.stroke();
  ctx.strokeStyle = '#ff3df0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.radius + 2, time * 0.8, time * 0.8 + 4.4); ctx.stroke();
  poly(ctx, e.x, e.y, e.radius, 8, time * 0.5); ctx.fillStyle = '#2a2400'; ctx.fill(); ctx.strokeStyle = '#ffe600'; ctx.lineWidth = 3; ctx.stroke();
  poly(ctx, e.x, e.y, e.radius * 0.62, 6, -time * 0.9); ctx.fillStyle = '#ffe600'; ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(e.x, e.y, 13 + Math.sin(time * 6) * 2, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#ff2e4d'; ctx.beginPath(); ctx.arc(e.x, e.y, 6, 0, 6.283); ctx.fill();
}
