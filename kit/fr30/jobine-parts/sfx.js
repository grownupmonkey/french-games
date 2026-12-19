
/* ===================== Sound design (Web Audio, no files) =====================
   Warm marimba-and-chime palette that matches the dusk look. Every sound is quiet,
   short and tonal; mistakes get a soft low "bonk", never a buzzer. */
const SFX = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, out = null, muted = false, last = { t: 0, p: -1 }, holdUntil = 0, noiseBuf = null;
  try { muted = localStorage.getItem('jobine-sfx-off') === '1'; } catch (e) {}
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -18; comp.ratio.value = 4;
        out = ctx.createGain(); out.gain.value = 0.42;
        out.connect(comp); comp.connect(ctx.destination);
      } catch (e) { ctx = null; return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(f, t, { type = 'sine', a = 0.006, d = 0.3, v = 0.2, to = 0, pan = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
    env(g, t, a, v, d);
    let node = g;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); node = p; }
    o.connect(g); node.connect(out); o.start(t); o.stop(t + a + d + 0.05);
  }
  function mallet(f, t, v = 0.2, d = 0.45, pan = 0) {
    tone(f, t, { v, d, pan });
    tone(f * 4, t, { v: v * 0.16, d: d * 0.22, pan });
    tone(f * 2.01, t, { type: 'triangle', v: v * 0.1, d: d * 0.5, pan });
  }
  function sparkle(t, n = 5, base = 88) {
    const steps = [0, 4, 7, 12, 16, 19, 24];
    for (let k = 0; k < n; k++) tone(N(base + steps[k % 7]), t + k * 0.045, { v: 0.05, d: 0.28, pan: k % 2 ? 0.45 : -0.45 });
  }
  function noise(t, { d = 0.3, v = 0.12, type = 'bandpass', f = 1200, to = 0, q = 0.8 } = {}) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f, t);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
    fl.Q.value = q; env(g, t, 0.01, v, d);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + d + 0.05);
  }
  // [priority, play(t)]: a louder event within 0.22 s wins over a quieter one
  const SOUNDS = {
    tap: [0, t => tone(1320, t, { v: 0.04, d: 0.035 })],
    soft: [1, t => mallet(N(76), t, 0.07, 0.2)],
    message: [1, t => { tone(N(81), t, { v: 0.08, d: 0.12 }); tone(N(88), t + 0.07, { v: 0.07, d: 0.2 }); }],
    step: [0, t => { noise(t, { d: 0.05, v: 0.07, type: 'lowpass', f: 520 }); noise(t + 0.17, { d: 0.05, v: 0.05, type: 'lowpass', f: 460 }); }],
    turn: [0, t => noise(t, { d: 0.12, v: 0.035, f: 900, to: 1800, q: 1.2 })],
    whoosh: [1, t => noise(t, { d: 0.5, v: 0.08, f: 300, to: 2600, q: 0.9 })],
    hint: [2, t => { mallet(N(79), t, 0.09, 0.5); mallet(N(86), t + 0.12, 0.07, 0.6); }],
    wrong: [2, t => { tone(N(57), t, { type: 'triangle', v: 0.13, d: 0.2, to: N(53) }); tone(N(53), t + 0.11, { type: 'triangle', v: 0.09, d: 0.28, to: N(48) }); }],
    correct: [3, t => { mallet(N(76), t, 0.17); mallet(N(83), t + 0.09, 0.17, 0.6); }],
    perfect: [4, t => { mallet(N(76), t, 0.15); mallet(N(79), t + 0.08, 0.15); mallet(N(84), t + 0.16, 0.17, 0.7); sparkle(t + 0.24, 4, 91); }],
    star: [4, t => sparkle(t, 6, 88)],
    door: [3, t => { noise(t, { d: 0.45, v: 0.08, type: 'highpass', f: 2600 }); mallet(N(76), t + 0.08, 0.11, 0.5); mallet(N(72), t + 0.34, 0.11, 0.7); }],
    bell: [3, t => { [79, 76, 72, 79].forEach((m, k) => mallet(N(m), t + k * 0.26, 0.14, 0.8)); }],
    mission: [5, t => {
      [72, 76, 79, 84].forEach((m, k) => mallet(N(m), t + k * 0.085, 0.16, 0.6, (k - 1.5) * 0.2));
      [60, 67, 76].forEach(m => tone(N(m), t + 0.34, { type: 'triangle', v: 0.045, a: 0.08, d: 0.9 }));
      sparkle(t + 0.38, 5, 96);
    }],
    fanfare: [6, t => {
      [[67, 0, .14], [72, .14, .14], [76, .28, .14], [79, .42, .28], [76, .7, .14], [79, .84, .5]].forEach(([m, dt, d]) => {
        mallet(N(m), t + dt, 0.17, d + 0.4);
        tone(N(m), t + dt, { type: 'triangle', v: 0.045, d: d + 0.2 });
      });
      [48, 55, 64, 67, 72].forEach(m => tone(N(m), t + 0.84, { type: 'triangle', v: 0.04, a: 0.1, d: 1.6 }));
      sparkle(t + 1.0, 7, 96);
    }],
    badge: [5, t => { mallet(N(91), t, 0.09, 0.4); sparkle(t + 0.05, 3, 96); }]
  };
  function play(name, { delay = 0, force = false } = {}) {
    if (muted) return;
    const s = SOUNDS[name];
    if (!s || !init()) return;
    const now = ctx.currentTime, [p, fn] = s;
    if (!force && now < holdUntil) return;
    if (!force && now - last.t < 0.22 && p < last.p) return;
    last = { t: now, p };
    try { fn(now + 0.01 + delay); } catch (e) {}
  }
  const later = (ms, f) => setTimeout(() => { if (!muted && init()) { try { f(ctx.currentTime + 0.01); } catch (e) {} } }, ms);
  return {
    play,
    hold(ms) { if (init()) holdUntil = ctx.currentTime + ms / 1000; },
    // a finished mission: rising arpeggio, then one rising ping per star earned
    mission(stars = 0, delayMs = 0) {
      later(delayMs, t => { last = { t, p: 5 }; SOUNDS.mission[1](t); });
      for (let k = 0; k < stars; k++) later(delayMs + 560 + k * 170, t => { mallet(N(88 + k * 4), t, 0.1, 0.5); sparkle(t, 2, 96 + k * 3); });
    },
    // end of a scene: short fanfare, then a sparkle for every badge that pops in
    celebrate(badges = 0) {
      later(0, t => { last = { t, p: 6 }; SOUNDS.fanfare[1](t); });
      for (let k = 0; k < Math.min(badges, 6); k++) later(1700 + k * 260, t => SOUNDS.badge[1](t));
    },
    muted: () => muted,
    setMuted(m) { muted = m; try { localStorage.setItem('jobine-sfx-off', m ? '1' : '0'); } catch (e) {} }
  };
})();

