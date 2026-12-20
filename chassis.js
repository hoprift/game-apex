import {createRoadSampler} from '@kern/runtime'
import {beach,submerged} from './specials.js'
import * as route from './route.js'

// Keep live route bindings across track changes.
export const {gripFactor,roadContact}=createRoadSampler(route,{beach,submerged})
