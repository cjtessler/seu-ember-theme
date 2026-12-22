// The flame, and everything on campus that isn't a building.
import { G, W, H, layer, random } from './engine.mjs'

const INK = { r: 'fDeep', R: 'fRed', o: 'fOrg', y: 'fYel', w: 'fHot', k: 'fEye', p: 'pack', q: 'packL' }
const BODY = `
.rRRRooyyooRRRr.
.rRRooyyyyooRRr.
pqRooyyyyyyooRRr
pqRoyyykyykyoRRr
pqRoyyykyykyoRRr
pqRoyywwwwwyoRRr
.pRooywwkwwyoRr.
.rRRooywwwyoRRr.
..rRRooooooRRr..
...rrRRRRRRrr...`
const TIPS = [`
.........r......
........rr......
.......rRr......
......rRRr......
..r..rRRRRr..r..
..rr.rRoRRr.rr..
.rRRrRRooRRrRr..
.rRRRRooooRRRRr.`, `
................
.......r........
.......rr....r..
......rRRr..rr..
.r...rRRRr..rr..
.rr.rRRoRRrrRr..
.rRrRRooRRRRRr..
.rRRRRooooRRRRr.`, `
......r.........
......rr........
......rRr.......
.....rRRRr......
..r..rRRRRr.r...
.rr.rRRoRRr.rr..
.rRrRRooRRRrRRr.
.rRRRRooooRRRRr.`, `
................
.........r......
..r.....rRr.....
..rr...rRRr.....
..rr..rRRRr...r.
..rRrrRRoRRr.rr.
.rRRRRRooRRrrRr.
.rRRRRooooRRRRr.`]
const FEET = ['....rr....rr....', '.....rr..rr.....', '....rr....rr....', '...rr......rr...']

export const EMBER = { w: 16, h: 19 }
export function emberFrames() {
  return TIPS.map((tip, i) => layer(p => {
    const rows = (tip + BODY + '\n' + FEET[i]).trim().split('\n')
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (INK[ch]) p.dot(x, y, INK[ch]) }))
  }))
}
/** The flame as a reusable definition, with its halo. */
export function emberDef(film) {
  const f = film.frames(4, 0.88)
  const halo = layer(p => p.disc(32, 32, 26, 'glow1')) + layer(p => p.disc(32, 32, 18, 'glow2'))
  return `<defs><g id="e"><g transform="translate(-24,-22)">${halo}</g>${emberFrames().map((a, i) => `<g class="${f[i]}">${a}</g>`).join('')}</g></defs>`
}
/** One flame on a route. Keys are where its feet stand. */
export function ember(film, keys, rest, flip) {
  const up = ([t, x, y, o = 1]) => [t, x - 8, y - EMBER.h, o]
  const k = film.route(keys.map(up), rest ? up([0, ...rest]).slice(1) : undefined)
  return `<g class="${k}">${flip ? '<g transform="translate(16,0) scale(-1,1)"><use href="#e"/></g>' : '<use href="#e"/>'}</g>`
}

