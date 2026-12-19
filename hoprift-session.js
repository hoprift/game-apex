import { Hoprift, standaloneSettings } from './vendor/hoprift-sdk/game.js'

const sdk=await Hoprift.init('racing')

export const gameSettings=sdk?.settings??standaloneSettings('apex')
