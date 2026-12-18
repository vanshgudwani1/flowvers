import {build} from 'esbuild'
import {readFileSync as read} from 'node:fs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {outputFiles}=await build({entryPoints:['film/titles.ts'],bundle:true,format:'iife',globalName:'Titles',write:false,minify:true})
const font=(family,key,style,w)=>'@font-face{font-family:'+family+';font-weight:'+w+';font-style:'+style+';src:url(data:font/woff2;base64,'+read('node_modules/@fontsource/'+key.split('-latin-')[0]+'/files/'+key+'.woff2').toString('base64')+')}'
const lines=JSON.parse(read('public/timeline.json')).lyrics
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.error(e))
 await p.setContent('<style>'+font('Cormorant','cormorant-garamond-latin-400-italic','italic',400)+font('Cormorant','cormorant-garamond-latin-400-normal','normal',400)+font('Manrope','manrope-latin-800-normal','normal',800)+'</style><canvas width=800 height=1740></canvas>')
 await p.addScriptTag({content:outputFiles[0].text})
 await p.evaluate(async lines=>{
  for(const f of ['italic 400 60px Cormorant','400 60px Cormorant','800 60px Manrope'])await document.fonts.load(f)
  const g=document.querySelector('canvas').getContext('2d',{willReadFrequently:true})
  g.scale(2,2)
  window.paint=t=>{g.clearRect(0,0,400,870);Titles.typeface(g,t,lines);if(t>199)Titles.note(g,t)}
  for(const l of lines)paint(l.end-.12)
 },lines)
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-i','.review/master.mp4','-framerate','30','-f','image2pipe','-vcodec','png','-i','pipe:0','-filter_complex','[0:v]tpad=stop_mode=clone:stop_duration=14[base];[base][1:v]overlay=shortest=1:format=yuv420[out]','-map','[out]','-map','0:a','-c:a','copy','-c:v','libx264','-threads','5','-preset','veryfast','-crf','19','-maxrate','6200k','-bufsize','9500k','-movflags','+faststart','Simar - Complete.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const done=once(proc,'exit')
 let png
 for(let i=0;i<6375;i++){
  if(i<=6150)png=Buffer.from(await p.evaluate(t=>{paint(t);return document.querySelector('canvas').toDataURL().split(',')[1]},i/30),'base64')
  if(!proc.stdin.write(png))await once(proc.stdin,'drain')
  if(i%900===0)console.log('Lettered through',i/30)
 }
 proc.stdin.end()
 if((await done)[0]) throw Error('Encoding failed')
}finally{await browser.close()}
