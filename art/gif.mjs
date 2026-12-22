// Plays a scene without a browser and writes it as a GIF: node gif.mjs [name...]
import { writeFileSync, mkdirSync } from 'node:fs'
import { SCENES } from './scenes.mjs'
import { campus } from './campus.mjs'

const W = 384, H = 240
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length > 7 ? parseInt(h.slice(7, 9), 16) / 255 : 1)
const night = v => v.replace(/light-dark\([^,]+,([^)]+)\)/, '$1')

// ---------- reading the scene ----------
function parse(svg) {
  const css = svg.match(/<style>(.*?)<\/style>/s)[1], rules = {}, films = {}
  let rest = css.replace(/@keyframes (\w+)\{((?:[^{}]+\{[^{}]*\})*)\}/g, (_, name, body) => {
    const stops = []
    for (const [, sel, decl] of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const s of sel.split(',')) stops.push({ at: s === 'from' ? 0 : parseFloat(s) / 100, ...props(decl) })
    films[name] = stops.sort((a, b) => a.at - b.at)
    let o; for (const s of stops) { if (s.opacity !== undefined) o = s.opacity; else if (o !== undefined) s.opacity = o }
    return ''
  })
  for (const [, name, decl] of rest.matchAll(/\.(\w+)\{([^{}]*)\}/g)) rules[name] = { ...rules[name], ...props(decl) }
  const root = { tag: 'root', a: {}, kids: [] }, stack = [root], ids = {}
  for (const [, close, tag, attrs, self] of svg.replace(/<style>.*?<\/style>/s, '').matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
    if (close) { stack.pop(); continue }
    const a = Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]))
    const node = { tag, a, kids: [] }
    if (a.id) ids[a.id] = node
    if (a.transform) node.tf = offset(a.transform)
    if (tag === 'path' && a['stroke-dasharray'] && a.class) { const [, x, y, end] = a.d.match(/M([\d.]+) ([\d.]+)H(\d+)/).map(Number), [on, off] = a['stroke-dasharray'].split(' ').map(Number), w = +a['stroke-width']; node.rects = []; for (let i = x; i < end; i += on + off) node.rects.push([i, y - w / 2, on, w]) }
    else if (tag === 'path') node.rects = rects(a.d, a.class?.endsWith(' s'))
    stack.at(-1).kids.push(node)
    if (!self) stack.push(node)
  }
  const color = {}
  for (const [n, r] of Object.entries(rules)) if (r.color) color[n] = hex(night(r.color))
  return { root, ids, rules, films, color }
}
function props(decl) { const o = {}; for (const d of decl.split(';')) { const i = d.indexOf(':'); if (i > 0) o[d.slice(0, i)] = d.slice(i + 1) } return o }
function offset(s) { const o = { x: 0, y: 0, f: 1 }; const m = s?.match(/translate\((-?[\d.]+)(?:px)?(?:, ?(-?[\d.]+)(?:px)?)?\)/); if (m) { o.x = +m[1]; o.y = +(m[2] ?? 0) } if (s?.includes('scale(-1')) o.f = -1; return o }
function rects(d, stroked) {
  const out = []; let x = 0, y = 0
  for (const [, c, args] of d.matchAll(/([MmhvzHV])([^MmhvzHV]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+/g) || []).map(Number)
    if (c === 'M') [x, y] = n
    else if (c === 'm') { x += n[0]; y += n[1] }
    else if (stroked) { if (c === 'h') { out.push([x, y - 0.5, n[0], 1]); x += n[0] } else if (c === 'v') { out.push([x - 0.5, y, 1, n[0]]); y += n[0] } }
    else if (c === 'h' && n[0] > 0) out.push([x, y, n[0], 0])
    else if (c === 'v') out.at(-1)[3] = n[0]
  }
  return out
}

