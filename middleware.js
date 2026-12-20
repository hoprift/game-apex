import {next} from '@vercel/functions'
import {createGameMiddleware} from './vendor/hoprift-sdk/server.js'

export default createGameMiddleware({
    game:'apex',
    origin:'https://racing.ahsmus.com',
    secret:()=>process.env.APEX_KEY,
    next,
})
