import { gameSession } from './vendor/hoprift-sdk/game.js'

export const game=await gameSession('apex')()
export const gameSettings=game.settings
