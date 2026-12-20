import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const vite=await createServer({server:{port:5341,host:'127.0.0.1',hmr:false,watch:null}})
await vite.listen()
let browser
try{
 browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 page.on('pageerror',err=>console.error(err.stack))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
 await page.route('**/main.js*',async route=>{
 const res=await route.fetch({timeout:90000})
 await route.fulfill({response:res,body:await res.text()+'\n'+`
 await prepareForma('specials')
 const standingsDemo=['Luna','Marius','Felix','June'].map((name,i)=>({id:i,name,place:i+1,time:56+i*.46,points:[29,33,23,17][i],earned:[10,8,6,5][i],car:{...player.userData.options,paint:['#11aaff','#ff2449','#ff9c13','#88ffaa'][i],type:['coupe','hyper','muscle','rally'][i],stripe:'#ffffff'}}))
 partyResult={room:{series:[1,2,3,4],completed:4,standings:standingsDemo,players:standingsDemo},me:1}
 party.podiumControls=()=>{}
 online=true
 driver.lapTimes=[56];driver.lastLap=56
 setMode('end')
 `})
 })
 await page.goto('http://127.0.0.1:5341/',{timeout:120000,waitUntil:'domcontentloaded'})
 await page.waitForSelector('.cupDriver',{timeout:90000})
 await page.waitForTimeout(2300)
 await page.screenshot({path:'progress/cup-final.jpg',quality:90})
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(500)
 await page.screenshot({path:'progress/cup-mobile.jpg',quality:90})
}finally{await browser?.close();await vite.close()}
