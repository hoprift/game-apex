import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.setDefaultTimeout(75000)
 page.on('pageerror',e=>console.log(e.stack))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 await page.goto('http://127.0.0.1:5279/')
 await page.waitForSelector('article')
 console.log('Stream',await page.locator('article').count(),await page.locator('button').count())
 await page.goto(pathToFileURL(resolve('Apex-Rush.html')).href+'?track=cairo&opponents=none')
 await page.waitForFunction(()=>!!globalThis.kernPilot&&!!document.querySelector('#partyOpen')?.onclick)
 await page.locator('#start').click()
 await page.locator('button[data-mode="classic"]').click()
 await page.keyboard.down('w')
 await page.waitForFunction(()=>kernPilot.status().ticks>60)
 console.log(await page.evaluate(()=>JSON.stringify(kernPilot.status()).slice(0,500)))
 await page.screenshot({path:'progress/cairo/Rennen.jpg',quality:90})
}finally{await browser.close()}
