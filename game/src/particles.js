// Particle system + floating score popups + screen shake.
import { MAX_PARTICLES } from './config.js';
export function createParticles() {
  const list = []; const popups = []; let shake = 0;
  function spawn(x, y, vx, vy, life, color, size) {
    if (list.length >= MAX_PARTICLES) list.shift();
    list.push({ x, y, vx, vy, life, maxLife: life, color, size });
  }
  return {
    list, popups,
    explode(x, y, color, rng, count = 22, speed = 260) {
      for (let i = 0; i < count; i++) {
        const a = rng.angle(), s = rng.range(speed * 0.2, speed);
        spawn(x, y, Math.cos(a) * s, Math.sin(a) * s, rng.range(0.4, 1.05), i % 4 === 0 ? '#ffffff' : color, rng.range(2.4, 5.2));
      }
    },
    sparks(x, y, color, rng, count = 8) {
      for (let i = 0; i < count; i++) { const a = rng.angle(), s = rng.range(60, 200); spawn(x, y, Math.cos(a) * s, Math.sin(a) * s, rng.range(0.15, 0.4), color, 1.6); }
    },
    thruster(x, y, angle, rng) {
      const a = angle + Math.PI + rng.range(-0.3, 0.3), s = rng.range(120, 220);
      spawn(x, y, Math.cos(a) * s, Math.sin(a) * s, rng.range(0.15, 0.32), rng.chance(0.5) ? '#22e6ff' : '#ff9a1f', rng.range(1.4, 2.6));
    },
    ring(x, y, color, rng, count = 36, speed = 420) {
      for (let i = 0; i < count; i++) { const a = (i / count) * Math.PI * 2; spawn(x, y, Math.cos(a) * speed, Math.sin(a) * speed, 0.6, color, 2.4); }
    },
    popup(x, y, text, color = '#ffffff') { popups.push({ x, y, text, color, life: 1.0 }); },
    addShake(amount) { shake = Math.min(18, shake + amount); },
    shakeOffset(rng) { if (shake <= 0.2) return { x: 0, y: 0 }; return { x: rng.range(-shake, shake), y: rng.range(-shake, shake) }; },
    update(dt) {
      shake = Math.max(0, shake - dt * 34);
      for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.life -= dt; if (p.life <= 0) { list.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; }
      for (let i = popups.length - 1; i >= 0; i--) { const p = popups[i]; p.life -= dt; p.y -= 42 * dt; if (p.life <= 0) popups.splice(i, 1); }
    },
    draw(ctx) {
      for (const p of list) { ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
      ctx.globalAlpha = 1;
      ctx.font = 'bold 21px "Courier New", monospace'; ctx.textAlign = 'center';
      for (const p of popups) { ctx.globalAlpha = Math.min(1, p.life * 1.6); ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y); }
      ctx.globalAlpha = 1;
    },
    clear() { list.length = 0; popups.length = 0; shake = 0; },
    count() { return list.length; }
  };
}
