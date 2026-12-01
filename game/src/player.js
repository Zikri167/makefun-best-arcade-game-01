// Player ship: twin-stick movement, firing, invulnerability blink, shield ring.
import { ARENA_W, ARENA_H, PLAYER_SPEED, PLAYER_RADIUS, FIRE_INTERVAL, RAPID_INTERVAL, BULLET_SPEED, INVULN_TIME } from './config.js';
import { clamp } from './random.js';
export function createPlayer() {
  const p = { x: ARENA_W / 2, y: ARENA_H / 2, vx: 0, vy: 0, angle: -Math.PI / 2, radius: PLAYER_RADIUS, lives: 3, invuln: 0, shield: false, fireTimer: 0, alive: true };
  p.reset = () => { p.x = ARENA_W / 2; p.y = ARENA_H / 2; p.vx = 0; p.vy = 0; p.angle = -Math.PI / 2; p.lives = 3; p.invuln = 0; p.shield = false; p.fireTimer = 0; p.alive = true; };
  p.update = (dt, input, bullets, fx, audio, power, rng) => {
    if (!p.alive) return;
    const mv = input.moveVector();
    p.vx = mv.x * PLAYER_SPEED; p.vy = mv.y * PLAYER_SPEED;
    p.x = clamp(p.x + p.vx * dt, 24, ARENA_W - 24);
    p.y = clamp(p.y + p.vy * dt, 24, ARENA_H - 24);
    const aim = input.aimVector(p.x, p.y);
    if (aim !== null) p.angle = aim; else if (mv.active) p.angle = Math.atan2(mv.y, mv.x);
    if (mv.active && rng) fx.thruster(p.x - Math.cos(p.angle) * 14, p.y - Math.sin(p.angle) * 14, p.angle, rng);
    p.invuln = Math.max(0, p.invuln - dt);
    p.fireTimer -= dt;
    if (input.firing() && p.fireTimer <= 0) {
      const interval = power.isActive('rapid') ? RAPID_INTERVAL : FIRE_INTERVAL;
      p.fireTimer = interval;
      const nx = p.x + Math.cos(p.angle) * 18, ny = p.y + Math.sin(p.angle) * 18;
      if (power.isActive('spread')) { bullets.firePlayer(nx, ny, p.angle - 0.16, BULLET_SPEED); bullets.firePlayer(nx, ny, p.angle, BULLET_SPEED); bullets.firePlayer(nx, ny, p.angle + 0.16, BULLET_SPEED); }
      else bullets.firePlayer(nx, ny, p.angle, BULLET_SPEED);
      fx.sparks(nx, ny, '#aefcff', rng || { angle: () => 0, range: (a) => a }, 2);
      audio.shoot();
    }
  };
  p.takeHit = (fx, audio, rng) => {
    if (p.invuln > 0 || !p.alive) return 'ignored';
    if (p.shield) { p.shield = false; p.invuln = 1.2; fx.ring(p.x, p.y, '#22e6ff', rng, 24, 300); audio.hit(); return 'shielded'; }
    p.lives -= 1; p.invuln = INVULN_TIME;
    fx.explode(p.x, p.y, '#22e6ff', rng, 30, 320); fx.addShake(9); audio.hit();
    if (p.lives <= 0) { p.alive = false; return 'dead'; }
    return 'hurt';
  };
  p.draw = (ctx, time) => {
    if (!p.alive) return;
    if (p.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
    ctx.fillStyle = '#22e6ff'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, 10); ctx.lineTo(-7, 0); ctx.lineTo(-12, -10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8fdff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(3, 0, 3.2, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#ff9a1f'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-16 - Math.sin(time * 24) * 3, 3); ctx.lineTo(-16 - Math.sin(time * 24) * 3, -3); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(34,230,255,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, 6.283); ctx.stroke();
    if (p.shield) { ctx.strokeStyle = '#22e6ff'; ctx.lineWidth = 3; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(p.x, p.y, 26 + Math.sin(time * 5) * 2, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; }
  };
  return p;
}
export function drawShipIcon(ctx, x, y, scale = 1) {
  // Lives HUD icon: same silhouette as the player ship, pointing up.
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#22e6ff'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, 7); ctx.lineTo(-4, 0); ctx.lineTo(-8, -7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8fdff'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
}
