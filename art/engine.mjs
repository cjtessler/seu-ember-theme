// A tiny pixel-art engine: paint named colors on a grid, export compact SVG paths.
export let W = 384
export const H = 240
/** Widens the grid while `fn` paints a scene longer than the window. */
export function wide(w, fn) { const was = W; W = w; try { return fn() } finally { W = was } }
/** Ground line: buildings stand on it. */
export const G = 180

// name: [day, dusk]
export const PAL = {
  stucco: ['#e6d2aa', '#5a4c58'], stuccoD: ['#ceb486', '#463c4a'], stuccoL: ['#f4e8d0', '#6d5e6a'], tan: ['#d3b88a', '#4c4150'],
  white: ['#f3efe8', '#666274'], whiteD: ['#d8d2c8', '#4e4b5c'], shade: ['#a89878', '#332d3b'],
  terra: ['#c87642', '#6b3634'], terraD: ['#a85829', '#4f2a2e'], terraL: ['#dc9c73', '#814a46'],
  rust: ['#b9541c', '#63292a'], brown: ['#6d4522', '#2b2028'], roofB: ['#b08e68', '#54434a'], maroon: ['#5a1f17', '#2c171c'],
  st1: ['#b99b77', '#544752'], st2: ['#98795a', '#42374a'], st3: ['#d0c0a2', '#665862'],
  glass: ['#485262', '#1b1f2a'], glassL: ['#6f7e90', '#2b3242'], black: ['#23272f', '#0f1218'],
  blue: ['#a5cde6', '#263750'], blueL: ['#d6eaf4', '#344a68'], blueD: ['#7fb0cf', '#1d2b40'],
  frame: ['#f7f4ee', '#7a7688'], iron: ['#2a2c33', '#101218'], slate: ['#383c42', '#171a21'],
  lit: ['#ffd27a', '#ffc45a'], litL: ['#fff0c0', '#ffe3a0'],
  grass: ['#93bb68', '#22342f'], grassD: ['#7aa552', '#1b2a28'], grassL: ['#aacb80', '#2c423a'], lawn2: ['#86b05c', '#1e2f2c'],
  path: ['#ddd6c9', '#454354'], pathD: ['#c5bcae', '#383747'], pathL: ['#eae5db', '#514f60'], curb: ['#a9a194', '#2b2b38'],
  trunk: ['#93714e', '#3d3036'], trunkD: ['#74563a', '#2d252c'], palm: ['#4d8a42', '#214036'], palmL: ['#7bb055', '#30564a'],
  oak: ['#4f7f40', '#1f3832'], oakL: ['#6d9d50', '#2a493e'], oakD: ['#3c6634', '#182c29'], moss: ['#a9b89a', '#3c5250'],
  far: ['#a9c79a', '#26313a'], farD: ['#94b688', '#202a33'],
  water: ['#84c3e4', '#2a4664'], waterL: ['#c9e8f5', '#56799a'], waterD: ['#69add2', '#20374f'],
  pink: ['#d63c86', '#80305c'], pinkL: ['#ee7fb0', '#a04a78'], red: ['#ce0019', '#b3081f'], redD: ['#9d0014', '#7c0a18'],
  cloud: ['#ffffff', '#4a4a5e'], cloudD: ['#dfeaf1', '#3d3e51'], star: ['#ffffff00', '#d9def0'], sun: ['#fff3c4', '#eceaf2'], sunD: ['#ffe28f', '#c9c8d8'],
  // the flame keeps its colors day and night
  fDeep: ['#8f0013', '#8f0013'], fRed: ['#ce0019', '#d8081f'], fOrg: ['#f26a1b', '#f8741f'], fYel: ['#ffc02e', '#ffc63a'], fHot: ['#fff2b8', '#fff4c4'], fEye: ['#1d2026', '#1d2026'],
  bird: ['#383c42', '#a9b2c6'], log: ['#7d5a3c', '#5a3d30'], logD: ['#5c4029', '#38262a'], logL: ['#c79a68', '#a9754c'], ash: ['#6d655f', '#3a3338'],
  sil: ['#8fae93', '#1c2430'], silL: ['#a3bda3', '#252e3c'], warm: ['#ffb43c30', '#ff8a2e26'], warm2: ['#ffb43c38', '#ff9a3a30'],
  pack: ['#383c42', '#4a5060'], packL: ['#69727d', '#77829a'],
  glow1: ['#ffc02e2e', '#ff9a3a2e'], glow2: ['#ffc02e38', '#ffae4638'], beam: ['#fff3c41f', '#ffe0a01c'],
  steam: ['#ffffffcc', '#d9def0aa'], page: ['#ffffff', '#e8e4da'], ember: ['#f26a1b', '#ffb03a'],
}
const NAMES = Object.keys(PAL)
const cls = name => {
  const i = NAMES.indexOf(name)
  if (i < 0) throw new Error(`no color ${name}`)
  return 'c' + i.toString(36)
}

