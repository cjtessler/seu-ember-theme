// Six stops on the flame's walk across campus.
import { G, W, H, Film, Px, cue, layer, svgDoc, hop } from './engine.mjs'
import { sky, treeline, lake, ground, bush, lamp, lampGlow, palm, oak, bench, birds, ember, emberDef, blaze, haze } from './props.mjs'

export const FLOOR = G + 9 // where the flame's feet land on the walk
const box = (p, x, y, w, h, c = 'lit') => p.rect(x, y, w, h, c)
export const glassWin = (p, x, y, w, h, f = 'stuccoL') => { p.rect(x - 1, y - 1, w + 2, h + 2, f).rect(x, y, w, h, 'glass'); p.rect(x + 1, y + 1, 1, Math.min(3, h - 2), 'glassL') }
/** Warm light in a set of panes, with the glazing bars left dark. */
const panes = (film, a, z, list, opt) => `<g class="${film.light(a, z, opt)}">${layer(p => list.forEach(r => box(p, ...r)))}</g>`

/** Each building on its own, without ground or sky, for the long scene. */
export const KIT = {}
/** Each building with its lights on: what to paint over it. */
export const GLOW = {}
export const SKIES = {
  dawn: [[0, '#a9cfe6', '#1b1f2b'], [48, '#c0dbea', '#242636'], [88, '#dce4e4', '#3a2e40'], [120, '#f3dfcd', '#573844'], [146, '#f8d2b4', '#744440']],
  morning: [[0, '#93c6e4', '#181c28'], [52, '#aed4ea', '#202537'], [96, '#cbe3f0', '#2d2f45'], [134, '#e4f0f6', '#40384f']],
  noon: [[0, '#84bde0', '#161a25'], [50, '#9dcbe7', '#1c2132'], [94, '#bcdcef', '#262b40'], [134, '#dcedf6', '#333650']],
  afternoon: [[0, '#8fc0dd', '#191c28'], [50, '#abd0e5', '#222538'], [94, '#cfdfe4', '#302f45'], [134, '#ede4d3', '#46394f']],
  golden: [[0, '#9fc3da', '#1b1d29'], [46, '#c2d3da', '#282739'], [88, '#e8d8c0', '#412f42'], [120, '#f6cd9c', '#643c44'], [148, '#f5b983', '#84493f']],
  bonfire: [[0, '#96bdd6', '#10131d'], [44, '#bccfd8', '#161927'], [86, '#e6d3bd', '#212236'], [116, '#f4c08f', '#382a3f']],
  night: [[0, '#8db7d8', '#141722'], [50, '#b3c8da', '#1a1d2c'], [92, '#dccdc8', '#24253a'], [132, '#f0bfa0', '#352d44']],
}

