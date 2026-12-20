import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'

const server=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
let browser
try {
    browser=await chromium.launch({
        executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
        headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
    })
    const page=await browser.newPage()
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto(server.resolvedUrls.local[0]+'?track=alpine&opponents=none',{waitUntil:'domcontentloaded'})
    const key=page.locator('#bindings button').first()
    await key.waitFor({state:'attached'})
    const help=page.locator('#help kbd').first()
    assert.equal(await help.textContent(),'W')
    await page.click('#mixButton')
    const fps=page.locator('#showFps')
    await fps.check()
    await page.waitForFunction(()=>/^\d+ FPS$/.test(document.querySelector('#fps').textContent))
    await fps.uncheck()
    assert.equal(await page.locator('#fps').isHidden(),true)
    await page.click('[data-panel="controlPrefs"]')
    assert.equal(await key.textContent(),'W')
    await key.click()
    await page.keyboard.press('Escape')
    assert.equal(await key.textContent(),'W')
    await key.click()
    await page.keyboard.press('KeyS')
    assert.equal(await key.textContent(),'S')
    assert.equal(await help.textContent(),'S')
    assert.equal(await page.locator('#bindings button').nth(2).textContent(),'W')
    await page.click('#resetKeys')
    assert.equal(await key.textContent(),'W')
    assert.equal(await help.textContent(),'W')
    await page.click('[data-panel="mixer"]')
    const mixer=page.locator('#mixer input[type=range]')
    assert.equal(await mixer.count(),5)
    await mixer.first().fill('35')
    assert.match(await mixer.first().locator('..').textContent(),/35 %/)
    await page.click('#prefClose')
    assert.equal(await page.locator('#preferences').isHidden(),true)
    assert.deepEqual(errors,[])
    console.log('Keyboard binding cancellation, swap and reset passed')
} finally {
    await browser?.close()
    server.httpServer.close()
}
