import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'

// Run against the web build: the menu stays free of course code, a selected
// course loads ahead, and a failed download recovers or shows an error.
const server=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
let browser
try{
    browser=await chromium.launch({
        executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
        headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
    })
    async function open(block){
        const page=await browser.newPage({viewport:{width:960,height:600}})
        page.setDefaultTimeout(90000)
        const scripts=[],errors=[]
        page.on('pageerror',error=>errors.push(error.message))
        page.on('request',request=>{
            const name=new URL(request.url()).pathname.match(/^\/assets\/(.*)-[\w-]{8}\.js$/)?.[1]
            if(name)scripts.push(name)
        })
        await page.route(/\/assets\/(mesa|race-world)-[\w-]{8}\.js$/,route=>block(route)?route.abort():route.continue())
        await page.goto(server.resolvedUrls.local[0]+'?track=alpine&opponents=none',{waitUntil:'domcontentloaded'})
        await page.waitForFunction(()=>!!globalThis.kernPilot)
        return {page,scripts,errors}
    }
    async function select(page,id){
        await page.locator('#raceOptions').click()
        await page.locator('#chooseCourse').click()
        await page.locator('#trackGrid button',{has:page.locator('img[src*="/'+id+'-"]')}).click()
        await page.locator('#raceApply').click()
    }
    {
        let failures=0
        const {page,scripts,errors}=await open(route=>/mesa/.test(route.request().url())&&failures++<2)
        await page.waitForLoadState('networkidle')
        console.log('Menu',scripts.join(' '))
        assert.ok(scripts.includes('alpine')&&scripts.includes('race-world'))
        assert.ok(!scripts.includes('mesa')&&!scripts.includes('rio'))
        const before=scripts.length
        await select(page,'mesa')
        await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>/\/mesa-.*\.bin/.test(r.name)))
        assert.ok(scripts.slice(before).every(name=>name==='mesa'))
        await page.locator('#start').click()
        await page.waitForFunction(()=>kernPilot.status().ticks>0)
        assert.equal(await page.evaluate(()=>kernPilot.status().track),'mesa')
        assert.equal(failures>=2,true)
        assert.deepEqual(errors,[])
        await page.close()
        console.log('Failed course download recovered')
    }
    {
        let blocked=true
        const {page,errors}=await open(route=>blocked&&/race-world/.test(route.request().url()))
        await page.locator('#start').click()
        await page.locator('#result').filter({hasText:'Strecke konnte nicht geladen werden'}).waitFor()
        assert.equal(await page.getAttribute('body','data-mode'),'menu')
        assert.equal(await page.locator('#start').isEnabled(),true)
        blocked=false
        await page.locator('#start').click()
        await page.waitForFunction(()=>kernPilot.status().ticks>0)
        assert.equal(await page.locator('#result').textContent(),'')
        assert.deepEqual(errors,[])
        await page.close()
        console.log('Loading error shown and retried')
    }
}finally{
    await browser?.close()
    server.httpServer.close()
}
