import {kern} from './kern.js'
import {lapHistory} from './vendor/hoprift-sdk/game.js'

export const {loadGhost,saveGhost,lapRecorder,ghostPose,betterLap}=lapHistory(()=>kern,'apex-ghost-v1-')
