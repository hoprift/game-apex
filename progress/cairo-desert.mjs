import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:960,height:540}})
page.on('pageerror',e=>console.log(e.stack))
page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,350))})
await page.goto('http://127.0.0.1:5280/strecken.html?track=cairo&pause&view=4&m=30')
await page.waitForFunction(()=>document.querySelector('#meter')?.textContent.includes('/'),null,{timeout:35000})
await page.addStyleTag({content:'header,footer{display:none!important}'})
for(const [m,id] of [[3175,'Brueckenabfahrt'],[3375,'Dorf'],[3480,'Pass'],[3720,'Anstieg'],[3830,'Kamm'],[3970,'Abfahrt'],[4180,'Oase'],[4410,'Heimweg'],[3280,'Duenendorf'],[3490,'Sandsteinpass'],[3890,'Palmenoase'],[4210,'Quelle']]){
 await page.evaluate(m=>{const el=document.querySelector('#position');el.value=m;el.dispatchEvent(new Event('input'));document.querySelector('#view').value=![3280,3490,3890,4210].includes(m)?'0':'4'},m)
 await page.waitForFunction(m=>document.querySelector('#meter').textContent.startsWith(m+' /'),m)
 await page.waitForTimeout(330)
 await page.screenshot({path:'progress/cairo/'+id+'.jpg',quality:90})
 console.log(id)
}
}finally{await browser.close()}
