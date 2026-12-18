import {typeface} from "./titles"
import {details} from './details'
import {space,ease,gate} from './space'
import {sin,cos,tau,random,clamp} from '../src/shapes'
import {butterfly} from './wing'
const output=document.querySelector('canvas')!
const scale=output.width/400
const g=output.getContext('2d',{alpha:false})!
const scene=document.createElement('canvas')
scene.width=output.width;scene.height=output.height
const rand=random(431)
const stars=Array.from({length:360},()=>[rand(),rand(),rand(),rand()])
const white='#fff6e8',pink='#ffc8df',blue='#a2ddff'
function glow(x:number,y:number,r:number,c:string,opacity:number){
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=clamp(opacity)
 const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(.25,c+'52');gr.addColorStop(1,c+'00')
 g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function ring(x:number,y:number,r:number,alpha:number,water=false){
 g.save();g.translate(x,y);g.scale(1,water?.24:1)
 const rim=g.createLinearGradient(-r,0,r,r)
 for(const [p,c] of [[0,'#b1e7ff'],[.19,'#778aef06'],[.47,'#ffedca'],[.68,'#e486ef18'],[.96,'#b1e7ff']] as const)rim.addColorStop(p,c)
 g.strokeStyle=rim
 for(let k=0;k<5;k++){
  g.globalAlpha=clamp(alpha/(k+1));g.lineWidth=k*2+.78
  g.beginPath();g.arc(0,0,r,tau*.01,tau);g.stroke()
 }
 g.restore()
}
function paint(t:number){
 const E=(a:number,b:number)=>ease(a,b,t),G=(a:number,b:number,c:number,d:number)=>gate(a,b,c,d,t)
 g.setTransform(1,0,0,1,0,0);g.drawImage(scene,0,0)
 g.scale(scale,scale)
 glow(200,365,290,'#fa5f9c',.28*G(0,2,4,6)+.37*G(28,30,32.6,33.6))
 glow(205,390,305,'#456cff',.33*G(4,7.2,8,11)+.26*G(14,16,18,19))
 // The same orbit refracts into the dew, then circles the iris and turns into lake rings.
 const dew=G(2.2,4.55,5.52,6.6),lx=125+75*E(2.75,5.52),ly=363+72*E(2.75,5.52)
 if(dew){
  const r=5+55*E(2.2,4.7)+591*E(4.36,6.3)**3
  ring(lx,ly,r,dew);glow(lx-r*.61,ly-r*.78,28,'#ffefd9',dew)
  glow(lx,ly,r,'#6bcaff',.62*dew)
 }
 if(t>18.1&&t<19.6)ring(207,405,38+570*E(18,19.6)**2,G(18.1,18.6,19.1,19.6))
 const water=G(19,20,27.7,28.77)
 if(t>18.86&&t<25.1)shore(t)
 if(water){
   for(let i=0;i<6;i++){
    const v=((t-19+i*.79)%4.74)/4.74
    ring(167,597-69*E(22,26)+v*93,5+v*320,water*sin(v*Math.PI)*.63,true)
   }
   for(const [u,v,a,b] of stars){
    const p=(v+t*.026)%1
    g.globalAlpha=water*(.38+.33*sin(3*t+u*30))*sin(p*Math.PI)
    g.fillStyle=a<.64?white:blue; g.fillRect(u*400,470+p*386,2+8*b*p,1)
   }
   g.globalAlpha=1
 }
 // Silk stitches around the written lyric, moving at different depths.
 const thread=G(7.67,9.54,12.94,14.18)
 if(thread){
  g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<140;i++){
    const k=i/140,q=sin(t*1.6+3*k),p=cos(2*k+t)
    g.globalAlpha=thread*(.06+.15*(i%7===0?1:0))
    g.lineWidth=.45;g.strokeStyle=i%3?blue:pink
    g.beginPath();g.moveTo(248+76*k,-14)
    g.bezierCurveTo(215+45*q,236+78*p,20,110,-8+28*q,264+65*k)
    g.bezierCurveTo(-30+q*53,420,89,414+29*p,85,433+k*8)
    g.bezierCurveTo(-46,468+25*k,-39,564,94,585+37*k)
    g.bezierCurveTo(351,602+104*p,443+46*q,722,87,900)
    g.stroke()
  }
  g.restore()
 }
 function path(s:number){
  const A=(a:number,b:number)=>ease(a,b,s)
  const z=A(1.4,4.8), fly=A(4.95,7.75)
  if(s<8.5)return [206+149*sin(1.72*s+.28)*(1-z)-52*z+46*fly+79*fly*sin(2.7*s),193+75*cos(2*s)+172*z+87*fly,28+13*sin(s*2)+55*fly]
  if(s<19)return [263+43*sin(1.2*s),350+13*sin(3*s),11]
  return [196+142*sin(s*1.79),435+141*cos(s*1.13)+82*sin(.86*s),29+17*cos(t*1.66)]
 }
 const wings=G(-.5,.84,7.86,8.55)+G(19.33,20.38,27.83,28.87)
 if(wings){
   const [x,y,r]=path(t)
   g.save();g.globalCompositeOperation='lighter'
   for(let j=0;j<170;j++){
     const [u,v,k]=stars[j], [X,Y]=path(t-u*.93)
     g.fillStyle=k>.5?white:blue;g.globalAlpha=wings*(1-u)*.88
     g.fillRect(X+34*u*(v-.5),Y+27*u*(k-.5),1+k,1+k)
   }
   butterfly(g,x,y,r,2.53*t,.51*cos(t*3),wings);g.restore()
 }
 const flash=G(5.24,5.74,5.78,6.27)+G(18.36,18.91,18.96,19.46)+G(28.07,28.53,28.57,28.96)
 glow(210,418,630,'#c4deff',flash*.77)
 if(t>27){
  const d=E(27,28.85)
  ring(200,464,12+510*d**3,sin(Math.PI*d))
 }
 if(t>=33)details(g,t,glow,ring)
 if(!window.clean)typeface(g,t,JSON.parse(document.getElementById("timing")!.textContent!))
 g.fillStyle='#000';g.globalAlpha=Math.max(1-E(-.18,.6),E(220,221));g.fillRect(0,0,400,870);g.globalAlpha=1
}
function shore(t:number){
 const u=ease(19,24.6,t),alpha=gate(18.95,20.16,23.23,25.06,t)
 const x=290-152*u, y=427-211*ease(23.35,25.4,t)
 const sc=.49+.87*u
 // A narrow shelf above the waterline. A second wet reflection breaks into strips.
 g.save();g.globalAlpha=alpha;g.translate(x,y);g.scale(sc,sc)
 g.fillStyle='#080b20';g.beginPath();g.ellipse(0,151,175,10,0,0,tau);g.fill()
 for(let i=0;i<85;i++){
  const [a,b,c]=stars[i]
  g.fillStyle=i%2?'#89bafe':'#353984'
  g.globalAlpha=alpha*(1-b)*.48; g.fillRect(142*(a-.5)+12*sin(18*b+t*4),165+b*167,8*c+3,1.8)
 }
 g.globalAlpha=alpha
 const ribbon=(a:string,b:string,c:string,w:number)=>{
   const grad=g.createLinearGradient(-w,0,w,0);grad.addColorStop(0,a);grad.addColorStop(.22,b);grad.addColorStop(.86,c);grad.addColorStop(1,'#98b6e5');return grad
 }
 const dress=ribbon('#fdf1ff','#588cd0','#203b77',55)
 g.fillStyle=dress;g.strokeStyle='#bde1ff';g.lineWidth=.9
 g.fillRect(-11,115,7,34);g.fillRect(7,115,7,34)
 // Each fold has a different phase, with the greatest displacement at the free edge.
 function pleat(i:number,v:number){
    const wind=sin(4*v+t*2)+.25*sin(10*v+4*t)
    return [i*(18+35*v**1.45)+v*v*(wind*10+14)+3*sin(i*20+v),v*153-22+v*v*4*cos(i*17+t)]
 }
 for(let j=0;j<80;j++){
    const p=j/40-1;g.beginPath()
    for(let k=0;k<=24;k++)g.lineTo(...pleat(p,k/24))
    for(let k=24;k>=0;k--)g.lineTo(...pleat(p+.033,k/24))
    g.closePath();g.fillStyle=dress;g.fill()
    g.globalAlpha=alpha*(.08+.17*(.5+cos(20*p)*.5));g.stroke();g.globalAlpha=alpha
 }
 for(const v of [.5,.77,1]){
   g.beginPath()
   for(let k=-50;k<=50;k++)g.lineTo(...pleat(k/50,v))
   g.stroke()
 }
 g.fillStyle=ribbon('#fdf1ff','#36589b','#1b2c5b',34)
 g.beginPath();g.moveTo(-14,-77);g.quadraticCurveTo(-30,-72,-30,-64);g.lineTo(-37,14);g.lineTo(-27,17)
 g.lineTo(-20,-20);g.lineTo(-21,9);g.lineTo(23,9);g.lineTo(22,-19);g.lineTo(31,16);g.lineTo(42,11);g.lineTo(28,-64);g.quadraticCurveTo(24,-77,7,-77);g.closePath();g.fill();g.stroke()
 g.fillStyle='#100d23';g.beginPath();g.ellipse(-2,-95,18,24,-.1,0,tau);g.fill();g.stroke()
 const hair=(i:number,v:number)=>[i*(16+4*sin(4*v)-4*v)+v*v*4*sin(13*i+t*2)+v**1.9*(31+20*sin(t*2+v*5+i*.4))+5*v*sin(i*4+v*6+t),-102+169*v-14*v*v*i*i]
 for(let k=-65;k<=65;k++){
   const i=k/65;g.beginPath()
   for(let j=0;j<34;j++)g.lineTo(...hair(i,j/33))
   g.lineWidth=1.65;g.strokeStyle=Math.abs(k)>63?'#bcadca':k%8?'#0c0b1c':'#252443';g.stroke()
 }
 for(const [a,b,c] of stars){
    const [X,Y]=pleat(a*2-1,b)
    if(Y<68&&X>0)continue;g.globalAlpha=alpha*c*.83;g.fillStyle=white;g.fillRect(X,Y,1.5,1.5)
 }
 g.restore()
}
async function init(){
 await Promise.all(['italic 400 60px Cormorant','400 60px Cormorant','800 60px Manrope'].map(f=>document.fonts.load(f)))
 const frame=await space(scene)
 window.draw=(t:number)=>{frame(t);paint(t)}
 window.draw(1.9)
 window.ready=true
}
init().catch(e=>{console.error(e);window.failure=String(e)})