export function flagArt(film) {
  const f = film.frames(2, 1.4)
  const flags = f.map((c, i) => `<g class="${c}">${layer(p => { for (const x of [148, 251, 102, 298]) { const y = x > 140 && x < 260 ? G - 87 : G - 63; p.rect(x, y - 17, 1, 17, 'iron'); for (let k = 0; k < 12; k++) p.rect(x + 1 + k, y - 17 + Math.round(Math.sin((k + i * 3) / 2) * 1), 1, 7 - (k >> 2), k % 6 < 5 ? 'red' : 'redD') } })}</g>`).join('')
  return flags
}
export function steamArt(film) {
  const steam = [44, 104].flatMap(x => [0, 1, 2].map(i => `<g class="${film.rise(4.8, 14, i - 1, i * 1.6, 0.9)}">${layer(p => p.rect(x + 8, G - 18, 1, 2, 'steam').dot(x + 9, G - 20, 'steam').dot(x + 8, G - 21, 'steam'))}</g>`)).join('')
  return steam
}
export function waterArt(film) {
  const f = film.frames(3, 0.9)
  const water = f.map((c, i) => `<g class="${c}">${layer(p => {
    for (const s of [-1, 1]) for (let k = 0; k < 11; k++) if ((k + i) % 3) p.dot(73 + s * (13 + Math.round(k * 0.7)), G - 25 + k, k % 2 ? 'waterL' : 'water')
    for (let x = 44; x < 102; x += 9) p.rect(x + i * 3, G - 13, 4, 1, 'water')
  })}</g>`).join('')
  return water
}
/** The fire pit and everything around it. */
export function campArt(film) {
  const fx = 118, fy = G + 15
  // light pooled on the grass, in rings with ragged edges
  const pool = layer(p => {
    for (const [rx, ry, c] of [[92, 23, 'warm'], [62, 15, 'warm2']]) for (let j = -ry; j <= ry; j++) {
      const half = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2)) - (j & 1) * 3
      if (fy + j > G - 3 && half > 0) p.rect(fx - half, fy + j, half * 2, 1, c)
    }
  })
  const halo = [layer(p => haze(p, fx, fy - 30, 76, 'warm')), layer(p => haze(p, fx, fy - 26, 50, 'warm2'))]
  const camp = layer(p => {
    for (const [x, w] of [[34, 38], [166, 40]]) {
      p.rect(x, fy - 10, w, 9, 'log').rect(x, fy - 10, w, 2, 'logL').rect(x, fy - 3, w, 2, 'logD').rect(x + w - 4, fy - 10, 5, 9, 'logL').rect(x + w - 2, fy - 7, 2, 3, 'logD')
      for (let i = 4; i < w - 8; i += 9) p.rect(x + i, fy - 6, 5, 1, 'logD')
      p.rect(x + 4, fy - 1, 4, 2, 'logD').rect(x + w - 10, fy - 1, 4, 2, 'logD')
    }
    // a guitar against the left log
    p.disc(44, fy - 7, 5, 'terra').disc(47, fy - 14, 4, 'terra').disc(45, fy - 9, 1, 'black'); for (let i = 0; i < 13; i++) p.rect(49 + (i >> 1), fy - 18 - i, 2, 1, 'brown'); p.rect(54, fy - 33, 4, 3, 'maroon')
  })
  const wood = layer(p => {
    for (let i = 0; i < 26; i++) p.rect(fx - 25 + i, fy - 1 - Math.round(i * 0.4), 4, 5, i % 5 ? 'log' : 'logD').rect(fx + 21 - i, fy - 1 - Math.round(i * 0.4), 4, 5, i % 6 ? 'logD' : 'log')
    p.rect(fx - 22, fy + 1, 44, 5, 'log').rect(fx - 22, fy + 1, 44, 1, 'fOrg').rect(fx - 24, fy + 1, 4, 5, 'logL').rect(fx + 20, fy + 1, 4, 5, 'logL')
    for (let i = -5; i <= 5; i++) { const x = fx + i * 6 - 3, y = fy + 8 - Math.round(Math.abs(i) ** 1.6 * 0.35); p.rect(x, y - 4, 6, 5, i % 2 ? 'st2' : 'st1').rect(x + 1, y - 4, 4, 1, 'st3').rect(x, y + 1, 6, 1, 'ash') }
  })
  const f = film.frames(4, 1.6)
  const fire = f.map((c, i) => `<g class="${c}">${blaze(fx, fy + 1, 46, 72, i, 4)}</g>`).join('')
  // marshmallows on sticks
  const roast = layer(p => { for (let i = 0; i < 22; i++) p.dot(fx + 28 + i, fy - 16 + Math.round(i * 0.35), 'logL'); p.rect(fx + 25, fy - 19, 5, 5, 'page').rect(fx + 25, fy - 15, 5, 1, 'logL') })
  // string lights from palm to post
  const cord = x => G - 58 + Math.round(Math.sin((x - 26) / 152 * Math.PI) * 13)
  const wire = layer(p => { for (let x = 26; x <= 178; x++) p.dot(x, cord(x), 'iron'); p.rect(178, G - 62, 3, 74, 'logD').rect(177, G - 63, 5, 2, 'log') })
  const bulbs = [0, 1].map(k => `<g class="${film.glimmer(5 + k * 1.6, 0.45, 1, k * 2)}">${layer(p => { for (let i = k; i < 12; i += 2) { const x = 32 + i * 13; p.rect(x, cord(x) + 1, 1, 1, 'iron').rect(x - 1, cord(x) + 2, 3, 3, 'lit').dot(x, cord(x) + 3, 'litL') } })}</g>`).join('')
  const sparks = [-14, -8, -3, 3, 7, 12, -11, 9, 0, -5].map((x, i) => `<g class="${film.rise(5 + (i % 4), 58 + (i * 17) % 34, (i % 2 ? 1 : -1) * (5 + i * 2), i * 0.9)}">${layer(p => p.rect(fx + x, fy - 58, i % 3 ? 1 : 2, 2, i % 2 ? 'ember' : 'fYel'))}</g>`).join('')
  return { pool, halo, camp, wood, fire, roast, wire, bulbs, sparks }
}
function bonfire() {
  const film = new Film(42), fx = 118, fy = G + 15, shore = G - 28
  const lights = []
  const still = layer(p => {
    treeline(p, 41, shore, 12)
    // campus across the water: Buena Vida's towers and the chapel
    p.rect(258, shore - 26, 96, 28, 'sil').rect(254, shore - 28, 104, 3, 'silL')
    for (const x of [272, 316]) p.rect(x, shore - 35, 11, 37, 'silL').rect(x - 1, shore - 37, 13, 2, 'sil')
    for (let r = 0; r < 3; r++) for (const x of [262, 287, 295, 303, 331, 339, 347]) if ((x + r * 3) % 4) lights.push([x, shore - 22 + r * 7, 3, 2])
    p.trap(212, 216, shore - 24, 186, 242, shore - 9, 'silL').rect(192, shore - 9, 44, 11, 'sil').rect(209, shore - 31, 10, 7, 'sil').trap(213, 215, shore - 35, 206, 222, shore - 31, 'silL').rect(213, shore - 42, 1, 7, 'silL').rect(211, shore - 40, 5, 1, 'silL')
    lights.push([211, shore - 29, 2, 4], [215, shore - 29, 2, 4], [212, shore - 5, 4, 6], [198, shore - 5, 2, 4], [228, shore - 5, 2, 4])
    // Lake Bonny
    p.rect(0, shore + 1, W, 26, 'water').rect(0, shore + 1, W, 1, 'waterD')
    for (let i = 0; i < 26; i++) p.rect((i * 71) % W, shore + 4 + (i * 7) % 21, 6 + i % 7, 1, i % 3 ? 'waterD' : 'waterL')
    // the bank
    for (let x = 0; x < W; x++) { const y = G - 4 + Math.round(Math.sin(x / 23) * 1.5 + Math.sin(x / 9)); p.rect(x, y, 1, H - y, 'grass').dot(x, y, 'grassL') }
    p.rect(0, G + 34, W, H - G - 34, 'lawn2')
    for (let i = 0; i < 80; i++) { const x = (i * 97) % W, y = G + 3 + (i * 31) % 54; p.rect(x, y, 3, 1, 'grassD').dot(x + 1, y - 1, i % 3 ? 'grassD' : 'grassL') }
    for (const x of [236, 243, 249, 352, 358, 6, 12]) { p.rect(x, G - 13 - x % 5, 1, 13, 'palm').rect(x + 1, G - 15 - x % 5, 1, 5, 'log') }
  })
  const { pool, halo, camp, wood, fire, roast, wire, bulbs, sparks } = campArt(film)
  const shimmer = [0, 1].map(k => `<g class="${film.glimmer(4 + k * 1.7, 0.25, 0.95, k)}">${layer(p => {
    for (let i = k; i < 11; i += 2) p.rect(fx - 13 + (i * 7) % 11, shore + 4 + i * 2, 16 - i % 5, 1, 'fOrg')
    lights.forEach(([x], i) => { if (i % 2 === k) p.rect(x, shore + 5 + (i * 5) % 13, 2, 1, 'lit') })
  })}</g>`).join('')
  cue('flare', 33)
  const flare = `<g class="${film.light(33.1, 34.6, { rest: 0, soft: 0.7 })}">${blaze(fx, fy - 2, 40, 92, 1, 4)}</g>`
  const out = [[0, fx, fy - 6, 0], [3, fx, fy - 6, 0], [3.1, fx, fy - 6], ...hop(3.1, fx, fy - 6, 150, fy + 6, 58, 1.7), [6.4, 150, fy + 6], ...hop(6.4, 150, fy + 6, 180, fy - 10, 9, 0.9), [13, 180, fy - 10], ...hop(13, 180, fy - 10, 208, fy + 6, 7, 0.9), [18.6, 296, G + 4], [23, 296, G + 4], [23.1, 296, G + 4, 0]]
  const home = [[0, 296, G + 4, 0], [23, 296, G + 4, 0], [23.1, 296, G + 4], [30.8, 164, fy + 6], [31.4, 164, fy + 6], ...hop(31.4, 164, fy + 6, fx, fy - 14, 50, 1.6), [33.1, fx, fy - 14, 0]]
  return finish(film, 'bonfire', { sun: [330, 36, 12], stars: 70, seed: 11, clouds: [[180, 16, 5, 280], [20, 40, 3, 340]] }, [
    still, panesStill(lights), shimmer, `<g class="${film.glimmer(3.8, 0.7, 1)}">${halo[0]}</g><g class="${film.glimmer(5.1, 0.6, 1, 1)}">${halo[1]}${pool}</g>`,
    birds(film, 34, 46, 250), oak(film, 364, G + 5, 9), wire, bulbs, camp, roast, flare, fire, wood, sparks,
    ember(film, out, [180, fy - 10]), ember(film, home, [0, 0, 0], true), palm(film, 22, G + 20, 84, 1)])
}
const panesStill = list => layer(p => list.forEach(r => box(p, ...r)))

