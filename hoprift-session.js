import { initGame } from './vendor/hoprift-sdk/game.js'

await initGame({
    game: 'apex',
    origin: 'https://racing.ahsmus.com',
    localOrigin: 'http://127.0.0.1:5192'
})
