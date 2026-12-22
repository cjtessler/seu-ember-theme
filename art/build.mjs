// Writes the scenes into the mod: node build.mjs <mod folder>
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { SCENES } from './all.mjs'
import { bar, flame } from './bar.mjs'
const mod = process.argv[2]
if (!mod) throw new Error('usage: node build.mjs <mod folder>')
writeFileSync(join(mod, 'hooks/scenes.ts'), `// Built by art/build.mjs. Edit the art there, not here.
export type Scene = { id: string; name: string; svg: string }
/** The low skyline for the message box, in each set of colors. */
export const BAR = {
${['night', 'day', 'auto'].map(m => `  ${m}: ${JSON.stringify(bar(m))},`).join('\n')}
} as const
/** The flame that burns beside the words while Claude works. */
export const FLAME = ${JSON.stringify(flame())}
export const SCENES: readonly Scene[] = [
${SCENES.map(({ id, name, svg }) => `  { id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}, svg: ${JSON.stringify(svg)} },`).join('\n')}
]
`)
console.log('bar'.padEnd(12), bar().length)
console.log('flame'.padEnd(12), flame().length)
for (const s of SCENES) console.log(s.id.padEnd(12), s.svg.length)
