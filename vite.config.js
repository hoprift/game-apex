import {defineConfig,loadEnv} from 'vite'
import {racingBinary} from './racing-build.js'
import {racingAssets} from './build-assets.js'
import {formaSync} from './forma-sync/dev.js'
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),['VITE_SITE_URL','VERCEL_'])
 const host=env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
 const site=env.VITE_SITE_URL || (host && 'https://'+host)
 return {
 optimizeDeps:{exclude:['@kern/runtime']},
 build:{target:'esnext',rolldownOptions:{
  output:{codeSplitting:{groups:[
   {name:'three',test:/[\\/]node_modules[\\/]three[\\/]/,priority:2},
   // Lazy chunks share this one instead of importing the entry, which awaits its start assets.
   {name:'game',tags:['$initial'],test:id=>!/[\\/](main\.js|index\.html)$/.test(id),priority:1},
   {name:'scenery',minShareCount:2}
  ]}}
 }},
 plugins:[racingBinary(),racingAssets(),formaSync(),{
  name:'social-image-url',
  transformIndexHtml(html){
   if(!site) return html
   const image=new URL('/apex-rush-leipzig.jpg',site)
   return html.replaceAll('content="/apex-rush-leipzig.jpg"',`content="${image.href}"`)
  }
 }],
 server:{
  strictPort:true,
  fs:{deny:['.env','.env.*','*.{crt,pem,key}','**/.git/**','**/.local/**','**/*.sqlite*']},
  watch:{ignored:['**/.local/**','**/backend/target/**','**/forma-sync/*.tmp']},
  proxy:{
   '/party-ticket':{target:'http://127.0.0.1:5345'},
   '/party-ws':{target:'ws://127.0.0.1:5345',ws:true}
  }
 }
 }
})
