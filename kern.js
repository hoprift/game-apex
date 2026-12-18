import {init,KERN_VERSION,KERN_ABI} from '@kern/runtime'
import {loadBytes} from '#kern-source'

// Each server worker and browser tab owns its own initialized WASM module.
async function start(){
 try{
  if(KERN_VERSION!=='0.12.1'||KERN_ABI!==1)throw Error('Kern SDK inkompatibel')
  return await init(await loadBytes())
 }catch(error){
  if(typeof document!=='undefined'){
   const message=document.createElement('div')
   message.setAttribute('role','alert')
   message.style.cssText='position:fixed;inset:0;display:grid;place-items:center;z-index:2147483647;background:#081226;color:white;font:600 18px system-ui'
   message.textContent='Kern konnte nicht geladen werden. Bitte lade das Spiel neu.'
   document.body.append(message)
  }
  throw error
 }
}
export const kern=await start()
