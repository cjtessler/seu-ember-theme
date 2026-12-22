import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { FLAME, SCENES } from '../hooks/scenes'

declare const setTimeout: (run: () => void, ms: number) => unknown

const BACKDROP = {
  plugin: 'seu-ember',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'campus', plugin: 'seu-ember', glass: false },
} as const

const BAND = {
  plugin: 'seu-ember',
  component: 'AbovePrompt',
  requestId: 'band',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const

/** Stands in for the app: a store that remembers, and a list of the looks it was given. */
function app(on: On) {
  const kept = new Map<string, unknown>(), looks: string[] = []
  on('store.get', (_, e) => ({ value: kept.get(e.key) }))
  on('store.set', (_, e) => {
    kept.set(e.key, e.value)
    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    looks.push(JSON.stringify(e))
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  return { kept, looks }
}

test('every stop draws on desktop, and /ember walks through them', async ($, on) => {
  app(on)
  on('command.register', () => ({ value: { command: 'ember' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  for (const s of SCENES) {
    const said = await $.command.run({ command: 'ember', args: s.id, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
    expect(said.text).toBe(`Next stop: ${s.name}.`)
    const ui = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
    const art = await ui.find({ type: 'Svg' })
    expect(art?.props.alt).toContain(s.name)
    await ui.unmount()
  }
})

test('scenes stay inside what the app will draw', () => {
  for (const s of SCENES) {
    const spelledOut = s.svg.replace(/<(\w+)([^>]*)\/>/g, '<$1$2></$1>').replace(/#[0-9a-f]{6,8}/g, 'rgba(255, 255, 255, 0.25)')
    expect(spelledOut.length < 131072).toBe(true)
  }
})

test('the flame moves on after every second turn, and stays put when asked', async ($, on) => {
  app(on)
  on('turn.complete', (_, e) => ({ text: e.answer }))
  const say = (args: string) => $.command.run({ command: 'ember', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  const turn = () => $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't', reason: 'answer' })
  const where = async () => {
    const ui = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
    const alt = String((await ui.find({ type: 'Svg' }))?.props.alt)
    await ui.unmount()
    return alt
  }
  await say('bonfire')
  await turn()
  expect(await where()).toContain('The bonfire')
  await turn()
  expect(await where()).toContain('Welcome Center')
  await say('stay')
  await turn()
  await turn()
  expect(await where()).toContain('Welcome Center')
})

test('the flame walks on the message box until the campus is opened', async ($, on) => {
  const { looks, kept } = app(on)
  const say = (args: string) => $.command.run({ command: 'ember', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  const flames = async () => {
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
    const art = await ui.find({ type: 'Svg' })
    const cover = await ui.find({ key: 'cover' })
    expect(cover?.props.backgroundColor).toBe(art === undefined ? undefined : 'userMessageBackground')
    await ui.unmount()
    return art?.props.alt === undefined ? undefined : `${art.props.alt} ${art.props.source}`
  }
  await say('bar')
  const night = await flames()
  await say('day')
  const day = await flames()
  expect(day === night).toBe(false)
  await say('night')
  expect(await flames()).toBe(night)
  expect(await flames()).toContain('small pixel flame')
  expect(looks.at(-1)?.includes('backdrop')).toBe(false)
  await say('campus')
  expect(await flames()).toBe(undefined)
  expect(looks.at(-1)?.includes('backdrop')).toBe(true)
  expect(kept.get('view')).toBe('campus')
  await say('bar')
  expect(await flames()).toContain('small pixel flame')
})

test('a flame burns beside the words while Claude works', async ($, on) => {
  app(on)
  const row = { plugin: 'seu-ember', component: 'Spinner', requestId: 'main', props: { word: 'Working', message: null, suffix: '…', mode: 'thinking' } } as const
  const ui = await $.ui.mount({ ...row, surface: 'desktop' })
  expect((await ui.find({ type: 'Svg' }))?.props.source).toBe(FLAME)
  await ui.unmount()
  const plain = await $.ui.mount({ ...row, surface: 'terminal' })
  expect(await plain.find({ type: 'Svg' })).toBe(undefined)
  await plain.unmount()
})

test('the chat’s name carries a flame during a turn, unless the person typed the name', async ($, on) => {
  app(on)
  const chat = { title: 'My chat', by: ' (auto-generated title)', isNew: true }
  on('session.messages', () => ({ value: chat.isNew ? [] : [{ role: 'assistant', text: 'Hi', toolUses: [] }] }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('mcp.call', (_, e) => {
    if (e.tool === 'set_session_title') {
      chat.title = String(e.args.title)
      chat.by = ' (title set by an agent)'
    }
    return { value: { isError: false, content: [{ type: 'text', text: JSON.stringify({ title: chat.title, label: `"${chat.title}"${chat.by}` }) }] } }
  })
  const settle = () => new Promise<void>(done => setTimeout(done, 30))
  const start = async (agentId?: string) => {
    await $.turn.start({ text: '', turnId: 't', ...(agentId ? { agentId } : {}) })
    await settle()
    return chat.title
  }
  const end = async (agentId?: string) => {
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', ...(agentId ? { agentId } : {}) })
    await settle()
    return chat.title
  }
  expect(await start()).toBe('My chat')
  await end()
  chat.isNew = false
  expect(await start()).toBe('🔥 My chat')
  expect(await start('helper')).toBe('🔥 My chat')
  expect(await end('helper')).toBe('🔥 My chat')
  expect(await end()).toBe('My chat')
  chat.title = 'Typed by hand'
  chat.by = ''
  expect(await start()).toBe('Typed by hand')
  expect(await end()).toBe('Typed by hand')
})