// ---------- playing it ----------
function pose(doc, name, t) {
  const r = doc.rules[name]
  if (!r) return null
  let o = r.opacity === undefined ? 1 : +r.opacity, tf = offset(r.transform)
  if (r.animation) {
    const [film, dur, ...more] = r.animation.split(/ (?![^(]*\))/), T = parseFloat(dur)
    const timing = more.find(m => m.startsWith('steps') || m === 'linear') ?? 'linear', delay = more.find(m => /^-?[\d.]+s$/.test(m))
    let u = (((t - parseFloat(delay ?? '0')) % T) + T) % T / T
    const stops = doc.films[film]; let i = 0
    while (i < stops.length - 2 && stops[i + 1].at <= u) i++
    const a = stops[i], b = stops[i + 1] ?? a, span = b.at - a.at
    const p = ease(a['animation-timing-function'] ?? timing, span > 0 ? Math.min(1, (u - a.at) / span) : 1)
    const mix = (m, n) => m + (n - m) * p
    if (a.opacity !== undefined || b.opacity !== undefined) o = mix(+(a.opacity ?? 1), +(b.opacity ?? 1))
    if (a.transform || b.transform) { const m = offset(a.transform), n = offset(b.transform); tf = { x: mix(m.x, n.x), y: mix(m.y, n.y), f: 1 } }
  }
  return { o, tf }
}
function ease(fn, p) { const m = fn.match(/steps\((\d+)(?:, ?([\w-]+))?\)/); if (!m) return p; const n = +m[1]; return m[2] === 'jump-none' ? Math.min(n - 1, Math.floor(p * n)) / Math.max(1, n - 1) : Math.min(n, Math.floor(p * n + 1e-6)) / n }
function draw(doc, t, buf) {
  const paint = (rs, [r, g, b, a], x, y, f, o) => {
    a *= o
    if (a <= 0.004) return
    for (const [rx, ry, rw, rh] of rs) {
      const x0 = Math.max(0, Math.round(f > 0 ? x + rx : x - rx - rw)), y0 = Math.max(0, Math.round(y + ry)), x1 = Math.min(W, Math.round(f > 0 ? x + rx + rw : x - rx)), y1 = Math.min(H, Math.round(y + ry + rh))
      for (let j = y0; j < y1; j++) for (let i = x0, q = (j * W + x0) * 3; i < x1; i++, q += 3) {
        if (a >= 0.996) { buf[q] = r; buf[q + 1] = g; buf[q + 2] = b } else { buf[q] += (r - buf[q]) * a; buf[q + 1] += (g - buf[q + 1]) * a; buf[q + 2] += (b - buf[q + 2]) * a }
      }
    }
  }
  const walk = (n, x, y, f, o) => {
    if (n.tag === 'defs' || n.tag === 'clipPath') return
    if (n.tf) { x += f * n.tf.x; y += n.tf.y; f *= n.tf.f }
    if (n.a.class && n.tag === 'g') { const p = pose(doc, n.a.class, t); if (p) { o *= p.o; if (o <= 0.004) return; x += f * p.tf.x; y += p.tf.y } }
    if (n.tag === 'use') { const id = doc.ids[n.a.href.slice(1)]; return walk({ ...id, tag: 'g' }, x + f * +(n.a.x ?? 0), y, f, o) }
    if (n.tag === 'rect') { const c = hex(night(n.a.style.slice(5))); return paint([[+n.a.x, +n.a.y, +n.a.width, +n.a.height]], c, x, y, f, o) }
    if (n.tag === 'path') {
      if (n.a['stroke-dasharray'] && n.a.style) { // the dithered edge between sky bands
        const [on, off] = n.a['stroke-dasharray'].split(' ').map(Number), c = hex(night(n.a.style.slice(7))), row = Math.floor(+n.a.d.match(/M0 ([\d.]+)/)[1]), rs = []
        for (let i = -(+n.a['stroke-dashoffset']); i < W; i += on + off) rs.push([i, row, on, 1])
        return paint(rs, c, x, y, f, o)
      }
      const c = doc.color[n.a.class?.split(' ')[0]]; return c && paint(n.rects, c, x, y, f, o)
    }
    for (const kid of n.kids) walk(kid, x, y, f, o)
  }
  walk(doc.root, 0, 0, 1, 1)
}

