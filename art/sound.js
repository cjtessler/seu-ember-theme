// The storyboard's sound effects, made from plain waves and noise. storyboard.mjs puts this file into the page as it is.
function makeSounds(ctx, out) {
  const rate = ctx.sampleRate, NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319]
  /** A buffer `sec` long, filled by `at(second, index)`. */
  const buffer = (sec, at) => { const b = ctx.createBuffer(1, Math.round(sec * rate), rate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = at(i / rate, i); return b }
  const hiss = buffer(1, () => Math.random() * 2 - 1)
  /** One note: `from` to `to` hertz over `sec`, fading as it goes. */
  function note(when, type, from, to, sec, loud) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(from, when); o.frequency.exponentialRampToValueAtTime(to, when + sec)
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(loud, when + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, when + sec)
    o.connect(g).connect(out); o.start(when); o.stop(when + sec + 0.02)
  }
  function puff(when, type, from, to, sec, loud, rise = 0.01) {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    n.buffer = hiss; n.loop = true; f.type = type; f.frequency.setValueAtTime(from, when); f.frequency.exponentialRampToValueAtTime(to, when + sec)
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(loud, when + rise); g.gain.exponentialRampToValueAtTime(0.0001, when + sec)
    n.connect(f).connect(g).connect(out); n.start(when); n.stop(when + sec + 0.02)
  }
  const play = {
    /** Up it goes: a bigger jump sweeps higher and longer. */
    hop: (when, height) => note(when, 'square', 240, 420 + Math.min(height, 60) * 9, 0.14 + Math.min(height, 60) / 240, 0.13),
    land: when => { note(when, 'triangle', 190, 70, 0.11, 0.3); puff(when, 'lowpass', 900, 300, 0.06, 0.12) },
    /** Each window that wakes is one step up the scale from the last. */
    lit: (when, step) => { const f = NOTES[step % NOTES.length]; note(when, 'triangle', f, f, 0.5, 0.16); note(when + 0.07, 'triangle', f * 1.5, f * 1.5, 0.6, 0.12) },
    dark: when => { note(when, 'triangle', 440, 330, 0.3, 0.1) },
    flare: when => { puff(when, 'lowpass', 200, 2600, 1.4, 0.7, 0.5); note(when, 'triangle', 70, 150, 1, 0.3) },
    bell: when => { for (const [m, loud] of [[1, 0.2], [2.01, 0.1], [2.99, 0.06], [4.2, 0.03]]) note(when, 'sine', 392 * m, 392 * m, 3 / Math.sqrt(m), loud) },
  }

  // ---------- what goes on underneath: loops, each faded in and out as needed ----------
  /** Short sounds sprinkled over a loop, `n` of them, clear of its ends so that it repeats cleanly. */
  function sprinkled(sec, n, one, base = () => 0) {
    const list = Array.from({ length: n }, () => [0.02 + Math.random() * (sec - 0.3), Math.random()])
    return buffer(sec, (t, i) => { let v = base(t, i); for (const [a, r] of list) if (t >= a && t < a + 0.25) v += one(t - a, r); return v })
  }
  let low = 0
  const rumble = sec => t => { low += (Math.random() * 2 - 1 - low) * 0.03; return low * 1.1 * Math.min(1, t * 8, (sec - t) * 8) }
  const wave = (f, t) => Math.sin(f * t * Math.PI * 2)
  const LOOPS = {
    fire: () => sprinkled(5, 46, (t, r) => (Math.random() * 2 - 1) * Math.exp(-t * (180 + r * 500)) * (0.25 + r * 0.6), rumble(5)),
    water: () => sprinkled(4, 60, (t, r) => wave(500 + r * 900 + t * 2600, t) * Math.exp(-t * 45) * 0.1, () => (Math.random() * 2 - 1) * 0.035),
    crickets: () => buffer(3, t => { const s = t % 1.5, chirp = s < 0.36 ? Math.max(0, Math.sin(s / 0.06 * Math.PI)) ** 2 : 0, u = (t + 0.8) % 1, far = u < 0.24 ? Math.max(0, Math.sin(u / 0.04 * Math.PI)) ** 2 : 0; return wave(4300, t) * chirp * 0.11 + wave(3700, t) * far * 0.04 }),
    birds: () => sprinkled(9, 13, (t, r) => t < 0.13 ? wave(2300 + r * 1300 + Math.sin(t * 60) * 260, t) * Math.sin(t / 0.13 * Math.PI) * 0.13 : 0),
  }
  const running = {}
  /** Sets how loud each loop is, from 0 to 1. Any left out go quiet. */
  function ambience(levels) {
    for (const name of Object.keys(LOOPS)) {
      const level = levels[name] ?? 0
      if (!running[name]) {
        if (!level) continue
        const source = ctx.createBufferSource(), gain = ctx.createGain()
        source.buffer = LOOPS[name](); source.loop = true; gain.gain.value = 0
        source.connect(gain).connect(out); source.start(); running[name] = { gain, level: 0 }
      }
      if (running[name].level !== level) { running[name].level = level; running[name].gain.gain.setTargetAtTime(level, ctx.currentTime, 0.5) }
    }
  }
  return { play, ambience }
}