function welcome() {
  const film = new Film(44), cx = 236
  const kit = KIT.welcome = new Px(), ground$ = p => {
    treeline(p, 4); lake(p, 0, 74, G - 12); ground(p, 5)
  }
  ;(p => {
    const m = (x, y, w, h, c) => p.rect(x, y, w, h, c).rect(2 * cx - x - w, y, w, h, c)
    // inner bays
    m(182, G - 76, 30, 76, 'white'); m(182, G - 78, 30, 3, 'stuccoD')
    m(208, G - 76, 3, 76, 'whiteD')
    for (let f = 0; f < 4; f++) for (const x of [186, 196]) m(x, G - 70 + f * 17, 7, 9, 'glass'), m(x, G - 70 + f * 17, 7, 1, 'iron'), m(x, G - 61 + f * 17, 7, 1, 'stuccoD')
    m(182, G - 12, 30, 12, 'st1')
    // outer wings
    m(144, G - 80, 38, 80, 'stuccoL'); m(143, G - 84, 40, 7, 'stucco'); m(143, G - 78, 40, 1, 'stuccoD')
    const right = 2 * cx - 182
    p.stone(144, G - 48, 38, 48, 3).stone(right, G - 48, 38, 48, 8)
    for (const x of [149, 166]) {
      m(x, G - 72, 12, 26, 'black'); m(x, G - 38, 12, 9, 'stuccoL'); m(x, G - 28, 12, 20, 'black')
      m(x + 5, G - 72, 1, 26, 'glassL'); m(x, G - 60, 12, 1, 'glassL'); m(x + 5, G - 28, 1, 20, 'glassL'); m(x + 1, G - 71, 3, 9, 'glass'); m(x + 1, G - 27, 3, 7, 'glass')
    }
    m(140, G - 76, 46, 2, 'maroon'); for (const x of [146, 163, 180]) m(x, G - 76, 2, 9, 'maroon')
    // the tower
    p.rect(210, G - 92, 52, 92, 'white').rect(206, G - 98, 60, 6, 'stucco').rect(208, G - 92, 56, 2, 'stuccoD').rect(210, G - 99, 52, 1, 'stuccoL')
    m(214, G - 90, 2, 12, 'maroon'); m(219, G - 90, 2, 12, 'maroon')
    p.disc(cx, G - 84, 4, 'maroon').disc(cx, G - 84, 2, 'stucco')
    p.stone(212, G - 52, 12, 52, 6).stone(248, G - 52, 12, 52, 7)
    p.arch(cx - 13, G - 75, 26, 41, 'stuccoL').arch(cx - 11, G - 73, 22, 39, 'black')
    p.rect(cx - 4, G - 72, 1, 38, 'glassL').rect(cx + 3, G - 72, 1, 38, 'glassL').rect(cx - 11, G - 60, 22, 1, 'glassL').rect(cx - 11, G - 47, 22, 1, 'glassL')
    // canopy and door
    p.rect(200, G - 34, 72, 3, 'maroon').rect(203, G - 36, 66, 2, 'red')
    p.rect(204, G - 31, 5, 31, 'stuccoL').rect(263, G - 31, 5, 31, 'stuccoL').stone(203, G - 12, 7, 12, 2).stone(262, G - 12, 7, 12, 4)
    p.rect(cx - 12, G - 27, 24, 27, 'stuccoL').rect(cx - 10, G - 25, 20, 25, 'black').rect(cx, G - 25, 1, 25, 'glassL').rect(cx - 10, G - 18, 20, 1, 'glassL')
    p.rect(cx - 18, G - 2, 36, 2, 'pathL').rect(cx - 22, G, 44, 2, 'pathD')
    bush(p, 146, G, 32); bush(p, 294, G, 32)
    // entrance wall
    p.stone(38, G - 14, 62, 14, 11).rect(36, G - 17, 66, 3, 'stuccoL').rect(48, G - 11, 42, 7, 'stucco').rect(50, G - 9, 38, 3, 'red')
    bush(p, 30, G, 10, true); bush(p, 98, G, 12, true)
    lamp(p, 122, G); lamp(p, 350, G)
  })(kit)
  const still = layer(p => { ground$(p); p.blit(kit) })
  const low = [], mid = [], top = []
  for (const s of [0, 1]) for (const x of [149, 166]) {
    const at = (x0, w) => (s ? 2 * cx - x0 - w : x0)
    for (const o of [0, 6]) { low.push([at(x + o, 5 + (o ? 1 : 0)), G - 27, 5, 18]); top.push([at(x + o, 5 + (o ? 1 : 0)), G - 59, 5, 12], [at(x + o, 5 + (o ? 1 : 0)), G - 71, 5, 10]) }
    const q = x === 149 ? 186 : 196
    low.push([at(q, 7), G - 18, 7, 8]); mid.push([at(q, 7), G - 35, 7, 8], [at(q, 7), G - 52, 7, 8]); top.push([at(q, 7), G - 69, 7, 8])
  }
  const arch = `<g class="${film.light(20.5, 34)}">${layer(p => { p.arch(cx - 11, G - 73, 22, 39, 'lit'); p.rect(cx - 4, G - 72, 1, 38, 'glassL').rect(cx + 3, G - 72, 1, 38, 'glassL') })}</g>`
  GLOW.welcome = p => { [...low, ...mid, ...top].forEach(r => box(p, ...r)); p.arch(cx - 11, G - 73, 22, 39, 'lit').rect(cx - 4, G - 72, 1, 38, 'glassL').rect(cx + 3, G - 72, 1, 38, 'glassL') }
  const keys = [[0, -26, FLOOR], [5, 52, FLOOR], ...hop(5, 52, FLOOR, 70, G - 17, 8, 0.8), [9, 70, G - 17], ...hop(9, 70, G - 17, 92, FLOOR, 8, 0.9), [17, cx, FLOOR], [17.8, cx, G], [18, cx, G, 0],
    [22, cx, G - 38, 0], [22.2, cx, G - 38], [26.5, cx, G - 38], [26.6, cx, G - 38, 0], [28, cx, G - 99, 0], [28.1, cx, G - 99], ...hop(28.1, cx, G - 99, cx, G - 99, 9, 0.7), [32.5, cx, G - 99],
    ...hop(32.5, cx, G - 99, 304, G - 84, 10, 1.1), [34.6, 316, G - 84], ...hop(34.6, 316, G - 84, 342, FLOOR, 8, 1.4), [41, W + 30, FLOOR], [44, W + 30, FLOOR]]
  return finish(film, 'dawn', { sun: [312, 58, 10], clouds: [[60, 30, 5, 260], [250, 16, 4, 330]] }, [
    still, lampGlow(122, G), lampGlow(350, G),
    panes(film, 18.6, 38, low), panes(film, 20, 37, mid), panes(film, 21.4, 36, top), arch,
    ember(film, keys, [70, G - 17]), birds(film, 40, 46, 120), birds(film, 74, 58, 60, -1, [[0, 0], [-10, 4], [-13, -4]]),
    palm(film, 20, G + 16, 74, 1), palm(film, 364, G + 18, 84, 3), palm(film, 118, G + 3, 58, 2)])
}

