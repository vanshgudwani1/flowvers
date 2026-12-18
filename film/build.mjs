import { build } from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
const {outputFiles}=await build({entryPoints:['film/frame.ts'],bundle:true,minify:true,write:false})
const font=(family,key,style,w)=>'@font-face{font-family:'+family+';font-weight:'+w+';font-style:'+style+';src:url(data:font/woff2;base64,'+read('node_modules/@fontsource/'+key.split('-latin-')[0]+'/files/'+key+'.woff2').toString('base64')+')}'
const score=JSON.parse(read('public/timeline.json'))
const art=JSON.parse(read('public/artwork.json'))

const html=`<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>Simar · Prelude</title>
<style>
${font('Cormorant','cormorant-garamond-latin-400-italic','italic',400)}
${font('Cormorant','cormorant-garamond-latin-400-normal','normal',400)}
${font('Manrope','manrope-latin-800-normal','normal',800)}
*{box-sizing:border-box}body{margin:0;overflow:hidden;background:black;color:white;display:grid;place-items:center;height:100dvh}
canvas{width:min(100vw,45.977dvh);height:auto}button{position:absolute;top:80%;border-radius:50px;padding:10px 32px;border:1px solid #ffd3ec;background:#180917a6;color:#ffe2ee;font:italic 24px Cormorant}
audio{position:absolute;bottom:3%;width:min(92vw,38dvh);opacity:.74}
[hidden]{display:none}</style>
<canvas width=1840 height=4002></canvas>
<button id="start">Experience it</button>
<audio hidden controls playsinline src="data:audio/mp4;base64,${read('public/zulfein.m4a').toString('base64')}"></audio>
<script id=timing type=application/json>${JSON.stringify(score.lyrics)}</script>
<script id=clouds type=application/json>${JSON.stringify(art)}</script>

<script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script>
<script>
const music=document.querySelector('audio'),start=document.querySelector('#start')
let playing=false,control=0
function show(){music.hidden=false;clearTimeout(control);control=setTimeout(()=>{if(!music.paused)music.hidden=true},2450)}
start.onclick=()=>{music.currentTime=0;music.play();start.hidden=true}
document.querySelector('canvas').onclick=()=>{if(!start.hidden)return start.click();if(music.hidden)show();else music.paused?music.play():music.pause()}
function tick(){if(!music.paused){draw(music.currentTime);requestAnimationFrame(tick)}}
music.onplay=()=>{if(window.ready)tick();else music.onpause=null}
music.onpause=()=>{if(!music.ended)show()}
music.onseeked=()=>{if(window.ready)draw(music.currentTime)}
music.onended=()=>{music.hidden=true;draw(1.9);start.hidden=false;start.textContent='Replay'}
start.disabled=true
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause()});const check=setInterval(()=>{if(window.ready){start.disabled=false;clearInterval(check)}if(window.failure){start.textContent='Please use the MP4 preview';clearInterval(check)}},70)
</script>`
write('.review/studio.html',html)
