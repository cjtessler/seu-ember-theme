// Writes ../storyboard.html: every stop, four beats each, frozen from the real scenes.
import { readFileSync, writeFileSync } from 'node:fs'
import { SCENES, WALK } from './all.mjs'
import { emberFrames } from './props.mjs'
import { bar, emberFrames as smallFrames, standsAt } from './bar.mjs'
import { CUES, PAL, cls, layer } from './engine.mjs'

// [seconds, x, y of the frame's top left, caption]; a frame is 160 by 100 pixels of the scene
const at = (name, plus) => +(WALK.marks[name] + plus).toFixed(1)
const BEATS = {
  campus: ['One long walk past everything. The camera follows the flame from rooftop to rooftop, and windows light up as it goes by.', [
    [at('welcome', 8), 0, 0, 'Up the wings of the Welcome Center to the tower.'],
    [at('buenaVida', 6), 0, 0, 'Over the fountain, then across Buena Vida.'],
    [at('union', 3.5), 0, 0, 'Off the café umbrellas and onto the Student Union.'],
    [at('victory', 9), 0, 0, 'Along the Victory Field arcade, then home to the fire.']]],
  bonfire: ['The night starts in the fire pit by Lake Bonny, with campus lit up across the water.', [
    [4.0, 40, 96, 'The flame leaps clear of the bonfire, over the string lights.'],
    [9, 78, 116, 'It lands on a log and warms up beside the marshmallows.'],
    [21, 206, 92, 'At the water’s edge it spots the chapel and Buena Vida.'],
    [34.2, 40, 90, 'Tour done, it dives home and the whole fire flares.']]],
  welcome: ['First stop is the front door: stone piers, maroon canopy, tall arched window.', [
    [7.4, 0, 104, 'A quick hop onto the entrance wall to get its bearings.'],
    [24, 156, 86, 'Inside, floors light from the bottom up and it waves from the arch.'],
    [30, 156, 40, 'Out on the tower roof for the view.'],
    [34, 224, 46, 'Down by way of the east wing.']]],
  chapel: ['Six-sided tile roof, a cupola with a cross, live oaks hung with moss.', [
    [8.4, 18, 104, 'A rest on the bench while the oak sways overhead.'],
    [17.6, 156, 96, 'The doors glow, then the narrow windows either side.'],
    [26, 156, 22, 'It settles by the cross and the cupola shines out over campus.'],
    [31.9, 192, 72, 'Then bounces down the roof, tile by tile.']]],
  'buena-vida': ['Four floors, two stone stair towers, and the plaza fountain out front.', [
    [5.7, 0, 100, 'One long jump clears the fountain statue.'],
    [18.6, 90, 74, 'Its light climbs the stairwell window as each floor wakes.'],
    [25, 88, 22, 'Up top, the first tower is its own.'],
    [28.3, 152, 22, 'A running leap carries it to the second.']]],
  library: ['Glass walls, tall shelves, and the quietest stop on the route.', [
    [7.6, 8, 104, 'A pause outside, on its best behavior.'],
    [21, 112, 96, 'Reading lamps come on in the west room.'],
    [24.9, 112, 96, 'It climbs the lower shelf for the good books.'],
    [35, 196, 96, 'East room next, with loose pages drifting up.']]],
  union: ['Coffee stop: red umbrellas, bougainvillea, and the tall arched window.', [
    [9, 22, 104, 'A table by the steam from a fresh cup.'],
    [21.6, 168, 82, 'Out on the balcony ledge, pacing under the arch.'],
    [31, 102, 30, 'The bell tower lantern lights beneath it.'],
    [35.1, 172, 40, 'One big bounce over the hall roof.']]],
  victory: ['Last stop, under the stadium lights.', [
    [6.0, 24, 88, 'It jumps for joy as the light masts warm up.'],
    [17.9, 120, 92, 'The gate arches glow open.'],
    [20.8, 120, 26, 'On top of the gate, embers go up over the field.'],
    [31.2, 212, 72, 'A lap along the arcade, then back to the bonfire.']]],
}