function chapel() {
  const film = new Film(40), cx = 236
  const kit = KIT.chapel = new Px(), ground$ = p => {
    treeline(p, 9); ground(p, 8)
  }
  ;(p => {
    // walls
    p.rect(cx - 78, G - 36, 156, 36, 'stucco').rect(cx - 78, G - 36, 156, 5, 'shade').rect(cx - 78, G - 5, 156, 5, 'stuccoD')
    for (const s of [-1, 1]) for (const x of [76, 46, 30]) { const l = s < 0 ? cx - x - 4 : cx + x - 4; p.rect(l, G - 34, 8, 34, 'stuccoL').rect(l - 1, G - 14, 10, 14, 'stuccoL').rect(l + (s < 0 ? 7 : 0), G - 34, 1, 34, 'stuccoD') }
    for (const x of [cx - 64, cx + 57]) glassWin(p, x, G - 28, 7, 18)
    // the great hexagonal roof
    p.trap(cx - 15, cx - 7, G - 74, cx - 96, cx - 34, G - 37, 'terraD').trap(cx - 7, cx + 9, G - 74, cx - 34, cx + 36, G - 37, 'terra').trap(cx + 9, cx + 15, G - 74, cx + 36, cx + 96, G - 37, 'terraL')
    p.tiles(G - 72, G - 39, { terraD: 'rust', terra: 'terraD', terraL: 'terra' })
    p.rect(cx - 97, G - 37, 194, 3, 'frame').rect(cx - 95, G - 34, 190, 1, 'shade')
    // cupola
    p.rect(cx - 15, G - 95, 30, 22, 'stucco').rect(cx - 16, G - 76, 32, 3, 'stuccoD').rect(cx - 17, G - 96, 34, 3, 'frame').rect(cx - 15, G - 93, 30, 2, 'terraD')
    for (const x of [-13, -4, 6]) p.arch(cx + x - 1, G - 91, x === -4 ? 10 : 9, 15, 'terraL').arch(cx + x, G - 90, x === -4 ? 8 : 7, 14, 'glass')
    p.trap(cx - 1, cx + 1, G - 106, cx - 20, cx + 20, G - 97, 'terra').trap(cx - 1, cx, G - 106, cx - 20, cx - 6, G - 97, 'terraD')
    p.rect(cx - 1, G - 122, 2, 17, 'iron').rect(cx - 5, G - 117, 10, 2, 'iron')
    // porch
    p.trap(cx - 14, cx + 14, G - 53, cx - 34, cx + 34, G - 40, 'terra').trap(cx - 14, cx - 6, G - 53, cx - 34, cx - 14, G - 40, 'terraD').tiles(G - 52, G - 41, { terra: 'terraD', terraD: 'rust' })
    p.rect(cx - 36, G - 40, 72, 4, 'frame').rect(cx - 30, G - 36, 60, 36, 'stuccoL').arch(cx - 20, G - 33, 40, 33, 'stuccoD').arch(cx - 17, G - 31, 34, 31, 'black')
    p.rect(cx - 1, G - 26, 1, 26, 'brown').rect(cx - 12, G - 22, 24, 1, 'brown').rect(cx - 12, G - 28, 1, 28, 'brown').rect(cx + 11, G - 28, 1, 28, 'brown')
    p.rect(cx - 24, G, 48, 2, 'pathL')
    bush(p, cx - 74, G, 24); bush(p, cx + 50, G, 24)
    lamp(p, 136, G); lamp(p, 342, G)
  })(kit)
  const still = layer(p => { ground$(p); p.blit(kit) })
  const beams = `<g class="${film.light(20, 33, { rest: 1, soft: 3 })}">${layer(p => { for (let i = 0; i < 80; i++) { const h = Math.round(i < 58 ? i * 0.42 : 29 * Math.sqrt(1 - ((i - 58) / 22) ** 2) - 4); p.rect(cx - 17 - i, G - 84 - (h >> 1), 1, h + 5, 'beam').rect(cx + 17 + i, G - 84 - (h >> 1), 1, h + 5, 'beam') } })}</g>`
  cue('bell', 18.6)
  const cup = `<g class="${film.light(18.6, 34, { soft: 1.6 })}">${layer(p => { for (const x of [-13, -4, 6]) p.arch(cx + x, G - 90, x === -4 ? 8 : 7, 14, 'lit'); p.rect(cx, G - 89, 1, 13, 'glass').rect(cx - 13, G - 84, 26, 1, 'glass') })}</g>`
  const door = `<g class="${film.light(14.4, 36)}">${layer(p => { p.rect(cx - 11, G - 21, 10, 21, 'lit').rect(cx, G - 21, 11, 21, 'lit').rect(cx - 11, G - 26, 10, 4, 'litL').rect(cx, G - 26, 11, 4, 'litL') })}</g>`
  GLOW.chapel = p => {
    for (const x of [-13, -4, 6]) p.arch(cx + x, G - 90, x === -4 ? 8 : 7, 14, 'lit'); p.rect(cx, G - 89, 1, 13, 'glass').rect(cx - 13, G - 84, 26, 1, 'glass')
    p.rect(cx - 11, G - 21, 10, 21, 'lit').rect(cx, G - 21, 11, 21, 'lit').rect(cx - 11, G - 26, 10, 4, 'litL').rect(cx, G - 26, 11, 4, 'litL')
    for (const x of [cx - 64, cx - 60, cx + 57, cx + 61]) box(p, x, G - 28, 3, 18)
  }
  const keys = [[0, -26, FLOOR], [6, 84, FLOOR], ...hop(6, 84, FLOOR, 98, G - 6, 7, 0.7), [9.4, 98, G - 6], ...hop(9.4, 98, G - 6, 116, FLOOR, 6, 0.7), [14, cx, FLOOR], [14.6, cx, G], [14.8, cx, G, 0],
    [21, cx + 24, G - 70, 0], [21.1, cx + 24, G - 70], ...hop(21.4, cx + 24, G - 70, cx + 13, G - 100, 9, 1), [30, cx + 13, G - 100],
    ...hop(30, cx + 13, G - 100, cx + 40, G - 58, 6, 1.1), ...hop(31.3, cx + 40, G - 58, cx + 74, G - 40, 7, 0.9), ...hop(32.6, cx + 74, G - 40, cx + 108, FLOOR, 7, 1.1), [37.5, W + 30, FLOOR], [40, W + 30, FLOOR]]
  return finish(film, 'morning', { sun: [70, 44, 11], clouds: [[150, 24, 5, 240], [300, 48, 4, 310]] }, [
    still, oak(film, 74, G + 1, 4), oak(film, 372, G + 1, 7), layer(p => bench(p, 88, G + 1)), lampGlow(136, G), lampGlow(342, G), beams, door,
    panes(film, 16, 35, [[cx - 64, G - 28, 3, 18], [cx - 60, G - 28, 3, 18], [cx + 57, G - 28, 3, 18], [cx + 61, G - 28, 3, 18]]), cup,
    ember(film, keys, [cx + 13, G - 100]), birds(film, 30, 44, 150), birds(film, 62, 60, 330, -1, [[0, 0], [-10, 4], [-13, -4]]), palm(film, 154, G + 16, 50, 2), palm(film, 18, G + 18, 86, 4)])
}

