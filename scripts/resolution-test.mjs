import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:5238}})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  for (const mode of ['site','fallback','offline']){
    const p=await browser.newPage({viewport:{width:402,height:874},deviceScaleFactor:3,hasTouch:true})
    const errors=[]
    p.on('pageerror',e=>errors.push(String(e)))
    if(mode==='fallback') await p.route('**/cinema-4k.mp4',r=>r.abort())
    await p.goto(mode==='offline'?pathToFileURL('For Simar.html').href:server.resolvedUrls.local[0],{timeout:90000})
    await p.waitForSelector('.ready')
    await p.tap('#begin')
    await p.waitForFunction(()=>music.currentTime>0.2)
    const result=await p.evaluate(()=>({frame:[music.videoWidth,music.videoHeight],lyrics:[kinetic.width,kinetic.height],visible:document.body.classList.contains('cinema')}))
    console.log(mode,result)
    assert.deepEqual(result.frame,mode==='fallback'?[640,1392]:[1840,4002])
    assert(result.lyrics[0]>=1206 && result.lyrics[1]>=2622)
    assert(result.visible)
    assert.deepEqual(errors,[])
    await p.close()
  }
}finally{
  await browser.close()
  server.httpServer.close()
}
