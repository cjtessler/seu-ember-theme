// One long scene: the bonfire and all six buildings on a single walk, with a camera that follows the flame.
// The world repeats its first window at the far end, so the loop has no seam.
import { G, H, cls, cue, Film, Px, layer, hop, wide, svgDoc, random } from './engine.mjs'
import { sky, bush, palm, oak, birds, ember, emberDef, lampGlow } from './props.mjs'
import { KIT, GLOW, SKIES, FLOOR, campArt, flagArt, steamArt, waterArt } from './scenes.mjs'

const VIEW = 384
/** Where the second bonfire stands: one lap of the campus. */
export const LAP = 2268
const AT = { welcome: 222, chapel: 462, buenaVida: 806, library: 1087, union: 1448, victory: 1802 }

/** The flame's route as moves. `pace` stretches the walking and the pauses, not the jumps. */
function route(pace) {
  const keys = [[0, 118, G + 9, 0]]
  let t = 1.5, x = 118, y = G + 9
  const marks = {}
  const add = (k, o = 1) => keys.push([...k.slice(0, 3), o])
  const r = {
    marks,
    show() { add([t, x, y]); return r },
    wait(s) { t += s * pace; add([t, x, y]); return r },
    go(to, h = y) { t += Math.abs(to - x) / 34 * pace; x = to; y = h; add([t, x, y]); return r },
    jump(to, h, up = 9) {
      const dur = 0.55 + Math.hypot(to - x, h - y) / 95 + up / 60
      hop(t, x, y, to, h, up, dur).slice(1).forEach(k => add(k))
      t += dur; x = to; y = h; add([t + 0.12, x, y]); t += 0.12; return r
    },
    mark(name) { marks[name] = t; return r },
    hide() { t += 0.1; add([t, x, y], 0); return r },
    end(s) { t += s; keys.push([t, x, y, 0]); return { keys, marks, T: Math.ceil(t) } },
  }
  return r
}
function tour(pace) {
  const roof = { sign: G - 17 }
  return route(pace).show().jump(168, G + 5, 58).wait(1.4).jump(200, FLOOR, 8).go(256)
    .jump(292, roof.sign, 9).wait(0.5).mark('welcome').jump(338, FLOOR, 8).go(350)
    .jump(384, G - 84, 12).jump(418, G - 78, 7).jump(458, G - 99, 10).wait(1.2).jump(498, G - 78, 6).jump(531, G - 84, 7).jump(578, FLOOR, 8).go(604)
    .mark('chapel').jump(634, G - 50, 9).jump(668, G - 67, 8).jump(711, G - 100, 10).wait(1.6).jump(732, G - 65, 5).jump(768, G - 48, 6).jump(802, FLOOR, 6).go(832)
    .jump(854, G - 13, 9).jump(904, G - 13, 34).jump(926, FLOOR, 7).mark('buenaVida').jump(944, G - 100, 9).jump(974, G - 110, 8).wait(1).jump(1019, G - 94, 9).go(1036).jump(1064, G - 110, 9).wait(0.6).jump(1096, G - 101, 6).go(1140).jump(1186, FLOOR, 8).go(1204)
    .mark('library').jump(1226, G - 76, 9).jump(1262, G - 70, 7).go(1290).wait(0.8).go(1378).jump(1412, G - 76, 8).jump(1452, FLOOR, 7).go(1472)
    .jump(1494, G - 46, 10).jump(1554, G - 46, 24).mark('union').jump(1627, G - 106, 12).wait(1).jump(1664, G - 82, 6).jump(1696, G - 100, 10).jump(1738, G - 82, 7).jump(1788, FLOOR, 8).go(1846)
    .mark('victory').jump(1884, G - 63, 10).go(1926).jump(1950, G - 87, 8).jump(2002, G - 101, 14).jump(2002, G - 101, 16).wait(1.4).jump(2054, G - 87, 7).jump(2086, G - 63, 7).go(2118).jump(2162, FLOOR, 8)
    .go(LAP + 30).jump(LAP + 54, G + 5, 8).wait(0.5).jump(LAP + 118, G + 1, 56).mark('home').hide().end(3.4)
}
/** Camera keys: keeps the flame a little left of center, and only ever moves forward. */
function camera({ keys, T }) {
  const at = t => { let i = keys.findIndex(k => k[0] >= t); if (i <= 0) return keys[i < 0 ? keys.length - 1 : 0][1]; const [t0, x0] = keys[i - 1], [t1, x1] = keys[i]; return t1 === t0 ? x1 : x0 + (x1 - x0) * (t - t0) / (t1 - t0) }
  const out = [[0, 0]], step = T / 38
  let cam = 0
  for (let t = step; t < T - 3; t += step) {
    let sum = 0
    for (let k = -4; k <= 4; k++) sum += at(Math.max(0, Math.min(T, t + k * step * 0.45)))
    cam = Math.max(cam, Math.min(LAP, Math.round(sum / 9 - 158)))
    out.push([t, cam])
  }
  out.push([T - 1.6, LAP], [T, LAP])
  return out
}

