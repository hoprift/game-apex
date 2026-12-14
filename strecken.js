import * as T from 'three'
import {courses,course,length,layout,roadPoint,wrap,point,citySplit,extraWidth,jumps,ramp} from './route.js'
import {loadCourse,newDriver} from './driving.js'
import {world} from './track.js'
import {paint,nightfall} from './sky.js'
import {districts} from './districts/registry.js'
const el=id=>document.getElementById(id)
const spots={
 santorini:[[790,'Windmühlen'],[920,'Glockenarkaden'],[1700,'Fähranleger'],[1850,'Segelboote'],[2456,'Blütengasse']],
 vegas:[[145,'Fontänen'],[228,'LED-Kugel'],[908,'Parkdeck'],[1450,'Spielsaal'],[2190,'Valet']],
 jungle:[[100,'Elefanten'],[780,'Schwimmender Markt'],[960,'Bambussteg'],[1510,'Tempel']],
 atlantis:[[300,'Glasgalerie'],[380,'Hai'],[456,'Manta'],[495,'Wassereinbruch'],[920,'Kraken'],[1190,'Tempelstadt'],[1550,'Schiffswrack'],[2280,'Flutkanal']],
 pirate:[[46,'Hafenmarkt'],[345,'Leuchtturm'],[820,'Wracks'],[978,'Galeone'],[1480,'Schatzhöhle'],[2370,'Gezeiten']],
 factory:[[50,'Autotransporter'],[920,'Förderband'],[1330,'Lackiererei'],[2250,'Transportband'],[2900,'Fahrzeugdepot']],
 medieval:[[128,'Markt'],[393,'Heuwagen'],[729,'Zugbrücke'],[793,'Fallgitter'],[1060,'Wehrgang'],[1368,'Drache'],[1510,'Bergfried']],

 coast2:[[960,'Poolterrassen'],[1650,'Hotelvorfahrt'],[2100,'Badeterrasse'],[3340,'Hotelviertel']],
 alpine:[[115,'Talstation'],[858,'Schneegalerie'],[1210,'Gipfel'],[1822,'Bergstation'],[2450,'Dorf']],
 mesa:[[1160,'Silos'],[1270,'Bahnverladung'],[2504,'Erzboxen'],[2820,'Förderturm']],
 port:[[417,'Werftbecken'],[890,'Kühlhaus'],[1730,'Bahnterminal'],[1850,'Kontrolle'],[2340,'Zufahrt']],
 dubai:[[413,'Inselstation'],[835,'Sonnendach'],[1544,'Terminal'],[1720,'Überflug'],[2570,'Dünenmarkt']],
 sakura:[[210,'Unterstadt'],[970,'Tempel und Teich'],[1820,'Marktviertel'],[4090,'Rückkehr']],
 lava:[[790,'Kraftwerk'],[920,'Rohrgalerie'],[1010,'Turbinenhalle'],[2210,'Rücklauf'],[2600,'Wärmestation']],
 hawaii:[[990,'Bootshalle'],[2260,'Gezeitenstrand'],[3309,'Piermarkt'],[3448,'Kanus']],
 savanna:[[1210,'Furt'],[1540,'Flussinseln'],[1880,'Flusspferde'],[2676,'Schilfdach'],[3280,'Lodge']],
 moon:[[900,'Forschungsstation'],[990,'Versorgungstunnel'],[1040,'Magnetbahn'],[1358,'Druckschleuse'],[1594,'Stationsausgang'],[2650,'Gewächshäuser'],[3540,'Startplatz']],
 sole:[[62,'Markthalle'],[179,'Brunnen'],[430,'Motorroller'],[530,'Weinberge'],[820,'Traktor'],[1807,'Seilbahn'],[1930,'Gipfel'],[2077,'Bergstation'],[2183,'Talblick'],[3092,'Loggia'],[3343,'Querstraße'],[3392,'Blumenmarkt']]
}
const ids=Object.keys(districts)
const track=el('track'),section=el('section'),slider=el('position'),view=el('view'),lane=el('lane')
for(const c of courses)track.add(new Option(c.name+(ids.includes(c.id)?' · neu':' · bisher'),c.id))
const query=new URLSearchParams(location.search)
loadCourse(courses.find(c=>c.id===query.get('track'))||courses[0])
track.value=course.id
track.onchange=()=>location.search='?track='+track.value
el('status').textContent='APEX RUSH   /   '+ids.length+' VON '+courses.length+' BEARBEITET'
el('play').href=(location.protocol==='file:'?'./Apex-Rush.html':'./')+'?track='+course.id
const {fork,cut,span}=layout
const stops=[[0,'Start'],[fork-55,'Wegwahl'],[fork+span*.5,layout.name+' / '+layout.low],[fork+span-30,'Zusammenführung'],[cut-30,'Geheimweg'],[course.sector.start-25,course.sector.name],...jumps.map((d,i)=>[d-50,'Sprung '+(i+1)]),...(spots[course.id]||[])]
if(course.express)stops.push([122,'Expressweg'])
if(course.tube)stops.push([length-course.tube[0]-25,'Tunnel'])
for(const [d,name] of stops.sort((a,b)=>a[0]-b[0]))section.add(new Option(Math.round(d)+' m  ·  '+name,d))
const renderer=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.1,440)
document.body.append(renderer.domElement)
function resize(){
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const night=course.zone===4||course.zone===13
scene.fog=new T.FogExp2(course.fog,course.id==='sole'?.00235:course.zone===10?.0031:.0046)
const sun=new T.DirectionalLight(({10:0xf5f8ff,13:0xff96c2,4:0xff96c2,7:0xff7458,5:0xffdfae,1:0xfffaff})[course.zone]??0xffcab1,night?1.35:2.1)
const ambient=new T.HemisphereLight(night?0xa9b8ff:0xffffff,0x98bbee,1.65)
sun.position.set(-5,9,-6);scene.add(sun,ambient)
const animate=world(scene),sky=paint(scene),driver=newDriver()
let d=wrap(Number(query.get('m'))||0),time=d/52,last=performance.now(),playing=!query.has('pause')
slider.max=Math.floor(length)
if(query.get('lane')==='right')lane.value='1'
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
el('toggle').onclick=()=>{playing=!playing;pause()}
function offset(a){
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
 const dt=playing?T.MathUtils.clamp((now-last)/1000,0,.1):0
 last=now;time+=dt;d=wrap(d+dt*Number(el('speed').value))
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
 }else if(mode>=2)target.addScaledVector(pose.right,mode===2?-46:46)
 camera.lookAt(target);camera.rotateY(yaw);camera.rotateX(tilt)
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
