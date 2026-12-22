// Every scene in the theme, the long walk first.
import { SCENES as STOPS } from './scenes.mjs'
import { campus } from './campus.mjs'
export const WALK = campus()
export const SCENES = [{ id: 'campus', name: 'The whole campus', svg: WALK.svg }, ...STOPS]