export class Px {
  constructor() { this.b = new Array(W * H).fill(null); this.w = W }
  /** Copies another drawing in, `ox` pixels along. */
  blit(from, ox = 0, x0 = 0, x1 = from.w) { for (let y = 0; y < H; y++) for (let x = Math.max(0, x0); x < Math.min(from.w, x1); x++) { const c = from.b[y * from.w + x]; if (c) this.dot(x + ox, y, c) } return this }
  dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) this.b[y * W + x] = c; return this }
  get(x, y) { return this.b[y * W + x] }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, c); return this }
  /** A disc of radius r. */
  disc(cx, cy, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) this.dot(cx + i, cy + j, c); return this }
  /** An opening with a round head: w wide, h tall in all. */
  arch(x, y, w, h, c) {
    const r = w / 2
    for (let j = 0; j < h; j++) {
      const inset = j < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - (r - j - 0.5) ** 2))) : 0
      this.rect(x + inset, y + j, w - inset * 2, 1, c)
    }
    return this
  }
  /** A roof plane between two horizontal edges. */
  trap(xa, xb, y0, xc, xd, y1, c) {
    const n = y1 - y0
    for (let j = 0; j <= n; j++) {
      const l = Math.round(xa + (xc - xa) * j / n), r = Math.round(xb + (xd - xb) * j / n)
      this.rect(l, y0 + j, r - l, 1, c)
    }
    return this
  }
  stone(x, y, w, h, seed = 1) {
    const rnd = random(seed)
    this.rect(x, y, w, h, 'st1')
    for (let j = 0; j < h; j += 3) for (let i = (j / 3) % 2 ? -2 : 0; i < w; i += 5) {
      const q = rnd()
      if (q < 0.55) {
        const c = q < 0.3 ? 'st2' : 'st3', a = Math.max(0, i), z = Math.min(w, i + 4)
        this.rect(x + a, y + j, z - a, Math.min(2, h - j), c)
      }
    }
    return this
  }
  /** Tile courses over what's already painted in a roof color. */
  tiles(y0, y1, map) {
    for (let y = y0; y <= y1; y += 4) for (let x = 0; x < W; x++) {
      const to = map[this.get(x, y)]
      if (to && (x + (y >> 2) * 2) % 6 < 4) this.dot(x, y, to)
    }
    return this
  }
  /** One path per color for blocks, and stroked runs (far shorter to write) for lines a pixel thick. */
  svg() {
    const seen = new Uint8Array(W * H), out = new Map()
    const put = (c, kind, x, y, d, ex, ey) => {
      const key = c + ' ' + kind, at = out.get(key) ?? { d: '', x: 0, y: 0, c, kind }
      const hx = kind === 'v' ? 0.5 : 0, hy = kind === 'h' ? 0.5 : 0
      at.d += at.d ? `m${x - at.x}${y - at.y < 0 ? '' : ' '}${y - at.y}${d}` : `M${x + hx} ${y + hy}${d}`
      at.x = ex; at.y = ey
      out.set(key, at)
    }
    // Big flat colors go down first and run on underneath the smaller ones painted over them.
    const area = new Map()
    for (const c of this.b) if (c) area.set(c, (area.get(c) ?? 0) + 1)
    const clear = c => PAL[c].some(v => v.length > 7)
    const order = [...area.keys()].sort((p, q) => clear(p) - clear(q) || area.get(q) - area.get(p)), rank = new Map(order.map((c, i) => [c, i]))
    const ranks = Int16Array.from(this.b, c => (c ? rank.get(c) : -1)), solid = order.filter(c => !clear(c)).length
    order.forEach((c, me) => {
      const ok = i => ranks[i] === me ? !seen[i] || me < solid : me < solid && ranks[i] > me && ranks[i] < solid
      const mine = i => ranks[i] === me && !seen[i]
      const grow = (x, y, tall) => {
        let w = 1, h = 1
        const col = () => { if (x + w >= W) return false; for (let j = 0; j < h; j++) if (!ok((y + j) * W + x + w)) return false; return true }
        const row = () => { if (y + h >= H) return false; for (let i = 0; i < w; i++) if (!ok((y + h) * W + x + i)) return false; return true }
        if (tall) { while (row()) h++; while (col()) w++ } else { while (col()) w++; while (row()) h++ }
        const hasCol = i => { for (let j = 0; j < h; j++) if (mine((y + j) * W + x + i)) return true; return false }
        const hasRow = j => { for (let i = 0; i < w; i++) if (mine((y + j) * W + x + i)) return true; return false }
        while (w > 1 && !hasCol(w - 1)) w--
        while (h > 1 && !hasRow(h - 1)) h--
        let n = 0
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (mine((y + j) * W + x + i)) n++
        return { w, h, n }
      }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!mine(y * W + x)) continue
        const p = grow(x, y, false), q = grow(x, y, true), { w, h } = q.n > p.n ? q : p
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (ranks[(y + j) * W + x + i] === me) seen[(y + j) * W + x + i] = 1
        if (h === 1) put(c, 'h', x, y, `h${w}`, x + w, y)
        else if (w === 1) put(c, 'v', x, y, `v${h}`, x, y + h)
        else put(c, '', x, y, `h${w}v${h}h-${w}z`, x, y)
      }
    })
    return [...out.values()].map(({ c, kind, d }) => `<path class="${cls(c)}${kind ? ' s' : ''}" d="${d}"/>`).join('')
  }
}
export const layer = fn => { const p = new Px(); fn(p); return p.svg() }
export function random(seed) { let s = seed * 7919 + 17; return () => ((s = (s * 16807) % 2147483647) / 2147483647) }

