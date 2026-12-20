import {gameOrigins} from './vendor/hoprift-sdk/hosts.js'
import {next} from '@vercel/functions'
import {createGameMiddleware} from './vendor/hoprift-sdk/server.js'

export default createGameMiddleware({
    game:'apex',
    origin:gameOrigins.apex,
    secret:()=>process.env.APEX_KEY,
    next,
})
