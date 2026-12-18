import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { strict as assert } from 'node:assert'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 const p=await browser.newPage({viewport:{width:402,height:874},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(pathToFileURL('Simar - Prelude.html').href)
 await p.tap('button')
 await p.waitForFunction(()=>music.currentTime>.45)
 await p.touchscreen.tap(200,400)
 await p.waitForSelector('audio',{state:'visible'})
 await p.touchscreen.tap(200,400)
 assert(await p.evaluate(()=>music.paused))
 await p.evaluate(()=>{music.currentTime=23.44})
 await p.waitForTimeout(400)
 await p.screenshot({path:'.review/lake-iphone.png'})
 await p.evaluate(()=>{music.currentTime=33;music.play()})
 await p.waitForFunction(()=>music.ended)
 await p.tap('button')
 await p.waitForFunction(()=>!music.paused&&music.currentTime>.25&&music.currentTime<2)
 assert.deepEqual(errors,[])
 console.log('Preview passed touch, pause, seek, end and replay at 402 x 874.')
} finally {await browser.close()}
