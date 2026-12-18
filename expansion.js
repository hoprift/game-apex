import {cairo} from './cairo-map.js'
import {rio} from './rio-map.js'

export const tide=t=>.5-.5*Math.cos(t*Math.PI/9)

// Distances for local landmarks and elevation features are in race metres.
export const expansion=[
 {id:'santorini',name:'Santorini Blue',fog:0xa3e2f5,water:0x107db7,
  split:[800,2390,14,'KALKSTEIN',.81,'KUPPELWEG'],deck:[-1,260,92,165,9,'TREPPENGASSE',[[103,4],[174,6]]],
  sector:{start:1600,end:1880,name:'FÄHRHAFEN',color:0x35bbff},jumps:[535,2050],
  hills:[[970,620,65],[2340,440,29],[2870,270,18]],
  line:[[0,0],[0,-185],[192,-368],[462,-422],[680,-336],[862,-212],[643,-66],[401,-145],[262,13],[523,127],[785,52],[928,261],[655,416],[346,299],[172,423],[0,166]]},
 {id:'vegas',name:'Vegas Jackpot',fog:0x472856,water:0x1052aa,
  split:[830,2190,13,'TEPPICH',.88,'PARKDECK'],deck:[1,260,78,180,-8,'SHOWROOM',[[113,5.8],[184,3.8]]],
  sector:{start:1400,end:1700,name:'ROYAL CASINO',color:0xff468a},jumps:[535,1900],
  hills:[[510,238,12],[1170,212,20],[1920,182,14],[2620,278,27]],
  line:[[0,0],[0,-220],[165,-420],[385,-420],[635,-393],[844,-420],[1010,-228],[802,-42],[588,-42],[540,218],[790,323],[610,520],[390,446],[181,427],[0,135]]},
 {id:'jungle',landingExtension:16,name:'Jungle Escape',fog:0x97ccb1,water:0x298580,
  split:[910,2500,12,'SCHLAMM',.69,'BAMBUSSTEG'],deck:[1,315,119,215,13,'FLUSSUFER',[[124,4.7],[210,6]]],
  sector:{start:1500,end:1790,name:'TEMPELRUINEN',color:0xffce52},jumps:[560,2070],
  hills:[[526,258,23],[1540,489,61],[1980,243,23],[2940,290,38]],
  line:[[0,0],[0,-170],[-91,-310],[134,-474],[326,-447],[552,-318],[760,-477],[974,-227],[738,-42],[944,143],[756,381],[522,168],[359,388],[198,170],[0,139]]},
 {id:'atlantis',name:'Atlantis',fog:0x075976,water:0x1098a9,
  split:[850,2280,18,'FLUT',.64,'RIFFBOGEN'],deck:[-1,260,98,165,-8,'TIEFSEE',[[126,4.7]]],
  sector:{start:1520,end:1820,name:'SCHIFFSWRACK',color:0x56ffe4},jumps:[670,2010],
  hills:[[510,280,-21],[915,196,14],[1350,270,-14],[2180,301,25],[2820,263,-28]],
  line:[[0,0],[0,-204],[232,-425],[500,-301],[755,-390],[969,-194],[833,38],[631,230],[398,346],[200,508],[-70,416],[-202,260],[0,170]]},
 {id:'pirate',name:'Pirate Bay',fog:0x8cdfeb,water:0x00a5ac,
  split:[870,2350,11,'WATTSAND',.73,'GALEONE'],deck:[1,302,90,210,10,'KAIMAUER',[[95,6],[183,3.5]]],
  sector:{start:1440,end:1740,name:'SCHATZHÖHLE',color:0xffbd36},jumps:[545,2110],
  hills:[[470,246,18],[1580,390,38],[2020,171,13],[2870,269,29]],
  line:[[0,0],[0,-187],[164,-403],[410,-415],[653,-340],[868,-446],[1030,-201],[802,-76],[587,-108],[443,69],[761,224],[568,444],[292,252],[100,405],[0,135]]},
 {id:'factory',name:'Mega Factory',fog:0x9cadbe,water:0x436575,
  split:[810,2220,15,'STAHL',.82,'LADEBAND'],deck:[-1,280,92,180,-8,'MONTAGE',[[95,3.5],[193,6]]],
  sector:{start:1290,end:1670,name:'LACKIEREREI',color:0xff8a29},jumps:[500,1860],
  hills:[[492,191,11],[930,285,15],[1930,219,23],[2520,242,14]],
  line:[[0,0],[0,-210],[180,-410],[428,-410],[656,-352],[901,-410],[901,-137],[633,-20],[901,135],[914,395],[648,395],[410,396],[410,121],[191,308],[0,137]]},
 {id:'medieval',name:'Medieval Madness',fog:0xf7cb94,water:0x487381,
  split:[900,2480,16,'STROH',.76,'WEHRGANG'],deck:[-1,340,126,217,12,'BURGHOF',[[116,3.5],[213,6]]],
  sector:{start:1480,end:1810,name:'BERGFRIED',color:0xffb537},jumps:[570,2090],
  hills:[[509,314,22],[1400,654,75],[2250,375,20],[3040,300,35]],
  line:[[0,0],[0,-199],[155,-379],[380,-391],[661,-341],[868,-176],[604,-38],[383,-97],[248,62],[491,204],[796,108],[972,303],[716,512],[394,376],[172,486],[0,143]]}
].map((c,i)=>({...c,zone:12+i,peaks:[],alignJumps:true,
 bends:[[314,482,18+i],[750,932,-26],[1110,1280,17],[1410,1620,-21],[1730,1870,12],[2220,2395,-23-i],[2540,2740,23]]}))

// The straight on the west side doubles as a tram boulevard.
expansion.push({
 id:'leipzig',name:'Leipzig Stadtring',zone:19,fog:0xbce5fa,
 split:[820,2460,11,'KIES',.82,'PANORAMABRÜCKE'],
 deck:[1,280,96,184,-8,'MESSEBOGEN',[[110,4],[178,6]]],
 sector:{start:1440,end:1750,name:'VÖLKERSCHLACHTDENKMAL',color:0xffbc36},
 jumps:[530,2140],alignJumps:true,peaks:[],bends:[[4000,4150,13],[4150,4290,-13]],
 // The Messe climbs on both lines, with a second deck above the concourse.
 // Flat landings and plazas separate the crests.
 hills:[[944,220,19],[1610,137,11],[2015,95,10],[2476,125,10],
        [3450,100,8],[3675,122,16],[4030,116,13]],
 line:[[0,0],[0,-290],[240,-435],[490,-390],[698,-480],[960,-350],[940,-85],[701,-60],[490,-185],[295,-88],[424,105],[746,110],[937,320],[686,495],[385,345],[197,500],[0,295]]
})
expansion.push(rio,cairo)
