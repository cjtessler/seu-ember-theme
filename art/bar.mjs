// The small version: the campus as a low skyline on the message box, and the flame strolling over its roofs.
import { Film, PAL, Px, hop, layer, noted, random, takeCues, wide } from './engine.mjs'

const W = 360, H = 34, SCALE = 2
/** The y of a roof `h` pixels up. */
const up = h => H - h

// ---------- Ember, drawn small enough to stand on these roofs ----------
const EMBER = { w: 9, h: 11 }
const INK = { d: 'fDeep', r: 'fRed', o: 'fOrg', y: 'fYel', h: 'fHot', e: 'fEye' }
const TIPS = [
  '....r....\n....rr...\n.r.rrr...\n.rrror.r.',
  '.....r...\n....rr...\n...rrr.r.\n.r.rorrr.',
  '....r....\n...rr....\n...rrr.r.\n.rrrorrr.',
  '...r.....\n...rr....\n.r.rrr...\n.rrrorr..',
]
const BODY = '\ndrroyorrd\nrroyyyorr\nroyeyeyor\nroyhhhyor\ndroyhyord\n.drooord.\n'
const FEET = ['..d...d..', '...d.d...', '..d...d..', '...d.d...']
export const emberFrames = () => TIPS.map((tip, i) => layer(p => (tip + BODY + FEET[i]).split('\n').forEach((row, y) => [...row].forEach((ch, x) => { if (INK[ch]) p.dot(x, y, INK[ch]) }))))

