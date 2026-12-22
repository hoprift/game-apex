import * as T from 'three'
import {checkpoints} from './specials.js'
import {blocks,courses,course,length,layout,roadPoint,wrap,point,citySplit,extraWidth,jumps,ramp} from './route.js'
import {loadCourse,newDriver} from './driving.js'
import {prepareCourse} from './forma-assets.js'
import {world} from './track.js'
import {paint,nightfall,sunset} from './sky.js'
import {districtIds as ids,loadDistrict} from './districts/registry.js'
const el=id=>document.getElementById(id)
const spots={
 cairo:[[30,'Sphinx'],[125,'Pyramiden'],[185,'Säulenallee'],[225,'Wüstencamp'],[480,'Nilbrücke'],[645,'Fischersteg'],[830,'Gewürzmarkt'],[1450,'Zitadelle'],[1600,'Teppichgasse'],[1725,'Fischerboot begleiten'],[1770,'Fischerboote'],[1850,'Hausboot'],[1920,'Schilfbucht'],[1950,'Cairo Tower'],[2030,'Hochbahn'],[2180,'Marktplatz'],[2690,'Straßencafés'],[2980,'Westufer'],[3110,'Anleger'],[3280,'Dünendorf'],[3400,'Karawane'],[3490,'Sandsteinpass'],[3890,'Dünenkamm'],[4180,'Palmenoase'],[4610,'Wüstenrundfahrt']],
 // Rio's high pass crosses the river between the uphill and downhill bends.
 rio:[[60,'Copacabana'],[680,'Anstieg zur Favela'],[960,'Hangviertel'],[1410,'Cristo Redentor'],[2440,'Stadion'],[3080,'Lianenwald'],[3280,'Serra'],[3406,'Wasserfall'],[3570,'Flusstal'],[4030,'Karneval'],[4650,'Strandpromenade']],
 leipzig:[[0,'Altes Rathaus'],[307,'MDR-Tower'],[450,'Augustusplatz'],[585,'Regionalzug'],[815,'Messe'],[937,'Panoramabrücke'],[1330,'Völkerschlachtdenkmal'],[1618,'Blick zum Uniriesen'],[1950,'Mädler-Passage'],[2170,'Elstersprung'],[2245,'Clara-Zetkin-Park'],[2390,'Elsterbrücke'],[2800,'Riesenrad'],[3140,'Sommerfest'],[3400,'Bootshaus'],[3695,'Red Bull Arena'],[3810,'RB Leipzig · Heimkurve'],[4030,'Tramring']],
 santorini:[[790,'Windmühlen'],[920,'Glockenarkaden'],[1700,'Fähranleger'],[1850,'Segelboote'],[2456,'Blütengasse']],
 vegas:[[145,'Fontänen'],[228,'LED-Kugel'],[908,'Parkdeck'],[1450,'Spielsaal'],[2190,'Valet']],
 jungle:[[100,'Elefanten'],[780,'Schwimmender Markt'],[960,'Bambussteg'],[1510,'Tempel']],
 atlantis:[[300,'Glasgalerie'],[380,'Hai'],[456,'Manta'],[495,'Wassereinbruch'],[920,'Kraken'],[1190,'Tempelstadt'],[1550,'Schiffswrack'],[2280,'Flutkanal']],
 pirate:[[46,'Hafenmarkt'],[345,'Leuchtturm'],[820,'Wracks'],[978,'Galeone'],[1480,'Schatzhöhle'],[2370,'Gezeiten']],
 factory:[[50,'Autotransporter'],[920,'Förderband'],[1330,'Lackiererei'],[2250,'Transportband'],[2900,'Fahrzeugdepot']],
 medieval:[[128,'Markt'],[393,'Heuwagen'],[729,'Zugbrücke'],[793,'Fallgitter'],[1060,'Wehrgang'],[1368,'Drache'],[1510,'Bergfried']],

 coast2:[[50,'Skytrain'],[515,'Bannerflug'],[960,'Poolterrassen'],[1300,'Ocean Drive'],[1650,'Hotelvorfahrt'],[2110,'Delfinbucht'],[2150,'Straßenfest'],[2680,'Tankstelle'],[3070,'Sandbucht'],[3340,'Hotelviertel']],
 alpine:[[115,'Talstation'],[858,'Schneegalerie'],[1210,'Gipfel'],[1822,'Bergstation'],[2450,'Dorf']],
 mesa:[[365,'Westlicher Canyon'],[981,'Westernstadt'],[1022,'Copper Saloon'],[1160,'Silos'],[1270,'Bahnverladung'],[1720,'Rote Schlucht'],[2504,'Erzboxen'],[2820,'Förderturm']],
 port:[[417,'Werftbecken'],[890,'Kühlhaus'],[1730,'Bahnterminal'],[1850,'Kontrolle'],[2340,'Zufahrt']],
 dubai:[[55,'Yachthafen'],[145,'Marktgasse'],[413,'Inselstation'],[430,'Festival am Creek'],[650,'Palm Jumeirah'],[703,'Tanzterrassen'],[835,'Sonnendach'],[948,'Saftstände'],[1290,'Einkaufsgalerie'],[1544,'Terminal'],[1650,'Frachtvorfeld'],[1720,'Überflug'],[2060,'Straßencafés'],[2170,'Blütenpromenade'],[2220,'Regatta und Wasserspiele'],[2350,'Museum of the Future'],[2480,'Kamelgehege'],[2570,'Dünenmarkt'],[2710,'Dubai Frame'],[2830,'Zielpromenade']],
 sakura:[[210,'Unterstadt'],[970,'Tempel und Teich'],[1820,'Marktviertel'],[4090,'Rückkehr']],
 lava:[[790,'Kraftwerk'],[920,'Rohrgalerie'],[1010,'Turbinenhalle'],[2210,'Rücklauf'],[2600,'Wärmestation']],
 hawaii:[[990,'Bootshalle'],[2260,'Gezeitenstrand'],[3309,'Piermarkt'],[3448,'Kanus']],
 savanna:[[125,'Zebraweide'],[415,'Rangerpatrouille'],[645,'Elefanten'],[1210,'Furt'],[1540,'Flussinseln'],[1880,'Flusspferde'],[2530,'Passauffahrt'],[2676,'Schilfdach'],[2830,'Felstunnel'],[3035,'Seeabfahrt'],[3310,'Uferkurven'],[3840,'Obere Kehre'],[4260,'Zielspurt']],
 moon:[[900,'Forschungsstation'],[990,'Versorgungstunnel'],[1040,'Magnetbahn'],[1358,'Druckschleuse'],[1594,'Stationsausgang'],[2650,'Gewächshäuser'],[3540,'Startplatz']],
 sole:[[62,'Markthalle'],[179,'Brunnen'],[430,'Motorroller'],[530,'Weinberge'],[820,'Traktor'],[1807,'Seilbahn'],[1930,'Gipfel'],[2077,'Bergstation'],[2183,'Talblick'],[3092,'Loggia'],[3343,'Querstraße'],[3392,'Blumenmarkt']]
}
const track=el('track'),section=el('section'),slider=el('position'),view=el('view'),lane=el('lane')
for(const c of courses)track.add(new Option(c.name+(ids.includes(c.id)?' · neu':' · bisher'),c.id))
const query=new URLSearchParams(location.search)
loadCourse(courses.find(c=>c.id===query.get('track'))||courses[0])
track.value=course.id
const trackQuery=id=>'?track='+id+(query.get('forma')==='0'?'&forma=0':'')
track.onchange=()=>location.search=trackQuery(track.value)
el('status').textContent='APEX RUSH   /   '+ids.length+' VON '+courses.length+' BEARBEITET'
el('play').href=(location.protocol==='file:'?'./Apex-Rush.html':'./')+trackQuery(course.id)
const {fork,cut,span}=layout
const stops=[[0,'Start'],[fork-55,'Wegwahl'],[fork+span*.5,layout.name+' / '+layout.low],[fork+span-30,'Zusammenführung'],[cut-30,'Geheimweg'],[course.sector.start-25,course.sector.name],...jumps.map((d,i)=>[d-50,'Sprung '+(i+1)]),...(spots[course.id]||[])]
for(const b of blocks())if(b.name)stops.push([b.center-b.span-35,b.name+' · Anfahrt'],[b.center-22,b.left+' / '+b.right])
if(course.express)stops.push([122,'Expressweg'])
if(course.tube&&course.id!=='savanna')stops.push([length-course.tube[0]-25,'Tunnel'])
for(const [d,name] of stops.sort((a,b)=>a[0]-b[0]))section.add(new Option(Math.round(d)+' m  ·  '+name,d))
const renderer=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.1,440)
document.body.append(renderer.domElement)
function resize(){
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const night=course.zone===4||course.zone===13
scene.fog=new T.FogExp2(course.fog,['savanna','cairo'].includes(course.id)?.00158:course.id==='rio'?.00185:['sole','leipzig','dubai'].includes(course.id)?.00235:course.zone===10?.0031:.0046)
const sun=new T.DirectionalLight(({10:0xf5f8ff,13:0xff96c2,4:0xff96c2,7:0xff7458,5:0xffdfae,1:0xfffaff})[course.zone]??0xffcab1,night?1.35:2.1)
const ambient=new T.HemisphereLight(night?0xa9b8ff:0xffffff,0x98bbee,1.65)
sun.position.set(-5,9,-6);scene.add(sun,ambient)
if(course.id==='rio')sunset(sun,ambient)
await Promise.all([prepareCourse(course.id),loadDistrict(course.id)])
const animate=world(scene),sky=paint(scene),driver=newDriver()
let fishingBoat
if(course.id==='cairo')scene.traverse(o=>{if(o.userData.fishingRun)fishingBoat=o})
const jetSki=scene.getObjectByName('Coast Jet Ski Racer')
let d=wrap(Number(query.get('m'))||0),time=d/52,last=performance.now(),playing=!query.has('pause')
slider.max=Math.floor(length)
if(query.get('lane')==='right')lane.value='1'
if(['cairo','rio','savanna','coast2','mesa','dubai'].includes(course.id)){
 view.add(new Option('Ortsansicht','4'))
 if(query.has('view'))view.value=query.get('view')
 camera.far=['savanna','cairo'].includes(course.id)?1250:950
 camera.updateProjectionMatrix()
}
let yaw=0,tilt=0,drag
const canvas=renderer.domElement
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,tilt];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!drag)return
 yaw=drag[2]+(e.clientX-drag[0])*.006
 tilt=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.005,-1.2,1.2)
}
canvas.onlostpointercapture=()=>drag=null
view.onchange=canvas.ondblclick=()=>{yaw=tilt=0}
function seek(a){d=wrap(a);time=d/52;yaw=tilt=0}
slider.oninput=()=>seek(+slider.value)
section.onchange=()=>seek(+section.value)
function pause(){el('toggle').textContent=playing?'Pause':'Weiter'}
pause()
el('toggle').onclick=()=>{
 playing=!playing
 if(playing&&query.has('live')&&view.value==='4')view.value='0'
 pause()
}
const tour=course.id==='savanna'&&query.has('tour')
const line=[[0,0],[295,0],[360,1.8],[520,-1.8],[680,1.8],[785,0],[1040,0],
 [fork,-4.75],[fork+span,-4.75],...checkpoints,[1875,5],[1910,5],[2000,0],
 [2430,1.5],[cut-10,0],[cut+48,4],[cut+156,4],[2850,0],[length,0]]