function buenaVida() {
  const film = new Film(48)
  const T1 = 168, T2 = 258, rows = [G - 82, G - 66, G - 50]
  const win = [[], [], []]
  const kit = KIT.buenaVida = new Px(), ground$ = p => {
    treeline(p, 14); ground(p, 12)
  }
  ;(p => {
    const wing = (x, w, roof) => {
      p.rect(x, G - 92, w, 92, 'stucco').rect(x, G - 92, w, 3, 'shade').rect(x + 2, G - 87, w - 4, 15, 'stuccoL').rect(x, G - 42, w, 42, 'tan').rect(x, G - 43, w, 1, 'stuccoD')
      if (roof) p.trap(x + 6, x + w, G - 100, x - 5, x + w, G - 93, 'roofB').rect(x - 5, G - 93, w + 5, 1, 'brown')
    }
    wing(122, 34, true); wing(180, 66); p.rect(178, G - 94, 70, 2, 'brown'); wing(270, 78)
    p.trap(270, 344, G - 100, 270, 354, G - 93, 'roofB').rect(270, G - 93, 84, 1, 'brown')
    const place = [126, 140, 206, 220, 234, 278, 294, 310, 326]
    rows.forEach((y, r) => place.forEach(x => { p.rect(x - 1, y - 1, 10, 7, 'stuccoD').rect(x, y, 8, 5, 'black').rect(x - 1, y - 2, 10, 1, 'iron'); win[2 - r].push([x, y, 8, 5]) }))
    p.stone(130, G - 42, 5, 42, 5).stone(146, G - 42, 5, 42, 6)
    // the linking arch and its trellis
    p.rect(184, G - 38, 62, 38, 'stuccoL').rect(184, G - 40, 62, 2, 'stuccoD').arch(194, G - 32, 42, 32, 'stucco').arch(197, G - 29, 36, 29, 'black').rect(197, G - 17, 36, 2, 'brown')
    for (let x = 198; x < 233; x += 4) p.rect(x, G - 21, 1, 4, 'roofB')
    p.stone(205, G - 15, 5, 15, 3).stone(221, G - 15, 5, 15, 4)
    // east entrance
    p.rect(272, G - 14, 74, 14, 'brown').arch(280, G - 34, 34, 34, 'stucco').arch(283, G - 31, 28, 31, 'black').rect(284, G - 14, 26, 1, 'glassL').rect(296, G - 30, 1, 30, 'glassL')
    p.rect(320, G - 26, 22, 26, 'stuccoL').rect(324, G - 21, 14, 21, 'glass').rect(324, G - 21, 14, 3, 'black').rect(330, G - 18, 1, 18, 'glassL')
    // stone stair towers
    for (const [x, s] of [[T1 - 13, 21], [T2 - 13, 22]]) {
      p.stone(x, G - 104, 26, 104, s).rect(x + 7, G - 102, 12, 102, 'stuccoL').rect(x - 3, G - 110, 32, 5, 'stucco').rect(x - 1, G - 105, 28, 2, 'maroon').rect(x + 8, G - 100, 10, 5, 'black')
      p.rect(x + 10, G - 90, 6, 62, 'black').rect(x + 11, G - 20, 4, 4, 'black')
    }
    // the fountain in the plaza
    p.rect(34, G - 3, 78, 5, 'stuccoD').rect(38, G - 11, 70, 9, 'stuccoL').rect(36, G - 13, 74, 3, 'stucco').rect(42, G - 13, 62, 1, 'waterL').rect(42, G - 12, 62, 1, 'water')
    p.rect(62, G - 24, 22, 11, 'st2').rect(60, G - 26, 26, 3, 'st3')
    p.disc(70, G - 32, 5, 'slate').disc(78, G - 30, 4, 'slate').rect(66, G - 30, 16, 5, 'slate').disc(69, G - 38, 2, 'slate').disc(79, G - 35, 2, 'slate')
    for (const x of [26, 114]) p.rect(x, G - 42, 6, 40, 'stucco').rect(x + 1, G - 42, 2, 40, 'stuccoL').rect(x - 2, G - 45, 10, 3, 'stuccoL').rect(x - 2, G - 2, 10, 2, 'stuccoD')
    bush(p, 4, G, 20, true)
  })(kit)
  const still = layer(p => { ground$(p); p.blit(kit) })
  const water = waterArt(film)
  GLOW.buenaVida = p => { win.flat().forEach(r => box(p, ...r)); box(p, 283, G - 13, 13, 13); box(p, 297, G - 13, 13, 13); for (const x of [T1, T2]) box(p, x - 2, G - 88, 4, 58) }
  // a small light climbs the stairwell windows
  const climb = (x, t0, t1, y0, y1) => `<g class="${film.route([[0, x - 3, y0, 0], [t0, x - 3, y0], [t1, x - 3, y1], [t1 + 0.1, x - 3, y1, 0]], [x - 3, (y0 + y1) / 2, 0])}">${layer(p => p.rect(0, 0, 6, 9, 'lit').rect(1, 2, 4, 6, 'fYel').rect(2, 0, 2, 4, 'fOrg').rect(2, 5, 2, 3, 'litL'))}</g>`
  const keys = [[0, -26, FLOOR], [2.6, 18, FLOOR], ...hop(2.6, 18, FLOOR, 46, G - 13, 14, 0.9), [5, 46, G - 13], ...hop(5, 46, G - 13, 98, G - 13, 34, 1.4), [8.4, 98, G - 13], ...hop(8.4, 98, G - 13, 124, FLOOR, 8, 0.9),
    [12, T1, FLOOR], [12.4, T1, G], [12.6, T1, G, 0], [23, T1, G - 110, 0], [23.1, T1, G - 110], ...hop(23.1, T1, G - 110, T1, G - 110, 8, 0.7), [26.5, T1, G - 110],
    ...hop(26.5, T1, G - 110, 213, G - 94, 16, 1), ...hop(27.8, 213, G - 94, T2, G - 110, 12, 1), [31.5, T2, G - 110], [31.6, T2, G - 110, 0], [38.6, 297, G, 0], [38.7, 297, G], [39.4, 297, FLOOR], [46, W + 30, FLOOR], [48, W + 30, FLOOR]]
  return finish(film, 'noon', { sun: [330, 34, 11], clouds: [[30, 22, 5, 230], [210, 12, 4, 300], [280, 54, 3, 270]] }, [
    still, water, panes(film, 15, 42, win[0]), panes(film, 18.4, 41, win[1]), panes(film, 21.6, 40, win[2]),
    panes(film, 36, 43, [[283, G - 13, 13, 13], [297, G - 13, 13, 13]]),
    climb(T1, 13.2, 22.6, G - 37, G - 90), climb(T2, 32, 38, G - 90, G - 37),
    ember(film, keys, [T1, G - 110]), birds(film, 30, 42, 80), palm(film, 366, G + 17, 80, 3), palm(film, 142, G + 16, 44, 1)])
}

