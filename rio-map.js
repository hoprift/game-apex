import {MathUtils} from 'three'

// From the coastal plain to the ridge above the favela. Used by both the
// terrain mesh and the racing surface, before banking and local relief.
export const rioSlope=x=>90*MathUtils.smoothstep(x,350,930)

export const rio={
 id:'rio',name:'Rio de Janeiro',zone:20,fog:0xffbc92,water:null,
 elevation:rioSlope,crestHeight:3.2,riverBridge:[3370,3442],peaks:[],bends:[[4520,4670,8],[4670,4840,-8]],
 split:[820,2860,13,'SAND',.76,'MIRANTE'],
 deck:[-1,312,110,205,12,'LADEIRA',[[120,4.7],[194,5.6]]],
 sector:{start:3990,end:4230,name:'SAMBÓDROMO',color:0xffcb29},
 jumps:[485,2050],alignJumps:true,
 line:[
  [0,0],[0,-235],[170,-425],[364,-397],[570,-464],[785,-419],
  [974,-480],[1050,-294],[920,-145],[700,-92],[513,-201],
  [190,-130],[156,22],[380,17],[672,168],[905,57],[1020,263],
  [842,460],[628,333],[449,401],[190,401],[-12,220]
 ]
}

export const rioPlaces=['rio','Rio de Janeiro',
 [1640,112,12,30,'Mirante','Aussicht','Felstor'],
 [2570,114,13,35,'Praça do Futebol','Palmen','Tribüne']]