// The small campus on the message box; a frame is 120 by 34 pixels of the strip
const BAR = SCENES.length
const STRIP = [
  [standsAt(38), 0, 'Ember starts on the Welcome Center tower, and the windows below light up.'],
  [standsAt(102), 44, 'Up the chapel roof to stand on the cupola.'],
  [standsAt(330), 240, 'At the Victory Field gate the whole campus is lit.'],
  [standsAt(151, standsAt(330)), 100, 'On the way home, each building goes dark behind it.']]

const PICTURES = [...SCENES.map(s => s.svg), bar('auto')]
// Where a scene can hear the fire or the fountain, as [from, to] in seconds
const NEAR = {
  campus: { fire: [[0, 9], [at('home', -7), WALK.T]], water: [[at('buenaVida', -6), at('buenaVida', 5)]] },
  bonfire: { fire: [[0, 42]] },
  'buena-vida': { water: [[0, 48]] },
}
const SOUNDS = PICTURES.map((svg, i) => {
  const { T, cues } = CUES.get(svg), id = SCENES[i]?.id, last = {}
  let step = 0
  const list = cues.sort((a, b) => a[1] - b[1]).filter(([kind, t]) => {
    // the bonfire's one light is the flare, which has its own sound; and windows that wake together chime once
    if (id === 'bonfire' && (kind === 'lit' || kind === 'dark')) return false
    if (last[kind] !== undefined && t - last[kind] < 0.3) return false
    last[kind] = t
    return true
  }).map(([kind, t, size]) => kind === 'lit' ? [kind, t, step++] : [kind, t, size])
  return { T, cues: list, ...NEAR[id] }
})

// The title, in letters drawn on the same grid
const FONT = { E: '11111|10000|10000|11110|10000|10000|11111', M: '10001|11011|10101|10101|10001|10001|10001', B: '11110|10001|10001|11110|10001|10001|11110', R: '11110|10001|10001|11110|10100|10010|10001', S: '01111|10000|10000|01110|00001|00001|11110', N: '10001|11001|10101|10011|10001|10001|10001', I: '111|010|010|010|010|010|111', G: '01111|10000|10000|10011|10001|10001|01111', H: '10001|10001|10001|11111|10001|10001|10001', T: '11111|00100|00100|00100|00100|00100|00100', O: '01110|10001|10001|10001|10001|10001|01110', U: '10001|10001|10001|10001|10001|10001|01110', "'": '1|1|0|0|0|0|0', ' ': '000|000|000|000|000|000|000' }
function lettering(text) {
  let x = 0, d = ''
  for (const ch of text) { const rows = FONT[ch].split('|'); rows.forEach((r, y) => [...r].forEach((b, i) => { if (b === '1') d += `M${x + i} ${y}h1v1h-1z` })); x += rows[0].length + 1 }
  return `<svg class="title" viewBox="0 0 ${x} 8" role="img" aria-label="${text}" shape-rendering="crispEdges"><path d="${d}" transform="translate(.5 .75)" fill="#5e0010"/><path d="${d}" fill="#fff2b8"/></svg>`
}
const flat = Object.keys(PAL).map(n => `.sprite .${cls(n)}{color:${PAL[n][1]}}`).join('')
const sprites = emberFrames().map(f => `<svg class="sprite" viewBox="-1 -1 18 21" shape-rendering="crispEdges" aria-hidden="true">${f}</svg>`).join('')
const small = smallFrames().map(f => `<svg class="sprite small" viewBox="-1 -1 18 21" shape-rendering="crispEdges" aria-hidden="true"><g transform="translate(4,8)">${f}</g></svg>`).join('')
const swatch = (hex, name, use) => `<li><i style="background:${hex}"></i><b>${name}</b><span>${use}</span><code>${hex}</code></li>`

