export const models={coupe:'Sportcoupé',muscle:'Muscle Car',rally:'Rallye',roadster:'Roadster',pickup:'Pickup',hyper:'Hypercar',safari:'Safari 4×4',surf:'Surfbus'}
export const paints={Rot:'#f30935',Petrol:'#00898e',Rosé:'#ff639a',Graphit:'#515873',Limette:'#a7f124',Orange:'#ff7017',Gelb:'#ffcc00',Mint:'#00edab',Blau:'#0982ff',Violett:'#9548ff',Weiß:'#fafaff',Schwarz:'#121525'}
export const rims={Silber:'#c2d7ee',Bronze:'#ad6845',Weiß:'#fafaff',Titan:'#616376',Gold:'#ffb33a',Schwarz:'#16182d'}
export const stripes={Aus:'off',Weiß:'#ffffff',Schwarz:'#111427',Gelb:'#ffe536',Mint:'#00edab',Pink:'#ff3789',Orange:'#ff7017'}

export const lighting={Aus:'off',Eis:'#25ecff',Pink:'#ff128d',Lila:'#9142ff',Grün:'#43ff79',Gold:'#ffb627'}
export const wings={Aus:'off',Lippe:'lip',Sport:'on',GT:'gt',Doppeldecker:'twin'}
export const spokes={Stern:'star',Turbine:'turbo',Kreuz:'cross',Y:'split','LM-10':'lm',Mesh:'mesh',Aero:'aero',Rally:'rally'}
export function randomGrid(){
 const types=Object.keys(models),colors=Object.values(paints)
 const pick=list=>list[Math.floor(Math.random()*list.length)]
 const draw=list=>list.splice(Math.floor(Math.random()*list.length),1)[0]
 return Array.from({length:5},()=>{
  const paint=draw(colors)
  return {type:draw(types),paint,kit:pick(['stock','sport','wide']),pattern:pick(['twin','club','sprint']),rim:pick(Object.values(rims)),wing:pick(Object.values(wings)),wheel:pick(Object.values(spokes)),neon:pick(Object.values(lighting)),
   stripe:pick(Object.values(stripes).filter(s=>s==='off'||s!==paint&&!(paint==='#fafaff'&&s==='#ffffff'||paint==='#121525'&&s==='#111427'||paint==='#ffcc00'&&s==='#ffe536')))}
 })
}
// SI units. Grip is the lateral acceleration budget of the arcade tyres.
export const handling=Object.freeze({
 mass:1340,top:240/3.6,nitroTop:280/3.6,accel:7.5,grip:23,brake:16,response:12,drift:1,spring:13,roll:1,rough:0,aero:0
})

// Motor, gearing, brakes and speed limits are shared across the garage.
const setups={
 muscle:{response:11,drift:1.16,spring:11,roll:1.12},
 rally:{response:14,drift:.95,spring:12,rough:.36},
 roadster:{response:15,drift:1.07,spring:14,roll:.85},
 pickup:{response:9.8,drift:1.08,spring:10,roll:1.32},
 hyper:{response:13,drift:1.09,spring:16,roll:.76,aero:.055},
 safari:{response:10.8,drift:.84,spring:10.5,rough:.42,roll:1.18},
 surf:{response:9,drift:.91,spring:9.8,roll:1.44}
}
export const setupFor=type=>setups[type]?Object.freeze({...handling,...setups[type]}):handling