function offset(a){
 if(tour){
  const i=line.findIndex(([m])=>m>a)
  const [from,x]=line[i-1],[to,y]=line[i]
  return T.MathUtils.lerp(x,y,T.MathUtils.smoothstep(a,from,to))
 }
 const s=+lane.value,street=citySplit(a,38)
 if(street)return s*4.75*(1-T.MathUtils.smoothstep(Math.abs(a-street.center),street.span,street.span+38))
 if(course.zone===8&&a>2150&&a<2410&&s>0)return 1.28*extraWidth(a)
 if(course.zone===9&&a>1420&&a<1840&&s>0)return .56*extraWidth(a)
 if(course.zone===10&&a>2200&&a<2500&&s>0)return 5*T.MathUtils.smoothstep(a,2200,2280)*(1-T.MathUtils.smoothstep(a,2450,2500))
 if(course.express&&a<340)return s>0?extraWidth(a)*1.35:0
 for(const [from,to] of [[fork,fork+span],[cut,cut+160]]){
  if(a>=from-55&&a<=to+55)return s*4.75*T.MathUtils.smoothstep(a,from-55,from)*(1-T.MathUtils.smoothstep(a,to,to+55))
 }
 return 0
}
renderer.setAnimationLoop(now=>{
 const dt=playing||query.has('live')?T.MathUtils.clamp((now-last)/1000,0,.1):0
 last=now;time+=dt;if(playing)d=wrap(d+dt*Number(el('speed').value))
 slider.value=d
 if(document.activeElement!==section)section.selectedIndex=stops.findLastIndex(([m])=>m<=d)
 const x=offset(d),pose=roadPoint(d,x),mode=+view.value
 // Use a full-speed jump arc even when inspecting a jump in slow motion.
 let lift=1.6*ramp(d)**2
 for(const lip of jumps){
  const age=(d-lip)/60
  if(age>0)lift=Math.max(lift,1.6+9.6*age-.5*(course.gravity??21)*age**2)
 }
 if(course.zone===10&&x>3&&d>=2290){
  const age=(d-2290)/60
  lift=Math.max(lift,.1+11.4*age-3.6*age**2)
 }
 camera.up.copy(pose.up)
 camera.position.copy(pose.p).addScaledVector(pose.up,2.4+lift)
 const target=pose.p.clone().add(new T.Vector3(0,1.55+lift,-16).applyQuaternion(pose.q))
 if(mode===1){
  camera.up.set(0,1,0);camera.position.copy(point(d-65,38).p);camera.position.y+=108
  target.copy(point(d+25).p)
 }else if(mode===4&&course.id==='dubai'){
  camera.up.set(0,1,0)
  // Keep the street-level framing for the close-up stops along the lap.
  const shot=d<120?[[108,26,-32],[12,4,-128]]:
   d>=360&&d<425?[[303,47,-267],[219,28,-324]]:
   d>=500&&d<690?[[598,214,-390],[598,0,-259]]:
   d>=810&&d<920?[[631,55,-383],[681,36,-367]]:
   d>=1700&&d<1900?[[496,90,280],[607,53,191]]:
   d>=2200&&d<2300?[[345,25,284],[412,3,382]]:
   d>=2300&&d<2450?[[314,35,391],[195,22,318]]:
   d>=2540&&d<2680?[[88,3,316],[62,2,266]]:
   d>=2680&&d<2820?[[17,41,218],[0,38,95]]:null
  if(shot){camera.position.set(...shot[0]);target.set(...shot[1])}
 }else if(mode===4&&course.id==='mesa'){
  camera.up.set(0,1,0)
  const [eye,aim]=d<800?[[-76,24,-357],[7,48,-404]]:
   d<1000?[[536,19,-421],[599,10,-420]]:
   d<1100?[[566,10,-416],[583,13,-441]]:
   d<1500?[[610,39,-335],[742,22,-355]]:
   d<2200?[[541,62,-190],[421,34,-172]]:
   [[415,62,307],[359,31,188]]
  camera.position.set(...eye);target.set(...aim)
 }else if(mode===4&&course.id==='coast2'){
  camera.up.set(0,1,0)
  const [eye,aim]=d<350?[[4,5,-104],[0,11,-179]]:
   d<760?[[342,23,-426],[405,38,-427]]:
   d<1200?[[536,40,-391],[605,16,-371]]:
   d<1650?[[578,16,-126],[508,15,-154]]:
   d<2100?[[jetSki.position.x,7,jetSki.position.z+24],[jetSki.position.x,-1,jetSki.position.z]]:
   d<2140?[[683,6,104],[655,0,136]]:
   d<2550?[[703,6,113],[733,6,101]]:
   d<2900?[[428,17,321],[389,16,351]]:
   [[-65,39,204],[11,4,162]]
  camera.position.set(...eye);target.set(...aim)
 }else if(mode===4&&course.id==='cairo'){
  camera.up.set(0,1,0)
  const boat=scene.getObjectByName('Cairo Nile Houseboat')?.position
  const skiff=fishingBoat?.position
  const [eye,aim]=d<100?[[-9,15,-89],[-82,18,-164]]:
   d<165?[[68,79,67],[-161,32,-145]]:
   d<210?[[-53,6,-195],[-53,6,-261]]:
   d<270?[[-19,8,-220],[-25,3,-258]]:
   d<410?[[68,79,67],[-161,32,-145]]:
   d<620?[[320,82,-239],[485,0,-385]]:
   d<760?[[366,3,-304],[352,-1,-315]]:
   d<1300?[[589,10,-387],[681,8,-440]]:
   d<1700?[[635,42,-120],[723,25,-237]]:
   d<1760&&skiff?[[skiff.x+12,4,skiff.z+11],[skiff.x,-1,skiff.z]]:
   d<1810?[[460,6,-82],[488,-1,-105]]:
   d>=1900&&d<1940?[[482,5,21],[509,-1,40]]:
   d<1940&&boat?[[boat.x+32,9,boat.z+25],[boat.x,1,boat.z]]:
   d<2000?[[462,52,48],[625,46,-60]]:
   d<2130?[[622,24,36],[680,13,16]]:
   d<2400?[[740,18,24],[795,5,45]]:
   d<2750?[[462,52,48],[625,46,-60]]:
   d<3070?[[485,76,237],[334,8,355]]:
   d<3200?[[407,12,308],[376,0,280]]:
   d<3350?[[274,31,379],[211,8,277]]:
   d<3450?[[47,6,-93],[22,2,-140]]:
   d<3690?[[210,26,205],[160,7,130]]:
   d<4000?[[57,53,425],[-120,6,320]]:
   d<4500?[[-148,12,375],[-87,1,285]]:[[-33,12,-44],[-115,4,-83]]
  camera.position.set(...eye);target.set(...aim)
 }else if(mode===4&&course.id==='savanna'){
  camera.up.set(0,1,0)
  const [eye,aim]=d<950?[[997,100,-152],[565,34,-290]]:
   d<1430?[[206,115,-521],[146,19,-292]]:
   d<2270?[[-245,98,143],[-64,8,-96]]:
   d<2840?[[236,118,115],[484,58,420]]:
   d<3140?[[400,127,339],[529,50,478]]:
   d<3320?[[641,62,81],[662,52,353]]:
   d<3410?[[649,7,203],[644,-1,185]]:
   d<3620?[[726,21,159],[680,1,198]]:
   d<4120?[[1077,191,397],[672,30,313]]:[[990,72,218],[817,12,-95]]
  camera.position.set(...eye);target.set(...aim)
 }else if(mode===4){
  camera.up.set(0,1,0)
  const [eye,aim]=d<350?[[-105,54,97],[23,28,-170]]:
   d<740?[[422,108,-405],[708,120,-255]]:
   d<820?[[540,35,-439],[548,27,-424]]:
   d<1220?[[436,148,-553],[638,78,-399]]:
   d<1940?[[595,233,-138],[790,191,-230]]:
   d<2380?[[471,152,-36],[165,33,-150]]:
   d<2780?[[146,122,53],[260,9,155]]:
   d<3320?[[765,320,257],[982,85,195]]:
   d<3460?[[966,111,250],[1028,99,266]]:
   d<3940?[[866,213,494],[887,77,345]]:
   d<4260?[[425,8,400],[378,4,392]]:[[103,120,350],[-35,18,40]]
  camera.position.set(...eye);target.set(...aim)
 }else if(mode>=2)target.addScaledVector(pose.right,mode===2?-46:46)
 const lakeLook=tour&&mode===0?.19*T.MathUtils.smoothstep(d,3090,3210)*(1-T.MathUtils.smoothstep(d,3370,3460)):0
 const wildlifeLook=tour&&mode===0?
  -.33*T.MathUtils.smoothstep(d,2280,2358)*(1-T.MathUtils.smoothstep(d,2358,2418))
  +.25*T.MathUtils.smoothstep(d,3270,3330)*(1-T.MathUtils.smoothstep(d,3330,3375)):0
 camera.lookAt(target);camera.rotateY(yaw+lakeLook+wildlifeLook);camera.rotateX(tilt)
 Object.assign(driver,{distance:d,x,time,v:+el('speed').value,lift})
 if(course.zone===0){
  const n=nightfall(time)
  scene.fog.color.setHex(course.fog).lerp(new T.Color(0x30265d),n)
  ambient.color.setHex(0xffffff).lerp(new T.Color(0xbab5ff),n);sun.intensity=2.1-1.6*n
 }
 driver.smashLap=x< -1.6&&d>cut+5&&d<cut+175?0:undefined
 driver.smash=time-Math.max(.01,(d-cut-5)/48)
 sky(camera,time);animate(dt,time,d,camera,driver,1)
 renderer.render(scene,camera)
 el('meter').textContent=Math.round(d)+' / '+Math.round(length)+' m'
})
