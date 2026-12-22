/** Which light the campus is drawn in: always night, always day, or whatever the app is set to. */
export type Mode = 'night' | 'day' | 'auto'

/** The small campus on the message box, or the whole campus behind the chat. */
export type View = 'bar' | 'campus'

declare module 'claude-code' {
  interface PluginState {
    'seu-ember': { stop: number; turns: number; isStaying: boolean; view: View; mode: Mode }
  }
}