export function campus({ pace = 2 } = {}) {
  const path = tour(pace), film = new Film(path.T), { marks, T } = path
  cue('bell', marks.chapel); cue('flare', marks.home)
  const cam = camera(path), k = film.id(), far = film.id()
  const shift = (name, scale) => cam.map(([t, x], i) => {
    const n = Math.max(1, Math.round(((cam[i + 1]?.[1] ?? x) - x) * scale))
    return `${+(t / T * 100).toFixed(2)}%{transform:translate(${-Math.round(x * scale)}px,0);animation-timing-function:steps(${n},end)}`
  }).join('')
  // the tree line passes at a third of the speed and repeats exactly once a lap
  const FAR = LAP / 3
  film.css += `@keyframes ${k}{${shift(k, 1)}}.${k}{will-change:transform;animation:${k} ${T}s infinite}@keyframes ${far}{${shift(far, 1 / 3)}}.${far}{will-change:transform;animation:${far} ${T}s infinite}`

  const trees = wide(FAR + VIEW, () => layer(p => {
    const wave = (x, a, b, c) => { const u = x / FAR * Math.PI * 2; return Math.sin(u * a) * 3 + Math.sin(u * b + 1) * 2.4 + Math.abs(Math.sin(u * c)) * 5 }
    for (let x = 0; x < FAR + VIEW; x += 4) {
      const back = Math.round(G - 25 - wave(x, 7, 17, 23)), front = Math.round(G - 17 - wave(x + 90, 5, 13, 29))
      p.rect(x, back, 4, G - back, 'far').rect(x, front, 4, G - front, 'farD')
    }
  }))

  const END = LAP + VIEW
  const world = wide(END, () => {
    const p = new Px()
    // lawn, walk and the lake behind the fire pit
    p.rect(0, G + 16, END, 14, 'grass').rect(0, G + 30, END, H - G - 30, 'lawn2')
    const rnd = random(77)
    for (let i = 0; i < 170; i++) p.rect(rnd() * LAP | 0, G + 19 + (rnd() * 40 | 0), 3, 1, i % 4 ? 'grassD' : 'grassL')
    p.rect(0, G, END, 1, 'curb').rect(0, G + 1, END, 13, 'path').rect(0, G + 14, END, 1, 'pathD').rect(0, G + 15, END, 1, 'curb')
    for (let r = 1; r < 3; r++) p.rect(0, G + 1 + r * 4, END, 1, 'pathD')
    // the bank by the lake: grass runs up to the water, and the walk begins past the last log
    p.rect(0, G - 26, 226, 24, 'water').rect(0, G - 26, 226, 1, 'waterD')
    for (let i = 0; i < 16; i++) p.rect((i * 71) % 214, G - 23 + (i * 7) % 18, 6 + i % 7, 1, i % 3 ? 'waterD' : 'waterL')
    // the shore curves round to meet the walk
    for (let x = 0; x < 250; x++) {
      const rise = x < 176 ? 0 : Math.round(23 * ((x - 176) / 50) ** 2), y = Math.max(G - 26, G - 3 - rise)
      if (x < 226) p.rect(x, y, 1, G + 30 - y, 'grass').dot(x, y, 'grassL')
      else p.rect(x, G - 26 + Math.min(26, Math.round((x - 226) * 1.1)), 1, Math.max(0, 26 - Math.round((x - 226) * 1.1)) + (x < 240 ? 30 : 0), 'grass')
    }
    for (let i = 0; i < 26; i++) p.rect(rnd() * 222 | 0, G + (rnd() * 28 | 0), 3, 1, 'grassD')
    // the walk begins and ends on uneven pavers
    for (let r = 0; r < 4; r++) p.rect(232, G + r * 4, [14, 5, 11, 2][r], 4, 'grass').rect(LAP - 78 + [0, 7, 3, 9][r], G + r * 4, 90, 4, 'grass')
    // and the far shore of the same lake, for the way home
    for (let x = LAP - 84; x < LAP; x++) {
      const u = (LAP - x) / 60, y = u > 1 ? G - Math.max(0, Math.round(26 - (u - 1) * 65)) : Math.max(G - 26, G - 3 - Math.round(23 * u ** 2.4))
      if (u <= 1) p.rect(x, G - 26, 1, 26, 'water').rect(x, G - 26, 1, 1, 'waterD')
      if (y < G || x > LAP - 66) p.rect(x, y, 1, G + 16 - y, 'grass').dot(x, y, u <= 1 ? 'grassL' : 'grass')
    }
    for (const x of [6, 12, 72, 79]) p.rect(x, G - 15 - x % 5, 1, 13, 'palm').rect(x + 1, G - 17 - x % 5, 1, 5, 'log')
    for (const [name, ox] of Object.entries(AT)) p.blit(KIT[name], ox)
    bush(p, 1158, G, 18); bush(p, 582, G, 14, true); bush(p, 1806, G, 22, true)
    // two columns of overlap, so no hairline shows where the lap joins
    for (let y = 0; y < H; y++) for (let x = 0; x < 2; x++) p.dot(LAP + x, y, p.get(x, y))
    return p
  })
  const slice = (a, b, ox = 0) => wide(END, () => { const q = new Px(); return q.blit(world, ox, a, b).svg() })
  const lit = (name, on) => `<g class="${film.light(on, T - 5, { soft: 1.4 })}"><g transform="translate(${AT[name]},0)">${layer(GLOW[name])}</g></g>`
  const camp = campArt(film)
  const defs = `<defs><g id="o">${oak(film, 60, G + 1, 4)}</g><g id="p">${palm(film, 40, G + 17, 78, 1)}</g><g id="l">${lampGlow(20, G)}</g></defs>`
  const put = (id, list, home) => list.map(x => `<use href="#${id}" x="${x - home}"/>`).join('')
  // the first window of the world, shown again at the end of the lap
  const start = `<g id="a">${slice(0, VIEW)}<g class="${film.glimmer(3.8, 0.7, 1)}">${camp.halo[0]}</g><g class="${film.glimmer(5.1, 0.6, 1, 1)}">${camp.halo[1]}${camp.pool}</g>${camp.wire}${camp.bulbs}${camp.camp}${camp.roast}${camp.fire}${camp.wood}${camp.sparks}${put('p', [22, 356], 40)}${put('l', [344], 20)}</g>`
  // the walk's paving joints, as three dashed strokes
  const joints = [0, 1, 2].map(r => `<path class="${cls('pathD')} s" stroke-width="3" stroke-dasharray="1 17" d="M${252 + (r % 2) * 9} ${G + 3.5 + r * 4}H${LAP - 82}"/>`).join('')
  const rest = slice(VIEW - 2, LAP + 2) + joints
  const move = (ox, art) => `<g transform="translate(${ox},0)">${art}</g>`
  const body = `${defs}${emberDef(film)}${birds(film, 34, 46, 250)}<g class="${far}">${trees}</g><g class="${k}">${put('o', [590, 1184, 1452, 1826], 60)}${rest}${start}<use href="#a" x="${LAP}"/>` +
    move(AT.buenaVida, waterArt(film)) + move(AT.union, steamArt(film)) + move(AT.victory, flagArt(film)) +
    lit('welcome', marks.welcome) + lit('chapel', marks.chapel) + lit('buenaVida', marks.buenaVida) + lit('library', marks.library) + lit('union', marks.union) + lit('victory', marks.victory) +
    put('l', [572, 598, 804, 1195, 1439, 1794], 20) + ember(film, path.keys, [168, G + 5]) + put('p', [820, 1176, 1470, 1586, 1842], 40) + '</g>'
  const top = sky(film, SKIES.bonfire, { sun: [318, 34, 12], stars: 70, seed: 11, clouds: [[180, 16, 5, 280], [20, 40, 3, 340]] })
  return { svg: svgDoc({ film, sky: top, body }), T, marks }
}
