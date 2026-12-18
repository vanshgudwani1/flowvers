import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {once} from 'node:events'
const movie=process.argv.includes('--movie')
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage()
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,2000))})
 p.on('pageerror',e=>console.error(e))
 await p.goto(pathToFileURL('.review/studio.html').href)
 await p.waitForFunction(()=>window.ready||window.failure)
 const failure=await p.evaluate(()=>window.failure);if(failure)throw Error(failure)
 await p.evaluate(()=>window.clean=true)
 const frame=async t=>Buffer.from(await p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.962).split(',')[1]},t),'base64')
 if(movie){
   const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-i','public/zulfein.m4a','-c:a','copy','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','-shortest','.review/master.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
   const done=once(proc,'exit')
   for(let i=0;i<5972;i++){
     if(!proc.stdin.write(await frame(i/30)))await once(proc.stdin,'drain')
     if(i%450===0)console.log('Rendered to',i/30,'seconds')
   }
   proc.stdin.end()
   if((await done)[0]) throw Error('Encoding failed')
 }else{
   await p.click('button')
   await p.waitForFunction(()=>document.querySelector('audio').currentTime>.45)
   await p.evaluate(()=>document.querySelector('audio').pause())
   const times=[34.7,37.6,42,46,51,55,61,70,74,81,85.7,91,98,104,113,120,129,139,148,152,158,163,167,177,185,193,198]
   for(const [i,t] of times.entries())writeFileSync('.review/f'+i+'.jpg',await frame(t))
 }
}finally{await b.close()}
