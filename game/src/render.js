// Rendering: starfield arena, HUD (score top-centre, lives top-left, wave top-right),
// boss health bar, and title / pause / game-over overlays.
import { ARENA_W, ARENA_H } from './config.js';
import { drawShipIcon } from './player.js';
export function createStarfield(rng) {
  const far = [], near = [];
  for (let i = 0; i < 110; i++) far.push({ x: rng.range(0, ARENA_W), y: rng.range(0, ARENA_H), s: rng.range(0.6, 1.6) });
  for (let i = 0; i < 60; i++) near.push({ x: rng.range(0, ARENA_W), y: rng.range(0, ARENA_H), s: rng.range(1.4, 2.6) });
  return { far, near };
}
export function drawBackground(ctx, stars, time) {
  const g = ctx.createRadialGradient(ARENA_W / 2, ARENA_H / 2, 80, ARENA_W / 2, ARENA_H / 2, 760);
  g.addColorStop(0, '#0b1026'); g.addColorStop(0.6, '#070a1c'); g.addColorStop(1, '#04060f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  ctx.strokeStyle = 'rgba(34,230,255,0.07)'; ctx.lineWidth = 1;
  for (let x = 0; x <= ARENA_W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ARENA_H); ctx.stroke(); }
  for (let y = 0; y <= ARENA_H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ARENA_W, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(180,220,255,0.55)';
  for (const s of stars.far) ctx.fillRect(s.x, s.y, s.s, s.s);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const s of stars.near) { const tw = 0.6 + 0.4 * Math.sin(time * 2 + s.x); ctx.globalAlpha = tw; ctx.fillRect(s.x, s.y, s.s, s.s); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#22e6ff'; ctx.lineWidth = 3; ctx.strokeRect(4, 4, ARENA_W - 8, ARENA_H - 8);
  ctx.strokeStyle = 'rgba(255,61,240,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(10, 10, ARENA_W - 20, ARENA_H - 20);
}
export function formatScore(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
export function drawHud(ctx, state) {
  // Arcade HUD contract: lives top-left, score top-centre, wave top-right.
  ctx.fillStyle = 'rgba(2,6,16,0.82)'; ctx.fillRect(0, 0, ARENA_W, 86);
  ctx.fillStyle = '#22e6ff'; ctx.fillRect(0, 86, ARENA_W, 2);
  ctx.textAlign = 'left'; ctx.fillStyle = '#8be9ff'; ctx.font = 'bold 15px "Courier New", monospace';
  ctx.fillText('LIVES', 20, 26);
  for (let i = 0; i < Math.max(0, state.player.lives); i++) drawShipIcon(ctx, 34 + i * 34, 52, 1.15);
  if (state.player.shield) { ctx.fillStyle = '#22e6ff'; ctx.font = 'bold 13px "Courier New", monospace'; ctx.fillText('SHIELD ON', 20, 78); }
  ctx.textAlign = 'center'; ctx.font = 'bold 13px "Courier New", monospace'; ctx.fillStyle = '#8be9ff';
  ctx.fillText('S C O R E', ARENA_W / 2, 18);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 40px "Courier New", monospace';
  ctx.fillText(formatScore(state.score), ARENA_W / 2, 56);
  const mult = state.multiplier;
  ctx.font = 'bold 26px "Courier New", monospace'; ctx.fillStyle = mult >= 4 ? '#ffe600' : '#ff3df0';
  ctx.fillText('x' + mult, ARENA_W / 2 + 140, 54);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(ARENA_W / 2 - 70, 66, 140, 7);
  ctx.fillStyle = '#ff3df0'; ctx.fillRect(ARENA_W / 2 - 70, 66, 140 * Math.max(0, Math.min(1, state.comboTimer / 3)), 7);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.font = 'bold 32px "Courier New", monospace';
  ctx.fillText('WAVE ' + state.waves.wave, ARENA_W - 20, 42);
  ctx.font = 'bold 14px "Courier New", monospace'; ctx.fillStyle = '#8be9ff';
  ctx.fillText('ENEMIES ' + state.enemies.length, ARENA_W - 20, 66);
  ctx.textAlign = 'left'; ctx.font = 'bold 15px "Courier New", monospace';
  let py = ARENA_H - 18;
  if (state.power.isActive('spread')) { ctx.fillStyle = '#2eff7a'; ctx.fillText('SPREAD ' + state.power.remaining('spread').toFixed(0) + 's', 20, py); py -= 20; }
  if (state.power.isActive('rapid')) { ctx.fillStyle = '#ff9a1f'; ctx.fillText('RAPID ' + state.power.remaining('rapid').toFixed(0) + 's', 20, py); }
  if (state.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (state.flash * 0.7).toFixed(3) + ')'; ctx.fillRect(0, 0, ARENA_W, ARENA_H); }
}
export function drawBossBar(ctx, boss) {
  if (!boss) return;
  const w = 640, x = ARENA_W / 2 - w / 2, y = 116;
  ctx.fillStyle = 'rgba(2,6,16,0.85)'; ctx.fillRect(x - 14, y - 26, w + 28, 52);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe600'; ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText('VORTEX CORE', ARENA_W / 2, y - 6);
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - 3, y + 2, w + 6, 20);
  ctx.fillStyle = boss.phase === 2 ? '#ff2e4d' : '#ffe600';
  ctx.fillRect(x, y + 5, w * Math.max(0, boss.hp / boss.maxHp), 14);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(x, y + 5, w, 14);
}
export function drawBanner(ctx, text, alpha) {
  ctx.globalAlpha = Math.min(1, alpha); ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 52px "Courier New", monospace';
  ctx.fillText(text, ARENA_W / 2, ARENA_H / 2 - 40); ctx.globalAlpha = 1;
}
export function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(3,5,14,0.72)'; ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px "Courier New", monospace';
  ctx.fillStyle = '#22e6ff'; ctx.fillText('NEON VORTEX', ARENA_W / 2 + 4, 238);
  ctx.fillStyle = '#ff3df0'; ctx.fillText('NEON VORTEX', ARENA_W / 2 - 3, 234);
  ctx.fillStyle = '#ffffff'; ctx.fillText('NEON VORTEX', ARENA_W / 2, 236);
  ctx.font = 'bold 30px "Courier New", monospace'; ctx.fillStyle = '#ffe600';
  ctx.fillText('— ARENA PROTOCOL —', ARENA_W / 2, 288);
  ctx.font = '20px "Courier New", monospace'; ctx.fillStyle = '#cfe9ff';
  ctx.fillText('Survive the waves. Break the Vortex Core.', ARENA_W / 2, 348);
  ctx.font = 'bold 19px "Courier New", monospace'; ctx.fillStyle = '#8be9ff';
  ctx.fillText('WASD / ARROWS  move        MOUSE  aim', ARENA_W / 2, 430);
  ctx.fillText('CLICK / SPACE  fire         P  pause', ARENA_W / 2, 464);
  ctx.fillText('Grab powerups: SPREAD · RAPID · SHIELD · BOMB', ARENA_W / 2, 498);
  ctx.fillText('Chain kills to raise your multiplier to x8', ARENA_W / 2, 532);
  if (Math.floor(time * 1.6) % 2 === 0) { ctx.font = 'bold 30px "Courier New", monospace'; ctx.fillStyle = '#2eff7a'; ctx.fillText('PRESS ENTER TO START', ARENA_W / 2, 616); }
  ctx.font = '15px "Courier New", monospace'; ctx.fillStyle = '#7d93ad';
  ctx.fillText('Boss every 5 waves · 3 lives · one arena', ARENA_W / 2, 700);
  const deco = ['#ff2e4d', '#ff3df0', '#ff9a1f', '#2eff7a', '#22e6ff'];
  deco.forEach((c, i) => { const x = ARENA_W / 2 - 160 + i * 80, y = 668 + Math.sin(time * 2 + i) * 4; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 11, y + 9); ctx.lineTo(x - 11, y + 9); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); });
}
export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(10,2,8,0.82)'; ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 88px "Courier New", monospace'; ctx.fillStyle = '#ff2e4d';
  ctx.fillText('GAME OVER', ARENA_W / 2, 250);
  ctx.font = 'bold 24px "Courier New", monospace'; ctx.fillStyle = '#8be9ff';
  ctx.fillText('FINAL SCORE', ARENA_W / 2, 330);
  ctx.font = 'bold 76px "Courier New", monospace'; ctx.fillStyle = '#ffffff';
  ctx.fillText(formatScore(state.score), ARENA_W / 2, 414);
  ctx.font = 'bold 26px "Courier New", monospace'; ctx.fillStyle = '#ffe600';
  ctx.fillText('WAVE REACHED: ' + state.waves.wave, ARENA_W / 2, 478);
  ctx.font = 'bold 20px "Courier New", monospace'; ctx.fillStyle = '#cfe9ff';
  ctx.fillText('Kills: ' + state.kills + '   Best multiplier: x' + state.bestMultiplier, ARENA_W / 2, 522);
  ctx.font = 'bold 26px "Courier New", monospace'; ctx.fillStyle = '#2eff7a';
  ctx.fillText('Press R to restart', ARENA_W / 2, 606);
  ctx.font = '16px "Courier New", monospace'; ctx.fillStyle = '#7d93ad';
  ctx.fillText('Press ENTER for title screen', ARENA_W / 2, 644);
}
export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(3,5,14,0.7)'; ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = 'bold 56px "Courier New", monospace';
  ctx.fillText('PAUSED', ARENA_W / 2, ARENA_H / 2);
  ctx.font = '20px "Courier New", monospace'; ctx.fillStyle = '#8be9ff';
  ctx.fillText('Press P to resume', ARENA_W / 2, ARENA_H / 2 + 44);
}
