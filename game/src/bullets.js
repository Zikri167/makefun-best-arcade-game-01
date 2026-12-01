// Player and enemy projectiles with pooled arrays and arena culling.
import { ARENA_W, ARENA_H, MAX_BULLETS } from './config.js';
export function createBullets() {
  const player = []; const enemy = [];
  function fire(list, x, y, angle, speed, radius, color, life = 1.6) {
    if (list.length >= MAX_BULLETS) return;
    list.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, radius, color, life });
  }
  function step(list, dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0 || b.x < -30 || b.x > ARENA_W + 30 || b.y < -30 || b.y > ARENA_H + 30) list.splice(i, 1);
    }
  }
  return {
    player, enemy,
    firePlayer(x, y, angle, speed) { fire(player, x, y, angle, speed, 4, '#aefcff'); },
    fireEnemy(x, y, angle, speed) { fire(enemy, x, y, angle, speed, 5, '#ffb347'); },
    update(dt) { step(player, dt); step(enemy, dt); },
    draw(ctx) {
      for (const b of player) { ctx.strokeStyle = 'rgba(34,230,255,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.022, b.y - b.vy * 0.022); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#22e6ff'; ctx.lineWidth = 2; ctx.stroke(); }
      for (const b of enemy) { ctx.fillStyle = '#ff9a1f'; ctx.beginPath(); ctx.arc(b.x, b.y, b.radius + 1, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#ffe6b0'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(b.x, b.y, 2, 0, 6.283); ctx.fill(); }
    },
    clear() { player.length = 0; enemy.length = 0; },
    total() { return player.length + enemy.length; }
  };
}
