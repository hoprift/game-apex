import {createRaceAction} from '@kern/runtime'
import {kern} from './kern.js'
import {length,limits,citySplit,forked} from './route.js'
import {actionRows} from './action-rows.js'
import chances from './item-chances.json' with {type:'json'}

export const names=['Farbklecks','Gummiball','Zeitblase','Rakete','Stern']
export const ROCKET=3,STAR=4

export function offlineAction(driver,bots,humans=false){
    return createRaceAction({kern,length,limits,citySplit,forked,rows:actionRows(),chances,names},driver,bots,humans)
}