// ---------- animation ----------
const pct = (t, T) => `${+(Math.min(1, Math.max(0, t / T)) * 100).toFixed(2)}%`

// ---------- cues: when things happen, for the storyboard's sounds ----------
let cues = []
export const cue = (kind, t, size = 0) => { cues.push([kind, +t.toFixed(2), Math.round(size)]) }
/** The cues noted since the last call. */
export const takeCues = () => { const taken = cues; cues = []; return taken }
/** Every finished picture's length in seconds and its cues. */
export const CUES = new Map()
export const noted = (svg, film) => { CUES.set(svg, { T: film.T, cues: takeCues() }); return svg }

export class Film {
  constructor(T) { this.T = T; this.css = ''; this.n = 0 }
  id() { return 'k' + this.n++ }
  /** Moves a group along keys [t, x, y, visible], a whole pixel at a time. */
  route(keys, rest) {
    const k = this.id(), { T } = this, seen = keys.map(q => q[3] ?? 1)
    // two keys on one percentage would merge, and the later one's opacity would leak along the whole route
    keys.forEach(([t], i) => { if (i && seen[i] !== seen[i - 1] && pct(t, T) === pct(keys[i - 1][0], T)) throw new Error(`keys at ${t}s merge in a ${T}s loop`) })
    const body = keys.map(([t, x, y], i) => {
      const next = keys[i + 1], o = seen[i]
      const n = next && seen[i + 1] === o ? Math.max(1, Math.abs(Math.round(next[1] - x)), Math.abs(Math.round(next[2] - y))) : 1
      // short hops share the group's own six steps, and opacity is named only where it changes
      const beat = n > 3 && n < 12 ? '' : `;animation-timing-function:steps(${n},end)`
      const edge = i === 0 || !next || seen[i - 1] !== o || seen[i + 1] !== o
      return `${pct(t, T)}{transform:translate(${Math.round(x)}px,${Math.round(y)}px)${edge ? `;opacity:${o}` : ''}${beat}}`
    }).join('')
    const r = rest ?? [0, 0, 0]
    this.css += `@keyframes ${k}{${body}}.${k}{transform:translate(${r[0]}px,${r[1]}px);opacity:${r[2] ?? 1};animation:${k} ${T}s steps(6,end) infinite}`
    return k
  }
  /** Fades a group in at `a` and out at `z`, once a loop. */
  light(a, z, { rest = 1, soft = 0.8, max = 1 } = {}) {
    const k = this.id(), { T } = this
    cue('lit', a); cue('dark', z)
    this.css += `@keyframes ${k}{0%,${pct(a, T)}{opacity:0}${pct(a + soft, T)},${pct(z, T)}{opacity:${max}}${pct(z + soft * 2, T)},100%{opacity:0}}.${k}{opacity:${rest * max};animation:${k} ${T}s linear infinite}`
    return k
  }
  /** Nudges a group by (dx, dy) and back, slowly. */
  sway(sec, dx, dy = 0, delay = 0) {
    const k = this.id()
    this.css += `@keyframes ${k}{0%,100%{transform:none}50%{transform:translate(${dx}px,${dy}px)}}.${k}{animation:${k} ${sec}s steps(${Math.max(Math.abs(dx), Math.abs(dy)) + 1},jump-none) ${-delay}s infinite}`
    return k
  }
  /** Three drawn poses, rocked back and forth: one class per pose; the middle rests visible. */
  rock(sec, delay = 0) {
    const k = this.id()
    this.css += `@keyframes ${k}a{0%{opacity:1}25%,100%{opacity:0}}@keyframes ${k}b{0%{opacity:0}25%{opacity:1}50%{opacity:0}75%,100%{opacity:1}}@keyframes ${k}c{0%{opacity:0}50%{opacity:1}75%,100%{opacity:0}}`
    return ['a', 'b', 'c'].map(p => {
      this.css += `.${k}${p}{opacity:${p === 'b' ? 1 : 0};animation:${k}${p} ${sec}s steps(1,end) ${-delay}s infinite}`
      return k + p
    })
  }
  /** Shows `n` frames in turn. Returns one class per frame; the first rests visible. */
  frames(n, sec) {
    const k = this.id()
    this.css += `@keyframes ${k}{0%{opacity:1}${+(100 / n + 2).toFixed(3)}%,100%{opacity:0}}`
    return Array.from({ length: n }, (_, i) => {
      const c = `${k}f${i}`
      this.css += `.${c}{opacity:${i ? 0 : 1};animation:${k} ${sec}s steps(1,end) ${+(-(sec - sec * i / n) % sec).toFixed(3)}s infinite}`
      return c
    })
  }
  drift(sec, from, to, rest = 0) {
    const k = this.id()
    this.css += `@keyframes ${k}{0%{transform:translate(${from}px,0)}100%{transform:translate(${to}px,0)}}.${k}{transform:translate(${rest}px,0);animation:${k} ${sec}s steps(${Math.abs(to - from)},end) ${-Math.round(sec * (rest - from) / (to - from))}s infinite}`
    return k
  }
  /** A speck that rises and fades. */
  rise(sec, dy, dx, delay, max = 1) {
    const k = this.id()
    this.css += `@keyframes ${k}{0%{transform:none;opacity:0}20%{opacity:${max}}100%{transform:translate(${dx}px,${-dy}px);opacity:0}}.${k}{opacity:0;animation:${k} ${sec}s linear ${-delay}s infinite}`
    return k
  }
  glimmer(sec, lo, hi, delay = 0) {
    const k = this.id()
    this.css += `@keyframes ${k}{0%,100%{opacity:${lo}}50%{opacity:${hi}}}.${k}{opacity:${hi};animation:${k} ${sec}s steps(6,jump-none) ${-delay}s infinite}`
    return k
  }
}
/** Keys for a hop from one spot to another over a crest `up` pixels above the higher one. */
export function hop(t, x0, y0, x1, y1, up, dur) {
  const top = Math.min(y0, y1) - up, n = 6, keys = []
  cue('hop', t, y0 - top); cue('land', t + dur)
  for (let i = 0; i <= n; i++) {
    const s = i / n
    const c = 2 * top - (y0 + y1) / 2
    keys.push([t + dur * s, x0 + (x1 - x0) * s, (1 - s) ** 2 * y0 + 2 * s * (1 - s) * c + s * s * y1])
  }
  return keys
}

// ---------- document ----------
export function svgDoc({ film, sky, body }) {
  const colors = [...new Set((sky + body).match(/class="c[0-9a-z]+(?=[" ])/g).map(m => m.slice(7)))]
    .map(c => { const [d, n] = PAL[NAMES[parseInt(c.slice(1), 36)]]; return d === n ? `.${c}{color:${d}}` : `.${c}{color:light-dark(${d},${n})}` }).join('')
  return noted(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" width="100%" height="100%"><style>svg{color-scheme:light dark}path{fill:currentColor}.s{fill:none;stroke:currentColor}${colors}${film.css}</style>${sky}${body}</svg>`, film)
}
export { cls }
