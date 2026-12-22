import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Mode, View } from '../types'
import { makeColors } from './make-colors.js'
import { BAR, FLAME, SCENES } from './scenes'

const SCENE = 'campus'
/** The flame moves to its next stop after this many finished turns. */
const TURNS_PER_STOP = 2

const stop = atom({ plugin: 'seu-ember', key: 'stop' } as const, 0)
const turns = atom({ plugin: 'seu-ember', key: 'turns' } as const, 0)
const isStaying = atom({ plugin: 'seu-ember', key: 'isStaying' } as const, false)
const view = atom({ plugin: 'seu-ember', key: 'view' } as const, 'bar' as View)
const light = atom({ plugin: 'seu-ember', key: 'mode' } as const, 'night' as Mode)

const { theme } = makeColors({
  label: 'SEU Ember',
  roles: { accent: '#ce0019', danger: '#a3164f', success: '#4f8f45', warning: '#b5740f', pro: '#1f86ad' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#171a23', 'surface-1': '#1d2029', 'surface-2': '#232732', 'surface-3': '#292d39',
        'text-primary': '#f3efe8', 'text-secondary': '#cdc9cf', 'text-muted': '#a19fae',
      },
    },
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e2ebf1', 'surface-1': '#edf3f7', 'surface-2': '#f7fafc',
        'text-primary': '#1d2026', 'text-secondary': '#383c42', 'text-muted': '#545c67',
      },
    },
  },
})

const colors: ThemeSetArgs['colors'] = {
  ...theme,
  inputs: {
    dark: { ...theme.inputs.dark, 'bg-user-message': '#2e2a38', 'text-user-message': '#f7f1e6' },
    light: { ...theme.inputs.light, 'bg-user-message': '#fdf6e6', 'text-user-message': '#1d2026' },
  },
}

// A message bubble with stepped, 3-point pixel corners.
const style: ThemeSetArgs['style'] = {
  Heading: { fontFamily: ['mono'], fontWeight: 'bold' },
  UserMessage: {
    color: 'text-user-message',
    backgroundColor: 'bg-user-message',
    paddingX: 16,
    paddingY: 12,
    shadow: { x: 3, y: 3, blur: 0, color: '#0006' },
    fill: {
      vector: {
        viewBox: 30,
        slice: 12,
        paths: [
          { d: 'M6 0H24V3H27V6H30V24H27V27H24V30H6V27H3V24H0V6H3V3H6Z', color: '#ce0019' },
          { d: 'M6 3H24V6H27V24H24V27H6V24H3V6H6Z', color: 'bg-user-message' },
        ],
      },
    },
  },
}

const lookFor = (mode: Mode, shown: View): ThemeSetArgs => ({
  colors,
  // No blur, so the pixels stay crisp; the tint is what keeps words readable.
  ...(shown === 'campus' ? { backdrop: { scene: SCENE, glass: { blur: 0, opacity: 0.74 } } } : {}),
  ...(mode === 'auto' ? {} : { overrideColorScheme: mode === 'night' ? 'dark' : 'light' }),
})

async function paint($: EngineInterface) {
  const saved = await $.store.get('mode')
  const mode = isMode(saved) ? saved : 'night'
  await update($, light, () => mode)
  const look = lookFor(mode, await read($, view))

  try {
    return await $.theme.set({ ...look, style })
  } catch (error) {
    // An older build takes no `style`: the campus still draws.
    $.ui.log(String(error))
    return await $.theme.set(look)
  }
}

const isMode = (value: unknown): value is Mode => value === 'night' || value === 'day' || value === 'auto'
async function show($: EngineInterface, to: View) {
  await $.store.set('view', to)
  await update($, view, () => to)
  await paint($)
}

// ---------- the flame in the sidebar ----------
// The sidebar draws no art of a mod's, only the chat's name, so that is where the flame goes while a turn runs.
const LIT = '🔥 '
const APP = 'ccd_session_mgmt'
/** The renames, one after another, so that a short turn can't put the flame out before it is lit. */
let renames: Promise<void> = Promise.resolve()

/** The chat's name, or undefined where the person typed it: the app would ask them about every change to that one. */
async function borrowedTitle($: EngineInterface) {
  const { content, isError } = await $.mcp.call(APP, 'get_session', { session_id: 'self' })
  const block = content.find(c => c.type === 'text')

  if (isError || block?.type !== 'text') {
    return undefined
  }
  const { title, label } = JSON.parse(String(block.text)) as { title?: string; label?: string }

  return title && /\((?:auto-generated title|title set by an agent)\)/.test(label ?? '') ? title : undefined
}