function library() {
  const film = new Film(46), cx = 232
  const L = 160, R = 262, gw = 42, gt = G - 58
  const kit = KIT.library = new Px(), ground$ = p => {
    treeline(p, 19); ground(p, 15)
  }
  ;(p => {
    p.rect(124, G - 70, 216, 70, 'stuccoL').rect(124, G - 62, 216, 3, 'stuccoD')
    for (const x of [L, R]) {
      p.rect(x - 2, gt - 1, gw + 4, 59, 'glassL')
      for (let j = 0; j < 58; j++) for (let i = 0; i < gw; i++) { const d = i + j * 0.8 + (x === L ? 0 : 14); p.dot(x + i, gt + j, d % 46 < 9 ? 'blueL' : d % 46 < 26 ? 'blue' : 'blueD') }
      // shelves behind the glass
      for (let s = 0; s < 2; s++) { const y = G - 14 - s * 24; p.rect(x + 2, y, gw - 4, 1, 'brown'); for (let i = 0; i < gw - 6; i += 2) p.rect(x + 3 + i, y - 5 - (i * 7) % 3, 2, 5 + (i * 7) % 3, ['redD', 'slate', 'terra', 'stuccoL', 'oak', 'glass', 'roofB'][(i * 5 + s * 3) % 7]) }
    }
    p.rect(cx - 25, G - 60, 50, 60, 'tan').rect(cx - 25, G - 60, 50, 3, 'stuccoD').rect(cx - 25, G - 57, 2, 57, 'stucco').rect(cx + 23, G - 57, 2, 57, 'shade')
    // relief of an open book over the doors
    p.rect(cx - 13, G - 45, 12, 9, 'stuccoL').rect(cx + 1, G - 45, 12, 9, 'stuccoL').rect(cx - 1, G - 44, 2, 10, 'shade')
    for (let i = 0; i < 3; i++) p.rect(cx - 11, G - 43 + i * 2, 8, 1, 'stuccoD').rect(cx + 3, G - 43 + i * 2, 8, 1, 'stuccoD')
    p.rect(cx - 12, G - 26, 24, 26, 'stuccoL').rect(cx - 10, G - 24, 20, 24, 'black').rect(cx - 1, G - 24, 2, 24, 'glassL').rect(cx - 10, G - 17, 20, 1, 'glassL')
    for (const x of [122, 308]) p.rect(x, G - 74, 34, 74, 'stucco').rect(x - 2, G - 76, 38, 4, 'stuccoL').rect(x + 31, G - 72, 3, 72, 'stuccoD').rect(x - 2, G - 5, 38, 5, 'tan').rect(x, G - 64, 34, 2, 'stuccoD')
    p.rect(cx - 20, G, 40, 2, 'pathL')
    bush(p, 126, G, 26); bush(p, 312, G, 26)
    lamp(p, 108, G); lamp(p, 352, G)
  })(kit)
  const still = layer(p => { ground$(p); p.blit(kit) })
  const bars = layer(p => { for (const x of [L, R]) { for (let i = 0; i <= gw; i += 7) p.rect(x + i, gt, 1, 58, 'glassL'); for (let j = 0; j < 58; j += 10) p.rect(x, gt + j, gw, 1, 'glassL') } })
  const room = (x, a, z) => `<g class="${film.light(a, z, { max: 0.5, soft: 1.2 })}">${layer(p => p.rect(x, gt, gw, 58, 'lit'))}</g>`
  const inside = [[0, cx, G - 1, 0], [15.6, cx - 24, G - 1, 0], [15.7, cx - 24, G - 1], [19, L + 20, G - 1], [23, L + 20, G - 1], ...hop(23, L + 20, G - 1, L + 12, G - 15, 5, 0.7), [26, L + 12, G - 15], ...hop(26, L + 12, G - 15, L + 28, G - 1, 6, 0.8), [28.8, cx - 24, G - 1], [28.9, cx - 24, G - 1, 0],
    [30.4, cx + 26, G - 1, 0], [30.5, cx + 26, G - 1], [33, R + 24, G - 1], [36.5, R + 24, G - 1], [38.6, cx + 24, G - 1], [38.7, cx + 24, G - 1, 0]]
  const keys = [[0, -26, FLOOR], [5, 70, FLOOR], ...hop(5, 70, FLOOR, 88, G - 6, 7, 0.7), [8.6, 88, G - 6], ...hop(8.6, 88, G - 6, 104, FLOOR, 6, 0.7), [14, cx, FLOOR], [14.5, cx, G], [14.6, cx, G, 0], [39.4, cx, G, 0], [39.5, cx, G], [39.9, cx, FLOOR], [45.6, W + 24, FLOOR], [46, W + 24, FLOOR]]
  GLOW.library = p => { for (const x of [L, R]) for (let i = 0; i < gw; i += 7) for (let j = 0; j < 58; j += 10) if ((i * 3 + j) % 4 !== 1 && j !== 20 && j !== 40) box(p, x + i + 1, gt + j + 1, 6, Math.min(9, 57 - j)); box(p, cx - 10, G - 16, 9, 16); box(p, cx + 1, G - 16, 9, 16) }
  const pages = [[L + 8, 0], [L + 24, 3.3], [R + 12, 1.7], [R + 30, 5]].map(([x, d], i) => `<g class="${film.rise(9, 34, i % 2 ? 9 : -7, d, 0.9)}">${layer(p => p.rect(x, G - 40, 4, 3, 'page').dot(x + 1, G - 39, 'glassL').dot(x + 2, G - 39, 'glassL'))}</g>`).join('')
  return finish(film, 'afternoon', { sun: [54, 60, 11], clouds: [[200, 26, 5, 250], [330, 50, 3, 280]] }, [
    still, oak(film, 60, G + 1, 12), layer(p => bench(p, 78, G + 1)), room(L, 16, 29.5), room(R, 30.6, 39),
    // the panes frame the flame while it reads
    `<clipPath id="q"><path d="M${L} ${gt}h${gw}v58h-${gw}zM${R} ${gt}h${gw}v58h-${gw}z"/></clipPath><g clip-path="url(#q)">${ember(film, inside, [L + 20, G - 1])}</g>`,
    bars, panes(film, 14.4, 40, [[cx - 10, G - 16, 9, 16], [cx + 1, G - 16, 9, 16]]), pages, lampGlow(108, G), lampGlow(352, G),
    ember(film, keys, [88, G - 6, 0]), birds(film, 34, 46, 190), palm(film, 20, G + 17, 82, 1), palm(film, 366, G + 17, 76, 4)])
}

