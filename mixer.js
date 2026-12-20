import {mixPanel} from './vendor/hoprift-sdk/game.js'
import {audioMixer} from '@kern/runtime'
import {gameSettings} from './hoprift-session.js'
import {soundtrack} from './soundtrack.js'

const channels={motor:'Motor',rivals:'Gegner',fx:'Effekte',world:'Umgebung',music:'Musik'}
const mix=gameSettings.create({audio:{
 motor:{default:100,min:0,max:100},rivals:{default:100,min:0,max:100},
 fx:{shared:'effects',default:85},world:{shared:'world',default:80},
 music:{shared:'music',default:48},musicOn:{default:true}
}},{key:'apex-mix',migrate:s=>{
 for(const id in channels)if(Number.isFinite(s[id]))s[id]=Math.max(0,Math.min(100,s[id]))
 return s
}})

export function mixerControls(panel){
 return mixPanel(panel,{mix,channels,audioMixer,soundtrack})
}
