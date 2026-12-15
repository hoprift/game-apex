import {wrap,length,limits,citySplit,forked} from './route.js'
import {actionRows} from './action-rows.js'
import chances from './backend/item-chances.json' with {type:'json'}

export const names=['Farbklecks','Gummiball','Zeitblase','Rakete','Stern']
export const ROCKET=3,STAR=4
// One integer roll from 0 to 99. Chances follow the item IDs above.
export function itemForRoll(roll){
 for(const [kind,chance] of chances.entries()){
  if(roll<chance)return kind
  roll-=chance
 }
 throw new RangeError('Invalid item roll')
}
const gap=(a,b)=>wrap(a-b+length/2)-length/2
const distance=c=>c.distance??c.d

export function actionRace(driver,bots,send){
 const boxes=actionRows().flatMap(d=>[-5,0,5].map(x=>({d,x,ready:0})))
 const cars=[driver,...bots].map(car=>({car,kind:null,slow:0}))
 const shots=[]
 let time=0,pending=0
 function receive(m){
  const owner=send?cars.find(c=>c.car.id===m.id):cars[m.id]
  if(m.type==='pickup'){
   boxes[m.box].ready=time+3
   if(owner){
    owner.kind=m.kind
    owner.release=time+.65+Math.random()*1.3
   }
  }else{
   if(owner)owner.kind=null
   if(m.kind>=ROCKET){
    if(!owner)return
    owner.slow=0
    owner.car.power={kind:m.kind,left:m.kind===ROCKET?2.4:5}
    return
   }
   shots.push({...m,owner,age:0,dx:m.x>0?-12:12,hit:new Set()})
  }
 }
 function launch(owner=cars[0],back=false){
  if(owner.kind==null)return
  if(send)return send({type:'throw',back})
  const c=owner.car
  receive({type:'throw',back,id:cars.indexOf(owner),kind:owner.kind,d:distance(c),x:c.x,speed:c.v??c.speed,lift:c.lift})
 }
 function hit(target,s){
  const c=target.car,side=c.x>=s.x?1:-1
  const key=c===driver?'v':'speed'
  c[key]*=[.74,.84,.65][s.kind]
  if(s.kind===2)target.slow=1.1
  else if(c===driver){
   c.lateral+=side*(s.kind===1?17:10)
   if(!s.kind)c.slip=side*.65
  }else{
   const [lo,hi]=limits(c.d,c.x)
   c.x=Math.max(lo,Math.min(hi,c.x+side*2))
  }
  if(c===driver){c.notice=.85;c.message=names[s.kind]}
 }
 function step(dt){
  time+=dt
  for(const entry of cars){
   const c=entry.car
   if(c.power){
    c.power.left-=dt
    if(c.power.left<=1e-8)c.power=null
    continue
   }
   if(c.finish||c.gone||send&&c!==driver)continue
   if(entry.slow>0){
    entry.slow-=dt
    c[c===driver?'v':'speed']*=Math.exp(-dt*.65)
   }
   if(entry.kind!=null){
    if(c!==driver&&time>=entry.release)launch(entry,gap(driver.distance,c.d)<0)
    continue
   }
   if(c.lift>2.2||time<pending)continue
   const d=wrap(distance(c))
   const box=boxes.findIndex(b=>b.ready<=time&&Math.abs(d-b.d)<2.6&&Math.abs(c.x-b.x)<2.1)
   if(box<0)continue
   // Leave the opening centre cube for the solo driver on lap one.
   if(!send&&c!==driver&&box===1&&distance(c)<length)continue
   if(send){pending=time+.15;send({type:'pickup',box})}
   else receive({type:'pickup',box,id:cars.indexOf(entry),kind:itemForRoll(Math.floor(Math.random()*100))})
  }
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i],ball=s.kind===1,bubble=s.kind===2
   s.age+=dt
   const u=Math.min(1,s.age/.48)
   if(ball){
    s.d+=(s.back?-76:Math.max(76,s.speed+32))*dt
    const [lo,hi]=limits(s.d,s.x)
    s.x+=s.dx*dt
    if(s.x<lo||s.x>hi){s.x=Math.max(lo,Math.min(hi,s.x));s.dx*=-1}
   }else s.d+=Math.min(dt,Math.max(0,.48-s.age+dt))*(s.back?-34:Math.max(0,s.speed)+34)
   s.height=ball?.85+Math.abs(Math.sin(s.age*9))*.85+s.lift*(1-u):
    (1-u)*(1+s.lift)+Math.sin(u*Math.PI)*4+.08
   s.radius=bubble&&u===1?6:ball?1:2.4
   if(ball||u===1)for(const target of cars){
    const c=target.car
    if(target===s.owner||s.hit.has(target)||c.power||c.gone||c.finish||send&&c!==driver)continue
    if((citySplit(s.d)||forked(s.d))&&s.x*c.x<0)continue
    if(Math.abs(c.lift-s.height)>s.radius+1||Math.hypot(gap(distance(c),s.d),c.x-s.x)>s.radius+1.3)continue
    hit(target,s)
    s.hit.add(target)
   }
   if(s.age>[5,3,2.4][s.kind])shots.splice(i,1)
  }
 }
 return {boxes,cars,shots,receive,launch,step,get time(){return time}}
}