function union() {
  const film = new Film(44), cx = 248
  const side = [], kit = KIT.union = new Px(), ground$ = p => {
    treeline(p, 24); ground(p, 19)
  }
  ;(p => {
    // bell tower
    p.rect(166, G - 96, 26, 96, 'rust').rect(166, G - 96, 4, 96, 'terraD').rect(168, G - 95, 22, 13, 'frame')
    for (let i = 0; i < 4; i++) p.rect(169 + i * 5, G - 93, 4, 9, 'glass')
    p.trap(177, 181, G - 107, 161, 197, G - 97, 'terraL').trap(177, 179, G - 107, 161, 175, G - 97, 'terra').rect(161, G - 97, 36, 1, 'frame')
    // hall
    p.rect(cx - 62, G - 68, 124, 68, 'stucco').rect(cx + 32, G - 68, 30, 68, 'stuccoD').rect(cx - 62, G - 68, 28, 68, 'stuccoD')
    p.trap(cx - 2, cx + 2, G - 100, cx - 74, cx + 74, G - 69, 'terra').trap(cx - 2, cx - 1, G - 100, cx - 74, cx - 36, G - 69, 'terraL').trap(cx + 1, cx + 2, G - 100, cx + 34, cx + 74, G - 69, 'terraL')
    p.tiles(G - 97, G - 71, { terra: 'terraD', terraL: 'terra' }).rect(cx - 75, G - 69, 150, 2, 'frame').rect(cx - 62, G - 67, 124, 2, 'shade')
    for (const x of [cx - 54, cx + 40]) {
      for (const y of [G - 58, G - 24]) { p.rect(x - 1, y - 1, 16, 18, 'frame').rect(x, y, 14, 16, 'glass').rect(x + 6, y, 1, 16, 'frame').rect(x, y + 7, 14, 1, 'frame'); side.push([x, y, 6, 7], [x + 7, y, 7, 7], [x, y + 8, 6, 8], [x + 7, y + 8, 7, 8]) }
      p.rect(x - 1, G - 40, 16, 14, 'rust')
    }
    p.arch(cx - 25, G - 66, 50, 30, 'stuccoD').arch(cx - 22, G - 63, 44, 27, 'glass')
    for (const x of [-14, -5, 4, 13]) p.rect(cx + x, G - 62, 1, 26, 'frame')
    p.rect(cx - 28, G - 36, 56, 9, 'rust').rect(cx - 30, G - 37, 60, 2, 'terra').rect(cx - 28, G - 28, 56, 1, 'maroon')
    p.rect(cx - 19, G - 27, 38, 27, 'frame')
    for (const [x, w] of [[-17, 7], [-8, 7], [1, 7], [10, 7]]) p.rect(cx + x, G - 25, w, 7, 'glass').rect(cx + x, G - 16, w, 16, 'glass')
    p.rect(cx - 24, G, 48, 2, 'pathL')
    bush(p, cx - 60, G, 34, true); bush(p, cx + 24, G, 36, true)
    // coffeehouse sign
    p.rect(150, G - 48, 16, 1, 'iron').rect(152, G - 47, 1, 3, 'iron').rect(162, G - 47, 1, 3, 'iron').rect(148, G - 44, 18, 14, 'slate').rect(153, G - 38, 7, 5, 'frame').rect(160, G - 37, 2, 1, 'frame').rect(161, G - 36, 1, 2, 'frame').dot(155, G - 41, 'frame').dot(156, G - 40, 'frame').dot(158, G - 41, 'frame')
    // patio
    for (const x of [44, 104]) {
      p.rect(x, G - 40, 2, 42, 'iron').trap(x - 1, x + 3, G - 46, x - 22, x + 24, G - 36, 'red').rect(x - 6, G - 44, 3, 8, 'redD').rect(x + 8, G - 42, 3, 6, 'redD').rect(x - 21, G - 35, 44, 1, 'redD')
      p.rect(x - 12, G - 11, 26, 2, 'frame').rect(x - 1, G - 9, 4, 9, 'iron').rect(x - 5, G, 12, 1, 'iron')
      for (const c of [x - 20, x + 17]) p.rect(c, G - 7, 6, 1, 'iron').rect(c, G - 7, 1, 8, 'iron').rect(c + 5, G - 7, 1, 8, 'iron')
      p.rect(x + 6, G - 15, 5, 4, 'white').rect(x + 6, G - 13, 5, 1, 'red')
    }
    for (let i = 0; i < 6; i++) p.disc(8 + (i % 2) * 8, G - 6 - i * 5, 5, i % 2 ? 'oak' : 'oakD').dot(6 + (i % 2) * 8, G - 8 - i * 5, 'pink').dot(11 + (i % 2) * 8, G - 5 - i * 5, 'pinkL').dot(9 + (i % 2) * 7, G - 9 - i * 5, 'pink')
    lamp(p, 346, G)
  })(kit)
  const still = layer(p => { ground$(p); p.blit(kit) })
  const steam = steamArt(film)
  const arch = `<g class="${film.light(19, 35)}">${layer(p => { p.arch(cx - 22, G - 63, 44, 27, 'lit'); for (const x of [-14, -5, 4, 13]) p.rect(cx + x, G - 62, 1, 26, 'frame') })}</g>`
  GLOW.union = p => {
    side.forEach(r => box(p, ...r)); p.arch(cx - 22, G - 63, 44, 27, 'lit'); for (const x of [-14, -5, 4, 13]) p.rect(cx + x, G - 62, 1, 26, 'frame')
    for (const [x, w] of [[-17, 7], [-8, 7], [1, 7], [10, 7]]) box(p, cx + x, G - 25, w, 7), box(p, cx + x, G - 16, w, 16)
    for (let i = 0; i < 4; i++) box(p, 169 + i * 5, G - 93, 4, 9)
  }
  const keys = [[0, -26, FLOOR], [6, 84, FLOOR], ...hop(6, 84, FLOOR, 98, G - 11, 8, 0.7), [12, 98, G - 11], ...hop(12, 98, G - 11, 128, FLOOR, 7, 0.8), [17.4, cx, FLOOR], [18, cx, G], [18.1, cx, G, 0],
    [20.6, cx, G - 37, 0], [20.7, cx, G - 37], [23, cx - 12, G - 37], [25, cx + 12, G - 37], [26.6, cx, G - 37], ...hop(26.6, cx, G - 37, 218, G - 84, 10, 1), ...hop(27.9, 218, G - 84, 179, G - 106, 9, 1.1), [33, 179, G - 106],
    ...hop(33, 179, G - 106, 212, G - 80, 8, 1), ...hop(34.4, 212, G - 80, cx + 56, G - 76, 32, 1.4), ...hop(36.2, cx + 56, G - 76, cx + 86, FLOOR, 8, 1.2), [42, W + 28, FLOOR], [44, W + 28, FLOOR]]
  return finish(film, 'golden', { sun: [96, 112, 13], clouds: [[70, 34, 5, 250], [270, 18, 5, 320]] }, [
    still, lampGlow(346, G), panes(film, 18.6, 37, side), arch,
    panes(film, 18.2, 38, [[-17, 7], [-8, 7], [1, 7], [10, 7]].flatMap(([x, w]) => [[cx + x, G - 25, w, 7], [cx + x, G - 16, w, 16]])),
    panes(film, 29, 36, [0, 1, 2, 3].map(i => [169 + i * 5, G - 93, 4, 9])),
    `<g class="${film.light(29, 36)}">${layer(p => p.disc(179, G - 89, 20, 'glow1'))}</g>`,
    ember(film, keys, [98, G - 11]), steam, birds(film, 48, 48, 210), birds(film, 24, 56, 330, -1, [[0, 0], [-10, 4], [-13, -4]]), palm(film, 134, G + 16, 62, 2), palm(film, 368, G + 17, 84, 4)])
}