// ---------- GIF ----------
function palette(frames) {
  const seen = new Map()
  for (const f of frames) for (let i = 0; i < f.length; i += 3) { const k = f[i] >> 2 << 12 | f[i + 1] >> 2 << 6 | f[i + 2] >> 2; seen.set(k, (seen.get(k) ?? 0) + 1) }
  const rgb = k => [(k >> 12) * 4 + 2, (k >> 6 & 63) * 4 + 2, (k & 63) * 4 + 2]
  // median cut, weighted so small bright things such as the flame keep their colors
  let boxes = [[...seen].map(([k, n]) => [...rgb(k), Math.sqrt(n)])]
  const spread = b => { let best = 0, ch = 0; for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const p of b) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c] } if (hi - lo > best) { best = hi - lo; ch = c } } return [best, ch] }
  while (boxes.length < 255) {
    let pick = -1, score = 0, ch = 0
    boxes.forEach((b, i) => { if (b.length < 2) return; const [s, c] = b.s ??= spread(b), w = s * Math.log2(b.length + 1); if (w > score) { score = w; pick = i; ch = c } })
    if (pick < 0) break
    const b = boxes[pick].sort((m, n) => m[ch] - n[ch]), total = b.reduce((s, p) => s + p[3], 0)
    let run = 0, cut = 1
    for (let i = 0; i < b.length - 1; i++) { run += b[i][3]; cut = i + 1; if (run >= total / 2) break }
    boxes.splice(pick, 1, b.slice(0, cut), b.slice(cut))
  }
  const colors = boxes.map(b => { const n = b.reduce((s, p) => s + p[3], 0); return [0, 1, 2].map(c => Math.round(b.reduce((s, p) => s + p[c] * p[3], 0) / n)) })
  const near = new Map()
  return { colors, index(r, g, b) { const k = r >> 1 << 14 | g >> 1 << 7 | b >> 1; let v = near.get(k); if (v === undefined) { let best = 1e9; colors.forEach((c, i) => { const d = (c[0] - r) ** 2 * 2 + (c[1] - g) ** 2 * 3 + (c[2] - b) ** 2; if (d < best) { best = d; v = i } }); near.set(k, v) } return v } }
}
function lzw(px) {
  const out = [], bytes = []
  let bits = 0, n = 0, size = 9, next = 258, table = new Map()
  const emit = c => { bits |= c << n; n += size; while (n >= 8) { bytes.push(bits & 255); bits >>>= 8; n -= 8 } }
  emit(256)
  let cur = px[0]
  for (let i = 1; i < px.length; i++) {
    const key = cur << 8 | px[i], hit = table.get(key)
    if (hit !== undefined) { cur = hit; continue }
    emit(cur)
    if (next < 4096) { table.set(key, next++); if (next > 1 << size && size < 12) size++ } else { emit(256); table = new Map(); next = 258; size = 9 }
    cur = px[i]
  }
  emit(cur); emit(257); if (n > 0) bytes.push(bits & 255)
  for (let i = 0; i < bytes.length; i += 255) { const c = bytes.slice(i, i + 255); out.push(c.length, ...c) }
  out.push(0)
  return Buffer.from(out)
}
export function gif({ svg, from, to, fps, speed = 1, scale = 2 }) {
  const doc = parse(svg), count = Math.round((to - from) / speed * fps), frames = []
  for (let i = 0; i < count; i++) { const b = new Float32Array(W * H * 3); draw(doc, from + i / fps * speed, b); frames.push(Uint8Array.from(b, Math.round)) }
  const pal = palette(frames.filter((_, i) => i % Math.max(1, Math.floor(count / 40)) === 0)), CLEAR = 255
  const table = Buffer.alloc(768); pal.colors.forEach((c, i) => table.set(c, i * 3))
  const u16 = n => [n & 255, n >> 8], parts = [Buffer.from('GIF89a'), Buffer.from([...u16(W * scale), ...u16(H * scale), 0xf7, 0, 0]), table, Buffer.from([0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0])]
  let last = null, delay = Math.round(100 / fps)
  for (const f of frames) {
    const idx = new Uint8Array(W * H)
    for (let i = 0; i < idx.length; i++) idx[i] = pal.index(f[i * 3], f[i * 3 + 1], f[i * 3 + 2])
    let x0 = 0, y0 = 0, x1 = W - 1, y1 = H - 1
    if (last) {
      x0 = W; y0 = H; x1 = 0; y1 = 0
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (idx[y * W + x] !== last[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
      if (x1 < x0) x0 = x1 = y0 = y1 = 0
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint8Array(w * h * scale * scale)
    for (let y = 0; y < h * scale; y++) for (let x = 0; x < w * scale; x++) { const q = (y0 + (y / scale | 0)) * W + x0 + (x / scale | 0); px[y * w * scale + x] = last && last[q] === idx[q] ? CLEAR : idx[q] }
    parts.push(Buffer.from([0x21, 0xf9, 4, 0x05, ...u16(delay), CLEAR, 0, 0x2c, ...u16(x0 * scale), ...u16(y0 * scale), ...u16(w * scale), ...u16(h * scale), 0, 8]), lzw(px))
    last = idx
  }
  parts.push(Buffer.from([0x3b]))
  return { data: Buffer.concat(parts), count, frames }
}

const long = campus({ pace: 1 })
const scene = id => SCENES.find(s => s.id === id).svg
const JOBS = {
  'ember-campus-walk': { svg: long.svg, from: 0, to: long.T, fps: 10, speed: 2 },
  'ember-bonfire': { svg: scene('bonfire'), from: 0, to: 42, fps: 10, speed: 1.5 },
  'ember-bush-chapel': { svg: scene('chapel'), from: 0, to: 40, fps: 10, speed: 1.5 },
}
const out = new URL('../gifs/', import.meta.url)
mkdirSync(out, { recursive: true })
const want = process.argv.slice(2)
for (const [name, job] of Object.entries(JOBS)) {
  if (want.length && !want.includes(name)) continue
  const { data, count } = gif(job)
  writeFileSync(new URL(name + '.gif', out), data)
  console.log(name.padEnd(20), count, 'frames', (count / job.fps).toFixed(1) + 's', (data.length / 1048576).toFixed(1) + ' MB')
}
