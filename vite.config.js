import {defineConfig,loadEnv} from 'vite'
import {formaSync} from './forma-sync/dev.js'
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),['VITE_SITE_URL','VERCEL_'])
 const host=env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
 const site=env.VITE_SITE_URL || (host && 'https://'+host)
 return {
 plugins:[formaSync(),{
  name:'social-image-url',
  transformIndexHtml(html){
   if(!site) return html
   const image=new URL('/apex-rush-leipzig.jpg',site)
   return html.replaceAll('content="/apex-rush-leipzig.jpg"',`content="${image.href}"`)
  }
 }],
 server:{
  watch:{ignored:['**/backend/target/**','**/forma-sync/*.tmp']},
  proxy:{'/party-ws':{target:'ws://127.0.0.1:8788',ws:true}}
 }
 }
})