function burn($: EngineInterface, isLit: boolean) {
  renames = renames.then(async () => {
    const title = await borrowedTitle($)

    if (title !== undefined && title.startsWith(LIT) !== isLit) {
      await $.mcp.call(APP, 'set_session_title', { session_id: 'self', title: isLit ? LIT + title : title.slice(LIT.length) })
    }
  }).catch(error => $.ui.log(`sidebar flame: ${String(error)}`)) // the terminal, say, which has no sidebar
  $.session.waitUntil(renames, { label: 'sidebar flame' })
}

const nameOf = (index: number) => SCENES[index % SCENES.length]?.name ?? ''
const HELP = `Try /ember bar for the small campus on the message box, /ember campus for the full background, /ember next, /ember stay, /ember roam, /ember night, /ember day, /ember auto, or a stop: ${SCENES.filter(s => s.id !== 'campus').map(s => s.id).join(', ')}.`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'ember',
      description: 'Walk the flame along the message box, or open the campus behind the chat',
      argumentHint: '[bar | campus | next | stay | roam | night | day | auto | a stop]',
      immediate: true,
    })
    const saved = await $.store.get('view')
    await update($, view, () => (saved === 'campus' ? 'campus' : 'bar'))
    const set = await paint($)

    if (!set.isDrawn) {
      $.ui.log(set.reason)
    }
    // A flame left burning when the app closed in the middle of a turn.
    burn($, false)

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    // A new chat gets its name from the app during its first turn, so the flame waits for the second.
    if (e.agentId === undefined && (await $.session.messages()).some(m => m.role === 'assistant')) {
      burn($, true)
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      burn($, false)
    }

    // Subagents finish turns too; only the main conversation moves the flame.
    if (e.agentId === undefined && !(await read($, isStaying))) {
      const done = (await read($, turns)) + 1
      await update($, turns, () => done)

      if (done % TURNS_PER_STOP === 0) {
        await update($, stop, at => (at + 1) % SCENES.length)
      }
    }

    return next(e)
  })

  on('command.run', { command: 'ember' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()

    if (isMode(word)) {
      await $.store.set('mode', word)
      await paint($)

      return { text: word === 'auto' ? 'Colors now follow the app’s light or dark setting.' : `It’s ${word} now.` }
    }

    if (word === 'bar') {
      await show($, 'bar')

      return { text: 'The flame is out for a walk on your message box.' }
    }

    if (word === 'stay' || word === 'roam') {
      await update($, isStaying, () => word === 'stay')

      return { text: word === 'stay' ? `The flame is staying at ${nameOf(await read($, stop))}.` : 'The flame is roaming again.' }
    }
    const named = SCENES.findIndex(s => s.id === word)

    if (named >= 0 || word === 'next' || word === '') {
      const to = named >= 0 ? named : ((await read($, stop)) + 1) % SCENES.length
      await update($, stop, () => to)
      await show($, 'campus')

      return { text: `Next stop: ${nameOf(to)}.` }
    }

    return { text: HELP }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.hasSurvey || (await read($, view)) !== 'bar') {
      return next(e)
    }
    const { Box, Svg } = $.ui.resolve(e)

    // An image, not an interactive frame: it stays see-through and takes no clicks.
    const art = <Svg source={BAR[await read($, light)]} alt="A small pixel flame strolling over the rooftops of the SEU campus" />

    if (e.surface !== 'desktop') {
      return <Box justifyContent="center">{art}</Box>
    }

    // Desktop seats the band on a lighter card. The first Box covers it in the page's own color: sideways it runs
    // past the card, which clips it; downward it stops at the card's padding, 0.7 of a row, or the band would scroll.
    // The empty Box makes its parent a positioned one, so the art paints over the cover and not under it.
    return (
      <Box flexDirection="column">
        <Box key="cover" position="absolute" top={-2} bottom={-0.7} left={-6} right={-6} backgroundColor="userMessageBackground" />
        <Box justifyContent="center">
          <Box position="absolute" width={0} height={0} />
          {art}
        </Box>
      </Box>
    )
  })

  // The app shows this row only while a turn runs, so the flame lights and goes out with it. The words stay the app's.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }
    const { Box, Svg } = $.ui.resolve(e)

    return (
      <Box alignItems="center" gap={1}>
        <Svg source={FLAME} alt="" />
        {await next(e)}
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.scene !== SCENE || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const scene = SCENES[(await read($, stop)) % SCENES.length]

    if (scene === undefined) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene.svg} alt={`Pixel art of ${scene.name}, with a small flame exploring it`} isInteractive />
  })
}
