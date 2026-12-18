import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:960,height:540}})
page.on('pageerror',e=>console.log(e.stack))
page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,350))})
await page.goto('http://127.0.0.1:5280/strecken.html?track=cairo&pause&view=4&m=30')
await page.waitForFunction(()=>document.querySelector('#meter')?.textContent.includes('/'),null,{timeout:35000})
await page.addStyleTag({content:'header,footer{display:none!important}'})
for(const [m,id] of [[830,'Gewuerzmarkt'],[1480,'Basar'],[1630,'Teppichgasse'],[1830,'Ufer'],[2025,'Metro'],[2170,'Marktplatz'],[2690,'Cafes'],[340,'Wueste'],[1950,'Kairo'],[1450,'Zitadelle'],[1850,'Hausboot'],[2030,'Hochbahn'],[2180,'Markt'],[831,'Altstadt']]){
 await page.evaluate(m=>{const el=document.querySelector('#position');el.value=m;el.dispatchEvent(new Event('input'));document.querySelector('#view').value=![1950,1450,1850,2030,2180,831].includes(m)?'0':'4'},m)
 await page.waitForFunction(m=>document.querySelector('#meter').textContent.startsWith(m+' /'),m)
 await page.waitForTimeout(330)
 await page.screenshot({path:'progress/cairo/'+id+'.jpg',quality:90})
 console.log(id)
}
}finally{await browser.close()}
