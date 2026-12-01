// Wave composition, edge spawning with warp-in, and boss scheduling every 5 waves.
import { ARENA_W, ARENA_H, BOSS_EVERY } from './config.js';
import { spawnEnemy } from './enemies.js';
export function waveComposition(wave) {
  if (wave % BOSS_EVERY === 0) return { boss: true, queue: ['chaser', 'weaver', 'chaser'] };
  const q = [];
  const total = 5 + wave * 2;
  for (let i = 0; i < total; i++) {
    if (wave >= 4 && i % 7 === 6) q.push('dasher');
    else if (wave >= 3 && i % 5 === 4) q.push('splitter');
    else if (wave >= 2 && i % 4 === 3) q.push('shooter');
    else if (i % 3 === 2) q.push('weaver');
    else q.push('chaser');
  }
  return { boss: false, queue: q };
}
export function edgePosition(rng) {
  const side = rng.int(0, 3); const m = 46;
  if (side === 0) return { x: rng.range(m, ARENA_W - m), y: m };
  if (side === 1) return { x: rng.range(m, ARENA_W - m), y: ARENA_H - m };
  if (side === 2) return { x: m, y: rng.range(m, ARENA_H - m) };
  return { x: ARENA_W - m, y: rng.range(m, ARENA_H - m) };
}
export function createWaveManager() {
  const mgr = { wave: 0, queue: [], spawnTimer: 0, banner: 0, bannerText: '', between: 0, bossActive: false };
  mgr.startWave = (wave, enemies, rng, audio) => {
    mgr.wave = wave; const comp = waveComposition(wave);
    mgr.queue = comp.queue.slice(); mgr.spawnTimer = 0.4; mgr.bossActive = comp.boss;
    mgr.bannerText = comp.boss ? 'WARNING: VORTEX CORE' : 'WAVE ' + wave; mgr.banner = 1.6;
    if (comp.boss) { enemies.push(spawnEnemy('boss', ARENA_W / 2, 190, rng, wave)); audio.bossAlarm(); }
  };
  mgr.update = (dt, enemies, rng) => {
    if (mgr.banner > 0) mgr.banner -= dt;
    if (mgr.queue.length > 0) {
      mgr.spawnTimer -= dt;
      if (mgr.spawnTimer <= 0) { mgr.spawnTimer = 0.55; const type = mgr.queue.shift(); const pos = edgePosition(rng); enemies.push(spawnEnemy(type, pos.x, pos.y, rng, mgr.wave)); }
    }
  };
  mgr.cleared = (enemies) => mgr.queue.length === 0 && enemies.length === 0;
  mgr.isBossWave = (wave) => wave % BOSS_EVERY === 0;
  mgr.remaining = (enemies) => mgr.queue.length + enemies.length;
  mgr.nextBossIn = () => BOSS_EVERY - (mgr.wave % BOSS_EVERY);
  mgr.reset = () => { mgr.wave = 0; mgr.queue = []; mgr.banner = 0; mgr.between = 0; mgr.bossActive = false; };
  return mgr;
}
