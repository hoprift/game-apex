import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:960,height:540}})
page.on('pageerror',e=>console.log(e.stack))
page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,350))})
await page.goto('file:///C:/Users/Marius/OneDrive/Desktop/Projects/racing/Strecken-Vorschau.html?track=cairo&pause&view=4&m=30')
await page.waitForFunction(()=>document.querySelector('#meter')?.textContent.includes('/'),null,{timeout:35000})
await page.addStyleTag({content:'header,footer{display:none!important}'})
for(const [m,id] of [[3720,'Anstieg'],[3890,'Palmenoase']]){
 await page.evaluate(m=>{const el=document.querySelector('#position');el.value=m;el.dispatchEvent(new Event('input'));document.querySelector('#view').value=![3280,3490,3890,4210].includes(m)?'0':'4'},m)
 await page.waitForFunction(m=>document.querySelector('#meter').textContent.startsWith(m+' /'),m)
 await page.waitForTimeout(330)
 await page.screenshot({path:'progress/cairo/'+id+'.jpg',quality:90})
 console.log(id)
}
}finally{await browser.close()}
