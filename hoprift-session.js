import { openGame } from './vendor/hoprift-sdk/game.js'

export const game=await openGame('apex')
export const gameSettings=game.settings
