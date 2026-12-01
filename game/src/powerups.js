// Timed powerups: spread shot, rapid fire, shield layer, screen-clearing bomb.
import { POWERUP_DURATION } from './config.js';
const DEFS = {
  spread: { color: '#2eff7a', label: 'S', name: 'SPREAD' },
  rapid: { color: '#ff9a1f', label: 'R', name: 'RAPID' },
  shield: { color: '#22e6ff', label: 'O', name: 'SHIELD' },
  bomb: { color: '#ffe600', label: 'B', name: 'BOMB' }
};
export function createPowerups() {
  const drops = []; const active = { spread: 0, rapid: 0 };
  return {
    drops, active,
    maybeDrop(x, y, rng) { if (!rng.chance(0.13)) return; const kind = rng.pick(['spread', 'rapid', 'shield', 'bomb']); drops.push({ x, y, kind, t: 0, life: 10 }); },
    forceDrop(x, y, kind) { drops.push({ x, y, kind, t: 0, life: 10 }); },
    isActive(kind) { return active[kind] > 0; },
    remaining(kind) { return active[kind]; },
    update(dt, player, onPickup) {
      if (active.spread > 0) active.spread -= dt;
      if (active.rapid > 0) active.rapid -= dt;
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]; d.t += dt; d.life -= dt;
        if (d.life <= 0) { drops.splice(i, 1); continue; }
        if (player.alive && Math.hypot(player.x - d.x, player.y - d.y) < player.radius + 16) { drops.splice(i, 1); onPickup(d.kind, d.x, d.y); }
      }
    },
    apply(kind, player) {
      if (kind === 'spread') active.spread = POWERUP_DURATION;
      else if (kind === 'rapid') active.rapid = POWERUP_DURATION;
      else if (kind === 'shield') player.shield = true;
      return kind === 'bomb';
    },
    draw(ctx, time) {
      for (const d of drops) {
        const def = DEFS[d.kind]; const pulse = 1 + Math.sin(time * 6 + d.t) * 0.12;
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(time * 2); ctx.scale(pulse, pulse);
        ctx.strokeStyle = def.color; ctx.globalAlpha = 0.4; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.fillStyle = def.color; ctx.fillRect(-11, -11, 22, 22);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(-11, -11, 22, 22);
        ctx.restore();
        ctx.fillStyle = '#06121a'; ctx.font = 'bold 15px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.fillText(def.label, d.x, d.y + 5);
      }
    },
    label(kind) { return DEFS[kind]; },
    kinds() { return Object.keys(DEFS); },
    clear() { drops.length = 0; active.spread = 0; active.rapid = 0; }
  };
}
