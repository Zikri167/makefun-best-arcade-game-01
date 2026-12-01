// Procedural WebAudio SFX — no assets, starts only after first user gesture.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  }
  function noise(dur, vol) {
    const c = ensure(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const g = c.createGain(); g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    src.connect(g).connect(c.destination); src.start();
  }
  return {
    unlock() { ensure(); },
    shoot() { tone(880, 0.07, 'square', 0.05, 320); },
    enemyShoot() { tone(300, 0.12, 'sawtooth', 0.04, 160); },
    explosion(big) { noise(big ? 0.5 : 0.22, big ? 0.3 : 0.14); tone(big ? 90 : 140, 0.3, 'triangle', 0.12, 40); },
    powerup() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'sine', 0.09), i * 55)); },
    hit() { tone(120, 0.25, 'sawtooth', 0.16, 50); noise(0.15, 0.12); },
    bomb() { noise(0.7, 0.35); tone(60, 0.6, 'sine', 0.25, 30); },
    bossAlarm() { [0, 180, 360].forEach((t) => setTimeout(() => tone(392, 0.16, 'square', 0.1, 370), t)); },
    waveClear() { [440, 554, 659].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.09), i * 70)); },
    gameOver() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.12), i * 160)); },
    start() { [262, 392, 523].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.09), i * 70)); },
    ready() { return !!ctx; }
  };
}