export function sky(film, bands, { sun, stars = 40, seed = 3, clouds = [] } = {}) {
  let s = ''
  bands.forEach(([y, day, dusk], i) => {
    const end = bands[i + 1]?.[0] ?? G
    s += `<rect style="fill:light-dark(${day},${dusk})" x="0" y="${y}" width="${W}" height="${end - y + 1}"/>`
    if (i) for (const [dy, off] of [[-1, 0], [-2, 1], [-4, 0]]) {
      s += `<path style="stroke:light-dark(${day},${dusk})" fill="none" stroke-dasharray="${dy === -4 ? '1 3' : '1 1'}" stroke-dashoffset="${off}" d="M0 ${y + dy + 0.5}h${W}"/>`
    }
  })
  const rnd = random(seed)
  s += layer(p => { for (let i = 0; i < stars; i++) p.dot(rnd() * W, rnd() * 85, 'star') })
  s += [0, 1].map(j => `<g class="${film.glimmer(5 + j * 2, 0.2, 1, j * 2)}">${layer(p => { for (let i = 0; i < 5; i++) { const x = rnd() * W | 0, y = rnd() * 70 | 0; p.dot(x, y, 'star').dot(x - 1, y, 'star').dot(x + 1, y, 'star').dot(x, y - 1, 'star').dot(x, y + 1, 'star') } })}</g>`).join('')
  if (sun) s += layer(p => { p.disc(sun[0], sun[1], sun[2] ?? 11, 'sunD').disc(sun[0] - 1, sun[1] - 1, (sun[2] ?? 11) - 2, 'sun') })
  clouds.forEach(([x, y, size, sec]) => {
    s += `<g class="${film.drift(sec, -90, W + 10, x)}">${layer(p => cloud(p, 4, y, size))}</g>`
  })
  return s
}
function cloud(p, x, y, n) {
  const b = [[0, 8, 14], [7, 4, 18], [14, 0, 14], [22, 3, 20], [36, 6, 14]].slice(0, n)
  b.forEach(([dx, dy, w]) => p.rect(x + dx, y + dy, w, 12 - dy, 'cloud'))
  const [lx, , lw] = b[b.length - 1]
  p.rect(x + 3, y + 10, lx + lw - 6, 2, 'cloudD')
}
export function treeline(p, seed, base = G - 14, tall = 14) {
  const rnd = random(seed)
  for (const [c, lift] of [['far', 6], ['farD', 0]]) {
    let x = -6
    while (x < W + 8) { const r = 6 + rnd() * 7; p.disc(Math.round(x), Math.round(base - lift + rnd() * 6 - tall / 3), Math.round(r), c); x += r * 1.1 }
    p.rect(0, base - lift + 3, W, G - base + lift - 3, c)
  }
}
export function lake(p, x0, x1, y) {
  p.rect(x0, y, x1 - x0, G - y, 'water')
  p.rect(x0, y, x1 - x0, 1, 'waterL')
  for (let i = 0; i < 9; i++) p.rect(x0 + ((i * 37) % (x1 - x0 - 10)), y + 3 + (i * 5) % (G - y - 4), 8, 1, i % 2 ? 'waterL' : 'waterD')
}
export function ground(p, seed = 5) {
  p.rect(0, G, W, 1, 'curb').rect(0, G + 1, W, 13, 'path').rect(0, G + 14, W, 1, 'pathD').rect(0, G + 15, W, 1, 'curb')
  for (let r = 0; r < 3; r++) for (let x = (r % 2) * 9; x < W; x += 18) p.rect(x, G + 1 + r * 4, 1, 4, 'pathD')
  for (let r = 1; r < 3; r++) p.rect(0, G + 1 + r * 4, W, 1, 'pathD')
  p.rect(0, G + 16, W, 14, 'grass').rect(0, G + 30, W, H - G - 30, 'lawn2')
  const rnd = random(seed)
  for (let i = 0; i < 70; i++) { const x = rnd() * W | 0, y = G + 18 + rnd() * 40 | 0; p.rect(x, y, 3, 1, 'grassD').dot(x + 1, y - 1, i % 3 ? 'grassD' : 'grassL') }
}
export function bush(p, x, y, w, flowers) {
  for (let i = 0; i < w; i += 5) p.disc(x + i + 2, y - 4 - (i % 3), 4, 'oak')
  p.rect(x, y - 4, w, 4, 'oakD')
  for (let i = 0; i < w; i += 3) p.dot(x + i + 1, y - 7 + (i * 7) % 5, flowers ? (i % 2 ? 'pink' : 'pinkL') : 'oakL')
  if (flowers) for (let i = 0; i < w; i += 2) p.dot(x + i, y - 5 + (i * 5) % 4, 'pink')
}
export function lamp(p, x, y) {
  p.rect(x, y - 34, 2, 34, 'iron').rect(x - 1, y - 2, 4, 2, 'iron').rect(x - 2, y - 41, 6, 1, 'iron').rect(x - 1, y - 40, 4, 5, 'lit').rect(x, y - 39, 2, 3, 'litL').rect(x - 2, y - 35, 6, 1, 'iron').rect(x, y - 43, 2, 2, 'iron')
}
export const lampGlow = (x, y) => layer(p => p.disc(x + 1, y - 38, 12, 'glow1'))
/** A palm: a still trunk and a crown that sways. */
export function palm(film, x, y, h, delay = 0) {
  const trunk = layer(p => {
    for (let j = 0; j < h; j++) {
      const lean = Math.round(Math.sin(j / h * 1.4) * 4), w = j < 4 ? 5 : 3
      p.rect(x + lean - (w >> 1), y - j - 1, w, 1, j % 4 === 0 ? 'trunkD' : 'trunk')
    }
  })
  const cx = x + 4, cy = y - h
  const crown = lean => layer(p => {
    const fronds = [[-1, 1.15, 0.055, 17], [1, 1.15, 0.055, 17], [-1, 0.45, 0.045, 18], [1, 0.45, 0.045, 18], [-1, -0.25, 0.06, 13], [1, -0.25, 0.06, 13], [-0.35, 1.4, 0.07, 14], [0.35, 1.4, 0.07, 14]]
    fronds.forEach(([dx, rise, fall, n], f) => {
      for (let i = 0; i < n; i++) {
        // wind pushes each frond over: more at the tip, and the windward side lifts
        const px = Math.round(cx + dx * i + lean * i * 0.16), py = Math.round(cy - rise * i + fall * i * i + lean * dx * i * 0.09)
        p.dot(px, py, 'palmL')
        const leaf = i < 3 ? 1 : i > n - 4 ? 2 : 4
        if ((i + f) % 3) p.rect(px, py + 1, 1, leaf, 'palm')
      }
    })
    p.rect(cx - 2, cy, 4, 3, 'trunkD')
  })
  const c = film.rock(5.2, delay)
  return `${trunk}${[-1, 0.4, 1.8].map((lean, i) => `<g class="${c[i]}">${crown(lean)}</g>`).join('')}`
}
/** A live oak hung with moss: the trunk stands, and the canopy moves in three layers. */
export function oak(film, x, y, seed = 2) {
  const rnd = random(seed)
  const blobs = [[-26, -38, 11], [-12, -46, 14], [6, -50, 15], [22, -42, 12], [32, -36, 8], [-2, -38, 12]]
  const trunk = layer(p => {
    p.rect(x - 3, y - 34, 7, 34, 'trunk').rect(x - 5, y - 2, 11, 2, 'trunkD').rect(x - 3, y - 34, 2, 34, 'trunkD')
    for (let i = 0; i < 14; i++) p.rect(x - 3 - i, y - 30 - (i >> 1), 2, 4, 'trunkD').rect(x + 3 + i, y - 28 - (i >> 1), 2, 4, 'trunk')
  })
  const back = layer(p => blobs.forEach(([dx, dy, r]) => p.disc(x + dx, y + dy, r, 'oakD')))
  const front = layer(p => {
    blobs.forEach(([dx, dy, r]) => p.disc(x + dx - 1, y + dy - 2, r - 2, 'oak'))
    blobs.forEach(([dx, dy, r]) => { for (let i = 0; i < r; i++) p.rect(x + dx - r + 3 + rnd() * r * 1.4, y + dy - r + 3 + rnd() * r, 3, 1, 'oakL') })
  })
  const moss = [0, 1].map(k => layer(p => { for (let i = k; i < 13; i += 2) { const mx = x - 32 + i * 5.4 | 0; p.rect(mx, y - 32 + (i % 3), 1, 4 + rnd() * 9 | 0, 'moss') } }))
  return `${trunk}<g class="${film.sway(6.4, 1, 0, seed)}">${back}</g><g class="${film.sway(4.6, 2, 0, seed + 1)}">${moss[0]}</g><g class="${film.sway(5.4, -2, 0, seed)}">${moss[1]}</g><g class="${film.sway(6.4, 2, 1, seed + 0.8)}">${front}</g>`
}
export function bench(p, x, y) { p.rect(x, y - 7, 20, 2, 'brown').rect(x, y - 11, 20, 2, 'brown').rect(x + 2, y - 11, 1, 11, 'iron').rect(x + 17, y - 11, 1, 11, 'iron') }
const WINGS = [[[-3, -2], [-2, -1], [-1, 0], [0, 1], [1, 0], [2, -1], [3, -2]], [[-3, 0], [-2, 0], [-1, 0], [0, 1], [1, 0], [2, 0], [3, 0]], [[-3, 2], [-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1], [3, 2]], [[-3, 0], [-2, 0], [-1, 0], [0, 1], [1, 0], [2, 0], [3, 0]]]
/** A flock crossing the sky, `dir` 1 or -1: wings beat, birds bob out of step, the flock rises and dips. */
export function birds(film, y, sec, at, dir = 1, flock = [[0, 0], [-11, 5], [-12, -5], [-23, 9], [-25, -8]]) {
  const across = dir > 0 ? film.drift(sec, -30, W + 40, at) : film.drift(sec, W + 30, -40, at)
  const beats = [film.frames(4, 1.0), film.frames(4, 1.24)]
  const groups = beats.map((f, g) => {
    const mine = flock.filter((_, i) => i % 2 === g)
    const frames = WINGS.map((wing, k) => `<g class="${f[k]}">${layer(p => mine.forEach(([bx, by]) => wing.forEach(([wx, wy]) => p.dot(40 + bx * dir + wx, 20 + by + wy, 'bird'))))}</g>`).join('')
    return `<g class="${film.sway(3.4 + g, 0, 3, g * 1.3)}">${frames}</g>`
  }).join('')
  return `<g transform="translate(-40,${y - 20})"><g class="${across}"><g class="${film.sway(11, 0, 9, 2)}">${groups}</g></g></g>`
}
/** The bonfire: `n` frames of flame `w` wide and `h` tall standing on (x, y). */
export function blaze(x, y, w, h, frame, n) {
  const ph = frame / n * Math.PI * 2
  return layer(p => {
    for (const [c, sw, sh] of [['fDeep', 1, 1], ['fRed', 0.93, 0.93], ['fOrg', 0.74, 0.72], ['fYel', 0.52, 0.5], ['fHot', 0.3, 0.27]]) {
      const half = w * sw / 2
      for (let i = -Math.round(half); i <= half; i++) {
        const u = i / half
        const tongue = 0.78 + 0.14 * Math.sin(u * 7 + ph) + 0.08 * Math.sin(u * 15 - ph)
        const tall = Math.round(h * sh * Math.max(0, 1 - Math.abs(u) ** 2.3) * tongue), foot = Math.round(3 * u * u)
        if (tall > 0) p.rect(x + i, y - tall - foot, 1, tall, c)
      }
    }
    // licks that break away
    if (frame % 2 === 0) p.rect(x - 9, y - h * 0.86, 2, 4, 'fRed').rect(x + 13, y - h * 0.72, 2, 3, 'fOrg')
    else p.rect(x - 7, y - h * 0.95, 2, 3, 'fOrg').rect(x + 12, y - h * 0.82, 2, 4, 'fRed')
  })
}
/** A soft round light: rows end in turn a little short, so the edge frays. */
export function haze(p, cx, cy, r, c) {
  for (let j = -r; j <= r; j++) {
    const half = Math.round(Math.sqrt(r * r - j * j)) - [0, 5, 2, 7][((j % 4) + 4) % 4]
    if (half > 0) p.rect(cx - half, cy + j, half * 2, 1, c)
  }
}
