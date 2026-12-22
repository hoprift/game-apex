// One chunk per course. Vite needs a literal path for every import.
const loaders={
 cairo:()=>import('./cairo.js'),
 coast2:()=>import('./coast-city.js'),
 alpine:()=>import('./alpine.js'),
 mesa:()=>import('./mesa.js'),
 port:()=>import('./port.js'),
 dubai:()=>import('./dubai.js'),
 sakura:()=>import('./sakura.js'),
 lava:()=>import('./lava.js'),
 hawaii:()=>import('./hawaii.js'),
 savanna:()=>import('./savanna.js'),
 moon:()=>import('./moon.js'),
 sole:()=>import('./sole.js'),
 vegas:()=>import('./vegas.js'),
 santorini:()=>import('./santorini.js'),
 atlantis:()=>import('./atlantis.js'),
 pirate:()=>import('./pirate.js'),
 medieval:()=>import('./medieval.js'),
 jungle:()=>import('./jungle.js'),
 factory:()=>import('./factory.js'),
 leipzig:()=>import('./leipzig.js'),
 rio:()=>import('./rio.js')
}
export const districtIds=Object.keys(loaders)
// Holds the courses loaded so far. World building reads it synchronously.
export const districts={}
export async function loadDistrict(id){
 districts[id]??=await loaders[id]()
}