// ---------- the buildings, about 20 pixels tall ----------
const block = (p, x, w, h, c, cap) => { p.rect(x, up(h), w, h, c); if (cap) p.rect(x - 1, up(h), w + 2, 1, cap) }
const stones = (p, x, w, h) => { const rnd = random(x); for (let i = 0; i < w * h / 9; i++) p.rect(x + (rnd() * (w - 1) | 0), up(1 + (rnd() * (h - 2) | 0)), 2, 1, i % 3 ? 'st2' : 'st3') }
function skyline(p) {
  // greenery between and behind
  for (const [x, w, h] of [[2, 14, 6], [64, 16, 8], [124, 14, 7], [190, 12, 8], [244, 14, 8], [302, 12, 7], [346, 12, 6]]) for (let i = 0; i < w; i += 3) p.disc(x + i, up(h - 3 - i % 2), 3, i % 2 ? 'oak' : 'oakD').rect(x + i - 1, up(3), 4, 3, 'oakD')
  for (const [x, h] of [[70, 14], [195, 15], [249, 14], [352, 13]]) { p.rect(x, up(h), 1, h, 'trunk'); for (const [dx, dy] of [[-4, 1], [-3, 0], [-2, -1], [-1, -1], [0, 0], [1, -1], [2, -1], [3, 0], [4, 1], [-2, 1], [2, 1]]) p.dot(x + dx, up(h) + dy, 'palmL') }
  // Welcome Center: stone tower between two wings, red canopy
  block(p, 14, 48, 15, 'stucco'); block(p, 14, 12, 16, 'st1', 'stuccoL'); block(p, 50, 12, 16, 'st1', 'stuccoL'); stones(p, 14, 12, 15); stones(p, 50, 12, 15)
  block(p, 31, 14, 20, 'st1', 'stuccoL'); stones(p, 31, 14, 19); p.rect(29, up(6), 18, 1, 'red').rect(36, up(5), 4, 5, 'black')
  // Bush Chapel: wide tiled roof, cupola
  block(p, 84, 36, 7, 'stucco'); for (let i = 0; i < 9; i++) p.rect(80 + i * 2, up(7 + i), 44 - i * 4, 1, i % 3 === 1 ? 'terraD' : 'terra')
  p.rect(98, up(18), 8, 3, 'stucco').rect(97, up(19), 10, 1, 'terraL').rect(99, up(20), 6, 1, 'terra').rect(98, up(6), 8, 6, 'black')
  // Buena Vida: three floors, two stone towers
  block(p, 138, 50, 17, 'stucco', 'terra'); for (const x of [147, 170]) { block(p, x, 8, 20, 'st1', 'stuccoL'); stones(p, x, 8, 19) }
  p.rect(159, up(5), 7, 5, 'black').rect(180, up(5), 5, 5, 'black')
  // Steelman Library: low, glass between two corner blocks
  block(p, 202, 42, 15, 'stuccoD', 'stucco'); block(p, 201, 7, 17, 'stucco', 'stuccoL'); block(p, 237, 7, 17, 'stucco', 'stuccoL'); p.rect(210, up(12), 9, 11, 'glass').rect(227, up(12), 9, 11, 'glass')
  // Student Union: brick bell tower, hipped roof
  block(p, 264, 36, 11, 'stucco'); for (let i = 0; i < 6; i++) p.rect(261 + i * 3, up(11 + i), 42 - i * 6, 1, i % 3 === 1 ? 'terraD' : 'terra')
  block(p, 257, 8, 18, 'rust'); p.rect(256, up(19), 10, 1, 'terraL').rect(258, up(20), 6, 1, 'terra')
  // Victory Field: arcades either side of the gate
  block(p, 312, 36, 11, 'stucco', 'stuccoL'); block(p, 324, 12, 19, 'stuccoL', 'stucco'); p.rect(327, up(20), 6, 1, 'stucco').rect(329, up(17), 2, 2, 'red')
  for (const x of [314, 319, 338, 343]) p.rect(x, up(7), 3, 7, 'glass').rect(x, up(9), 3, 1, 'red')
}
// The windows of each building, which light up as the flame comes over.
const WINDOWS = {
  welcome: p => { for (const x of [16, 21, 52, 57]) for (const h of [13, 7]) p.rect(x, up(h), 3, 4, 'lit'); p.rect(35, up(16), 6, 8, 'lit').rect(36, up(17), 4, 1, 'lit').rect(38, up(17), 1, 9, 'st1'); for (const x of [27, 47]) for (const h of [12, 8, 4]) p.rect(x, up(h), 2, 2, 'lit') },
  chapel: p => { p.rect(99, up(18), 2, 3, 'lit').rect(103, up(18), 2, 3, 'lit').rect(99, up(5), 6, 5, 'lit').rect(102, up(5), 1, 5, 'black'); for (const x of [88, 93, 109, 114]) p.rect(x, up(5), 2, 4, 'lit') },
  buenaVida: p => { for (const x of [140, 143, 157, 160, 163, 166, 180, 183]) for (const h of [15, 11, 7]) if (h > 7 || x < 157) p.rect(x, up(h), 2, 2, 'lit'); for (const x of [150, 173]) p.rect(x, up(17), 2, 12, 'lit'); p.rect(181, up(4), 3, 4, 'lit') },
  library: p => { for (const x of [210, 213, 216, 227, 230, 233]) for (const h of [12, 9, 6, 3]) if ((x + h) % 5) p.rect(x, up(h), 2, 2, 'lit'); p.rect(221, up(5), 4, 5, 'lit') },
  union: p => { p.rect(259, up(17), 4, 3, 'lit').rect(279, up(10), 8, 9, 'lit').rect(278, up(5), 10, 1, 'rust').rect(283, up(10), 1, 9, 'stucco'); for (const x of [268, 273, 291, 296]) for (const h of [9, 4]) p.rect(x, up(h), 2, 3, 'lit') },
  victory: p => { p.rect(326, up(10), 2, 10, 'lit').rect(329, up(12), 2, 12, 'lit').rect(332, up(10), 2, 10, 'lit') },
}

// ---------- blending ----------
/** How solid the skyline is at a pixel: it thins out toward both ends and down into the message box. */
const solid = (x, y) => Math.min(1, (Math.min(x, W - 1 - x) + 2) / 34, (H - y) / 5)
const LEVELS = 5
function faded(paint, strength) {
  const all = new Px(); paint(all)
  return Array.from({ length: LEVELS }, (_, i) => {
    const part = layer(p => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = all.get(x, y); if (c && Math.max(1, Math.round(solid(x, y) * LEVELS)) === i + 1) p.dot(x, y, c) } })
    return part && `<g opacity="${+(strength * (i + 1) / LEVELS).toFixed(2)}">${part}</g>`
  }).join('')
}