const stops = SCENES.map((s, i) => {
  const [intro, beats] = BEATS[s.id]
  return `<section aria-labelledby="${s.id}"><header><h2 id="${s.id}">${s.name}</h2><p>${intro}</p></header><ol>${beats.map(([t, x, y, text]) => `<li><button class="shot" data-s="${i}" data-t="${t}" data-v="${s.id === 'campus' ? '0 0 384 240' : `${x} ${y} 160 100`}" aria-label="Play from here: ${text}"></button><p>${text}</p></li>`).join('')}</ol></section>`
}).join('')

const strip = `<section aria-labelledby="bar"><header><h2 id="bar">On the message box</h2><p>This is how the theme opens. The six buildings shrink to a low skyline along the top of the message box, faded into the chat behind them, and a smaller Ember strolls over the roofs.</p></header>
<div class="chat"><p>The last line of a reply sits here.</p><div class="strip" id="strip"></div><div class="box">Message box</div></div>
<ol>${STRIP.map(([t, x, text]) => `<li><button class="shot low" data-s="${BAR}" data-t="${t}" data-v="${x} 0 120 34" aria-label="Play from here: ${text}"></button><p>${text}</p></li>`).join('')}</ol></section>`

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ember's Night Out: theme and storyboard</title><style>
:root{--night:#171a23;--raise:#232732;--line:#3a3f4e;--text:#f3efe8;--soft:#cdc9cf;--red:#ce0019;--fire:#ffc45a}
*{box-sizing:border-box}body{margin:0;background:var(--night);color:var(--text);font:16px/1.6 Verdana,"DejaVu Sans",sans-serif}
.hero{position:relative;height:min(78vh,62.5vw);min-height:380px;overflow:hidden}.hero .stage{position:absolute;inset:0}
.title{position:absolute;left:clamp(20px,4vw,64px);top:clamp(20px,4vw,56px);width:min(62vw,680px);height:auto}
main{max-width:1320px;margin:0 auto;padding:0 clamp(20px,4vw,64px) 80px}
.lead{max-width:62ch;margin:40px 0 0;font-size:18px}.row{display:flex;flex-wrap:wrap;gap:12px;margin:24px 0 0}
.key{font:inherit;color:var(--text);background:var(--raise);border:3px solid var(--line);padding:8px 16px;cursor:pointer}.key[aria-pressed=true]{border-color:var(--red)}
.key:focus-visible,.shot:focus-visible{outline:3px solid var(--fire);outline-offset:3px}
#sound{position:fixed;z-index:1;bottom:16px;right:16px}section{margin-top:72px}h2{font-size:26px;line-height:1.25;margin:0}section header p{margin:6px 0 0;color:var(--soft);max-width:70ch}
ol{list-style:none;margin:20px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}ol p{margin:10px 0 0;font-size:14px;line-height:1.5;color:var(--soft)}
.shot{display:block;width:100%;aspect-ratio:16/10;padding:0;border:3px solid var(--line);background:#10131d;cursor:pointer;overflow:hidden}.shot:hover,.shot.on{border-color:var(--red)}
.shot div,.stage{pointer-events:none}.shot div{width:100%;height:100%}
.shot.low{aspect-ratio:120/34;background:var(--chat)}.chat{--w:720px;margin-top:20px;padding:20px;background:var(--chat);border:3px solid var(--line);color:var(--ink)}.chat>*{max-width:var(--w);margin:0 auto}.chat p{font-size:14px}.strip{aspect-ratio:360/34}.box{border:1px solid #8886;border-radius:14px;background:var(--field);padding:14px 16px 34px;font-size:14px}
body{--chat:#171a23;--field:#232732;--ink:#cdc9cf}body.light{--chat:#edf3f7;--field:#fff;--ink:#383c42}
.sheet{display:flex;flex-wrap:wrap;gap:20px;margin-top:20px}.sprite path{fill:currentColor}.sprite path.s{fill:none;stroke:currentColor}.sprite{width:128px;background:var(--raise);border:3px solid var(--line)}${flat}
.pal{list-style:none;margin:20px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px 24px}.pal li{display:grid;grid-template-columns:48px 1fr;column-gap:14px;font-size:14px;line-height:1.45}.pal i{grid-row:1/4;width:48px;height:60px;border:3px solid var(--line)}.pal span{color:var(--soft)}
code{font-family:"Cascadia Mono",Consolas,monospace;font-size:14px}dl{margin:20px 0 0;display:grid;grid-template-columns:max-content 1fr;gap:10px 28px}dt{color:var(--fire)}dd{margin:0;color:var(--soft)}
@media(max-width:900px){ol{grid-template-columns:1fr 1fr}}@media(max-width:560px){dl{grid-template-columns:1fr;gap:2px}dd{margin-bottom:12px}.title{width:84vw}}
</style></head><body>
<button class="key" id="sound">Turn sound on</button>
<div class="hero"><div class="stage" id="hero"></div>${lettering("EMBER'S NIGHT OUT")}</div>
<main><p class="lead">A pixel art theme for the Claude desktop app, set on Southeastern University’s campus after dark. A small flame climbs out of the bonfire, runs the rooftops of six campus buildings, and comes home. It lives on the edge of your message box, or fills the space behind your chat.</p>
<div class="row"><button class="key" id="night" aria-pressed="true">Night</button><button class="key" id="day" aria-pressed="false">Day</button></div>
<p style="color:var(--soft);margin:20px 0 0;font-size:14px">Select any frame to play the scene from that moment. With the sound on, you hear whichever scene is playing.</p>
${strip}
${stops}
<section><header><h2>The flame</h2><p>Sixteen pixels wide, with a slate backpack for its first year. Four frames, just under a second a cycle.</p></header><div class="sheet">${sprites}</div>
<p style="color:var(--soft);margin:28px 0 0;max-width:70ch">For the message box it’s redrawn nine pixels wide, about half as tall as the buildings. The backpack stays home.</p><div class="sheet">${small}</div></section>
<section><header><h2>Colors</h2><p>The red and slate come from seu.edu. The rest comes from the buildings and the fire.</p></header><ul class="pal">
${swatch('#ce0019', 'SEU red', 'Buttons, links, message edges')}${swatch('#171a23', 'Night slate', 'The app’s background')}${swatch('#232732', 'Porch slate', 'Panels and menus')}${swatch('#ffc45a', 'Lit window', 'Windows, lamps, the fire’s heart')}${swatch('#c87642', 'Roof tile', 'Chapel and Student Union roofs')}${swatch('#e6d2aa', 'Stucco', 'Campus walls by day')}${swatch('#4f8f45', 'Live oak', 'Success and added lines')}${swatch('#1f86ad', 'Lake Bonny', 'Highlights in code')}</ul></section>
<section><header><h2>In the app</h2><p>The theme opens at night with the small campus on the message box. Opening a full scene hides it; there, the flame moves to its next stop after every second finished reply.</p></header><dl>
<dt><code>/ember bar</code></dt><dd>The small campus on the message box.</dd><dt><code>/ember campus</code></dt><dd>The long walk, full size behind the chat.</dd><dt><code>/ember next</code></dt><dd>Send the flame to the next stop now.</dd><dt><code>/ember chapel</code></dt><dd>Go straight to a stop: ${SCENES.slice(1).map(s => `<code>${s.id}</code>`).join(', ')}.</dd><dt><code>/ember stay</code></dt><dd>Keep it where it is. <code>/ember roam</code> lets it move again.</dd><dt><code>/ember day</code></dt><dd>Switch to daylight. <code>/ember night</code> brings back the dark, and <code>/ember auto</code> follows the app’s setting.</dd></dl></section>
<p style="margin-top:72px">An unofficial fan project, not made or endorsed by Southeastern University. <a href="https://github.com/cjtessler/seu-ember-theme" style="color:inherit">Get the theme on GitHub</a>.</p>
</main><script>
${readFileSync(new URL('sound.js', import.meta.url), 'utf8')}
const S=${JSON.stringify(PICTURES).replace(/<\//g, '<\\/')},CUES=${JSON.stringify(SOUNDS)};
let mode='dark';const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(host,i,t,view,play){const r=host.shadowRoot||host.attachShadow({mode:'open'});let s=S[i].replace('color-scheme:light dark','color-scheme:'+mode);s=s.replace(/ width="720" height="\\d+"/,' width="100%" height="100%"');if(view)s=s.replace(/viewBox="[^"]*"/,'viewBox="'+view+'"');r.innerHTML=s;const moves=r.getAnimations();for(const a of moves){a.currentTime=t*1000;if(!play)a.pause()}host.scene=i;host.clock=play?moves[0]:null}
const shots=[...document.querySelectorAll('.shot')];shots.forEach(b=>b.append(document.createElement('div')))
const still=b=>draw(b.firstChild,+b.dataset.s,+b.dataset.t,b.dataset.v,false)
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){still(e.target);seen.unobserve(e.target)}}),{rootMargin:'400px'})
function all(){document.body.classList.toggle('light',mode==='light');draw(hero,0,4,null,!calm);draw(strip,S.length-1,3,null,!calm);shots.forEach(b=>{b.classList.remove('on');seen.unobserve(b);const y=b.getBoundingClientRect();if(y.bottom>-400&&y.top<innerHeight+400)still(b);else seen.observe(b)})}
shots.forEach(b=>b.onclick=()=>{const was=b.classList.contains('on');shots.forEach(o=>{if(o.classList.contains('on')){o.classList.remove('on');still(o)}});if(!was){b.classList.add('on');draw(b.firstChild,+b.dataset.s,+b.dataset.t-1.5,null,true)}})
const hero=document.getElementById('hero'),strip=document.getElementById('strip')
for(const [id,m] of [['night','dark'],['day','light']])document.getElementById(id).onclick=()=>{mode=m;night.setAttribute('aria-pressed',m==='dark');day.setAttribute('aria-pressed',m==='light');all()}
all()

// ---------- sound: off until asked for, and always the one scene that is playing ----------
const button=document.getElementById('sound')
let audio=null,sounds=null,isOn=false,heard=null,upTo=0
const inView=e=>{const r=e.getBoundingClientRect();return r.bottom>innerHeight*.15&&r.top<innerHeight*.85}
/** What is audible: the frame that was picked, or else the title scene or the strip, whichever is in view. */
const source=()=>{const shot=document.querySelector('.shot.on');return shot?shot.firstChild:[hero,strip].find(e=>e.clock&&inView(e))}
function listen(){
  const host=source()
  if(!host?.clock){sounds.ambience({});heard=null;return}
  const {T,cues,fire=[],water=[]}=CUES[host.scene],now=host.clock.currentTime/1000%T,AHEAD=.25
  if(heard!==host.clock){heard=host.clock;upTo=now}
  // a loop that has just come round starts its list again
  if(upTo-now>AHEAD*2)upTo-=T
  // after a stall, skip what was missed
  if(now-upTo>1)upTo=now
  const end=now+AHEAD
  for(const [kind,t,size] of cues)for(const at of [t-T,t,t+T])if(at>=upTo&&at<end)sounds.play[kind](audio.currentTime+Math.max(0,at-now),size)
  upTo=end
  const near=spans=>spans.some(([a,z])=>now>=a&&now<z)?1:0
  sounds.ambience({fire:near(fire)*.35,water:near(water)*.7,[mode==='dark'?'crickets':'birds']:host===strip?.35:.6})
}
button.onclick=async()=>{
  isOn=!isOn;button.textContent=isOn?'Turn sound off':'Turn sound on'
  if(!isOn){audio?.suspend();return}
  if(!audio){audio=new AudioContext();const master=audio.createGain(),limit=audio.createDynamicsCompressor();master.gain.value=.6;master.connect(limit).connect(audio.destination);sounds=makeSounds(audio,master);setInterval(()=>{if(isOn&&!document.hidden)listen()},100)}
  heard=null;await audio.resume();listen()
}
document.addEventListener('visibilitychange',()=>{if(isOn){heard=null;document.hidden?audio.suspend():audio.resume()}})
</script></body></html>`
writeFileSync(new URL('../storyboard.html', import.meta.url), html)
console.log('storyboard.html', Math.round(html.length / 1024) + ' KB')