function victory() {
  const film = new Film(42), cx = 200
  const kit = KIT.victory = new Px(), ground$ = p => {
    treeline(p, 31, G - 10); ground(p, 23)
  }
  ;(p => {
    // light masts
    for (const x of [52, 340]) { p.rect(x, G - 126, 3, 126, 'iron').rect(x + 1, G - 126, 1, 126, 'slate').rect(x - 13, G - 140, 29, 14, 'iron'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.rect(x - 11 + i * 7, G - 138 + j * 6, 4, 4, 'glassL') }
    // arcades
    for (const x0 of [68, 264]) {
      p.rect(x0, G - 56, 68, 56, 'stuccoL').rect(x0, G - 58, 68, 3, 'stucco').rect(x0, G - 14, 68, 14, 'brown')
      for (let x = x0; x < x0 + 68; x += 3) p.rect(x, G - 63, 1, 5, 'iron'); p.rect(x0, G - 63, 68, 1, 'iron')
      for (let i = 0; i < 3; i++) {
        const x = x0 + 2 + i * 23
        p.arch(x + 1, G - 32, 18, 32, 'stucco').arch(x + 2, G - 30, 16, 30, 'glass'); for (let k = 0; k < 16; k += 2) p.rect(x + 2 + k, G - 20, 1, 20, 'iron')
        p.rect(x + 2, G - 21, 16, 1, 'iron').rect(x + 8, G - 44, 5, 5, 'red')
        p.rect(x0 + i * 23 - 1, G - 56, 3, 56, 'tan')
      }
      p.rect(x0 + 66, G - 56, 3, 56, 'tan')
    }
    // flanking towers
    for (const x of [134, 236]) {
      p.rect(x, G - 74, 30, 74, 'stuccoL').rect(x + 26, G - 74, 4, 74, 'stuccoD').rect(x, G - 74, 30, 3, 'shade').rect(x, G - 50, 30, 2, 'tan').rect(x, G - 13, 30, 13, 'brown')
      p.trap(x + 9, x + 21, G - 87, x - 6, x + 36, G - 75, 'terra').trap(x + 9, x + 12, G - 87, x - 6, x + 6, G - 75, 'terraD').rect(x - 6, G - 75, 42, 1, 'brown')
      for (let i = 0; i < 3; i++) p.rect(x + 4 + i * 8, G - 67, 5, 7, 'glass'); for (const k of [7, 17]) p.rect(x + k, G - 42, 3, 26, 'stucco').rect(x + k, G - 26, 3, 11, 'black')
    }
    p.tiles(G - 86, G - 77, { terra: 'terraD', terraD: 'rust' })
    // the center gate
    p.rect(cx - 36, G - 78, 72, 78, 'stucco').rect(cx - 36, G - 80, 72, 3, 'stuccoL').trap(cx - 14, cx + 14, G - 98, cx - 26, cx + 26, G - 80, 'stucco').rect(cx - 15, G - 101, 30, 3, 'stuccoL').rect(cx - 27, G - 81, 54, 1, 'stuccoD')
    for (const x of [-37, 31]) p.rect(cx + x, G - 86, 6, 86, 'stuccoL').rect(cx + x - 1, G - 88, 8, 2, 'tan').trap(cx + x + 2, cx + x + 4, G - 95, cx + x - 1, cx + x + 7, G - 89, 'terra')
    p.arch(cx - 9, G - 95, 18, 13, 'tan').disc(cx, G - 89, 4, 'red').disc(cx, G - 88, 2, 'fYel')
    p.rect(cx - 29, G - 74, 58, 10, 'slate').rect(cx - 28, G - 73, 56, 8, 'black')
    // scoreboard-style lamps in place of lettering
    for (let i = 0; i < 13; i++) p.rect(cx - 26 + i * 4, G - 70, 2, 2, i % 3 ? 'red' : 'fYel')
    for (const [x, w, h] of [[-29, 16, 46], [-10, 20, 54], [13, 16, 46]]) p.arch(cx + x - 1, G - h - 1, w + 2, h + 1, 'stuccoL').arch(cx + x, G - h, w, h, 'black').rect(cx + x, G - 26, w, 1, 'iron')
    p.rect(cx - 32, G, 64, 2, 'pathL')
    bush(p, 70, G, 20); bush(p, 306, G, 24)
  })(kit)
  const still = layer(p => { ground$(p); p.blit(kit) })
  const mast = (x, a) => `<g class="${film.light(a, 38, { soft: 2 })}">${layer(p => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.rect(x - 11 + i * 7, G - 138 + j * 6, 4, 4, 'litL') })}${layer(p => { const s = x < cx ? 1 : -1; for (let i = 0; i < 100; i++) p.rect(x + 1 + s * i, G - 133 + Math.round(i * 0.35), 1, 10 + Math.round(i * 0.5), 'beam') })}</g>`
  const gate = `<g class="${film.light(16.5, 36, { soft: 1.2 })}">${layer(p => { for (const [x, w, h] of [[-29, 16, 46], [-10, 20, 54], [13, 16, 46]]) { p.arch(cx + x, G - h, w, h, 'lit'); for (let k = 3; k < w; k += 4) p.rect(cx + x + k, G - h + 8, 1, h - 34, 'brown'); p.rect(cx + x, G - 26, w, 1, 'brown') } })}</g>`
  GLOW.victory = p => {
    for (const [x, w, h] of [[-29, 16, 46], [-10, 20, 54], [13, 16, 46]]) { p.arch(cx + x, G - h, w, h, 'lit'); for (let k = 3; k < w; k += 4) p.rect(cx + x + k, G - h + 8, 1, h - 34, 'brown'); p.rect(cx + x, G - 26, w, 1, 'brown') }
    for (const x of [52, 340]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) box(p, x - 11 + i * 7, G - 138 + j * 6, 4, 4, 'litL')
  }
  const flags = flagArt(film)
  const sparks = [-24, -15, -7, 2, 10, 17, 26, -30, 31].map((x, i) => `<g class="${film.rise(6 + (i % 3), 46 + (i * 13) % 26, (i % 2 ? 1 : -1) * (4 + i), i * 0.8)}">${layer(p => p.rect(cx + x, G - 100, i % 3 ? 1 : 2, i % 3 ? 2 : 2, i % 2 ? 'ember' : 'fYel'))}</g>`).join('')
  const keys = [[0, -26, FLOOR], [5.5, 104, FLOOR], ...hop(5.5, 104, FLOOR, 104, FLOOR, 22, 0.9), [7.6, 104, FLOOR], [11, 180, FLOOR], [12.4, cx, FLOOR], [13, cx, G], [16.6, cx, G], ...hop(16.6, cx, G, cx, G, 14, 0.8), [18, cx, G], [18.1, cx, G, 0],
    [20, cx, G - 101, 0], [20.1, cx, G - 101], ...hop(20.1, cx, G - 101, cx, G - 101, 14, 0.9), [23.5, cx, G - 101], ...hop(23.5, cx, G - 101, cx, G - 101, 14, 0.9), [28, cx, G - 101],
    ...hop(28, cx, G - 101, 252, G - 87, 10, 1.1), [30, 252, G - 87], ...hop(30, 252, G - 87, 284, G - 63, 8, 1), [32.4, 318, G - 63], ...hop(32.4, 318, G - 63, 338, FLOOR, 9, 1.1), [38, W + 30, FLOOR], [42, W + 30, FLOOR]]
  return finish(film, 'night', { sun: [300, 40, 10], stars: 60, clouds: [[120, 20, 4, 280]] }, [
    still, mast(52, 7), mast(340, 9), gate, flags, sparks, ember(film, keys, [cx, G - 101]), birds(film, 20, 40, 100), palm(film, 22, G + 17, 80, 2), palm(film, 368, G + 17, 74, 1)])
}

export function finish(film, when, skyOpt, parts) {
  const def = emberDef(film)
  return svgDoc({ film, sky: sky(film, SKIES[when], skyOpt), body: def + parts.join('') })
}

export const SCENES = [
  { id: 'bonfire', name: 'The bonfire', day: 'Sundown', dusk: 'Fireside', svg: bonfire() },
  { id: 'welcome', name: 'Welcome Center', day: 'Dawn', dusk: 'Last light', svg: welcome() },
  { id: 'chapel', name: 'Bush Chapel', day: 'Morning', dusk: 'Vespers', svg: chapel() },
  { id: 'buena-vida', name: 'Buena Vida', day: 'Noon', dusk: 'Blue hour', svg: buenaVida() },
  { id: 'library', name: 'Steelman Library', day: 'Afternoon', dusk: 'Study night', svg: library() },
  { id: 'union', name: 'Student Union', day: 'Golden hour', dusk: 'Late coffee', svg: union() },
  { id: 'victory', name: 'Victory Field', day: 'Kickoff', dusk: 'Under the lights', svg: victory() },
]