// ---------- the walk ----------
function stroll() {
  const keys = [], on = {}, off = {}
  let t = 0, x = 20, h = 16
  const put = () => keys.push([t, x, up(h)])
  const go = (to, at = h) => { t += Math.abs(to - x) / 13; x = to; h = at; put() }
  const wait = s => { t += s; put() }
  const jump = (to, at) => { const dur = 0.5 + Math.abs(to - x) / 45; keys.push(...hop(t, x, up(h), to, up(at), 3, dur).slice(1)); t += dur; x = to; h = at; wait(0.12) }
  put(); on.welcome = 0.3; wait(1.6)
  jump(38, 20); wait(1.4); jump(56, 16)
  on.chapel = t; jump(84, 9); go(94, 14); jump(102, 20); wait(1.6); jump(111, 14); go(120, 9)
  on.buenaVida = t; jump(142, 17); jump(151, 20); wait(0.8); jump(161, 17); go(165); jump(174, 20); jump(184, 17)
  on.library = t; jump(204, 17); jump(213, 15); go(231); wait(1.2); jump(240, 17)
  on.union = t; jump(261, 20); wait(0.8); jump(274, 15); go(282, 16); go(292, 13)
  on.victory = t; jump(316, 11); jump(330, 20); wait(2.6)
  // and home again, putting the lights out behind it
  jump(316, 11); off.victory = t + 0.4; jump(292, 13); go(282, 16); jump(261, 20); wait(0.8)
  jump(240, 17); off.union = t + 0.4; jump(231, 15); go(213); jump(204, 17)
  jump(184, 17); off.library = t + 0.4; jump(174, 20); jump(163, 17); jump(151, 20); wait(1.2); jump(141, 17)
  jump(120, 9); off.buenaVida = t + 0.4; go(111, 14); jump(102, 20); wait(1); jump(94, 14); go(84, 9)
  jump(56, 16); off.chapel = t + 0.4; jump(38, 20); wait(1); jump(20, 16); off.welcome = t + 0.4; wait(2.6)
  const T = Math.ceil(t); keys.push([T, x, up(h)])
  return { keys, on, off, T }
}

/** The second Ember first stands still at `x`, counting from `from`. */
export const standsAt = (x, from = 0) => { const { keys } = stroll(), i = keys.findIndex((k, j) => k[0] >= from && k[1] === x && keys[j + 1]?.[1] === x && keys[j + 1][0] - k[0] > 0.5); return +(keys[i][0] + 0.4).toFixed(2) }

/** `mode` fixes the colors to night or day; `auto` leaves the choice to whatever shows the picture. */
export function bar(mode = 'night') {
  return wide(W, () => {
    takeCues() // standsAt walks the route too, and its hops aren't this picture's
    const { keys, on, off, T } = stroll(), film = new Film(T)
    const spot = ([t, x, y]) => [t, x - (EMBER.w >> 1), y - EMBER.h]
    const f = film.frames(4, 0.88), k = film.route(keys.map(spot), spot(keys[0]).slice(1))
    const windows = Object.entries(WINDOWS).map(([name, paint]) => `<g class="${film.light(on[name], off[name], { soft: 0.6 })}">${faded(paint, 0.85)}</g>`).join('')
    const dark = Object.values(WINDOWS), body = faded(p => { skyline(p); const q = new Px(); dark.forEach(w => w(q)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (q.get(x, y) === 'lit') p.dot(x, y, 'glass') }, 0.72) +
      windows + `<g class="${k}">${emberFrames().map((a, i) => `<g class="${f[i]}">${a}</g>`).join('')}</g>`
    return picture(W, H, body, film, mode)
  })
}

/** Ember's head alone, burning on the spot: 20 pixels tall, one line of the chat's own text. */
export function flame() {
  return wide(9, () => {
    const film = new Film(4), f = film.frames(4, 0.64)
    const heads = TIPS.map(tip => layer(p => (tip + BODY).trimEnd().split('\n').forEach((row, y) => [...row].forEach((ch, x) => { if (INK[ch]) p.dot(x, y, INK[ch]) }))))
    return picture(9, 10, heads.map((a, i) => `<g class="${f[i]}">${a}</g>`).join(''), film, 'night')
  })
}

function picture(w, h, body, film, mode) {
  const names = Object.keys(PAL)
  const colors = [...new Set(body.match(/class="c[0-9a-z]+(?=[" ])/g).map(m => m.slice(7)))].map(c => { const [d, n] = PAL[names[parseInt(c.slice(1), 36)]]; return `.${c}{color:${mode === 'night' ? n : mode === 'day' || d === n ? d : `light-dark(${d},${n})`}}` }).join('')
  return noted(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * SCALE}" height="${h * SCALE}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges"><style>${mode === 'auto' ? 'svg{color-scheme:light dark}' : ''}path{fill:currentColor}.s{fill:none;stroke:currentColor}${colors}${film.css}</style>${body}</svg>`, film)
}
