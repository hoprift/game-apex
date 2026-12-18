import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:960,height:540}})
page.on('pageerror',e=>console.log(e.stack))
page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,350))})
await page.goto('http://127.0.0.1:5280/strecken.html?track=cairo&pause&view=4&m=30')
await page.waitForFunction(()=>document.querySelector('#meter')?.textContent.includes('/'),null,{timeout:35000})
await page.addStyleTag({content:'header,footer{display:none!important}'})
for(const [m,id] of [[645,'Fischersteg'],[1725,'Nilfahrt'],[1770,'Fischerboote'],[1920,'Schilfbucht'],[1850,'Hausboot'],[3110,'Anleger'],[2980,'Westufer'],[480,'Nil'],[1830,'Ufer']]){
 await page.evaluate(m=>{const el=document.querySelector('#position');el.value=m;el.dispatchEvent(new Event('input'));document.querySelector('#view').value=[1830].includes(m)?'0':'4'},m)
 await page.waitForFunction(m=>document.querySelector('#meter').textContent.startsWith(m+' /'),m)
 await page.waitForTimeout(330)
 await page.screenshot({path:'progress/cairo/'+id+'.jpg',quality:90})
 console.log(id)
}
}finally{await browser.close()}
