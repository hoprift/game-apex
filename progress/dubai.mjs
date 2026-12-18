import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const width=Number(process.env.WIDTH)||704
const page=await browser.newPage({viewport:{width,height:width*9/16}})
page.on('pageerror',e=>console.log(e.stack))
await page.goto(new URL('../Dubai-Live.html',import.meta.url).href)
await page.waitForFunction(()=>document.querySelector('#meter')?.textContent.includes('/'),null,{timeout:35000})
console.log(page.url(),await page.locator('#meter').textContent(),await page.locator('#view').inputValue());await page.addStyleTag({content:'header,footer{display:none!important}'})
for(const id of process.argv.slice(2)){
 const m=parseInt(id)
 await page.evaluate(({m,id})=>{const el=document.querySelector('#position');el.value=m;el.dispatchEvent(new Event('input'));document.querySelector('#view').value=id.endsWith('r')?'0':'4'}, {m,id})
 await page.waitForFunction(m=>document.querySelector('#meter').textContent.startsWith(m+' /'),m)
 await page.waitForTimeout(300)
 await page.screenshot({path:'progress/dubai/'+id+'.jpg',quality:92})
 console.log(id)
}
}finally{await browser.close()}

