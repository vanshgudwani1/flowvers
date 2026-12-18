import {ease,gate} from './space'
import {sin,cos,tau,random,clamp} from '../src/shapes'
import {butterfly} from './wing'

const rand=random(979)
const field=Array.from({length:370},()=>[rand(),rand(),rand(),rand()])
const gold='#ffe2ac', pearl='#fff3ef', blue='#a6dfff',pink='#ffb7db'
type Brush=CanvasRenderingContext2D
export function details(g:Brush,t:number,glow:Function,ring:Function){
 const E=(a:number,b:number)=>ease(a,b,t),G=(a:number,b:number,c:number,d:number)=>gate(a,b,c,d,t)
 const lanterns=G(54.4,57.3,65.46,68.6)
 const garden=G(37.4,39.6,54,57.89)+G(80.42,83.2,93.1,96.1)+G(143.6,146.2,155.8,158.6)+G(187.48,190.5,194,198)
 const under=G(94.32,96.72,112.53,116.22)
 const wish=G(134.9,137.82,142.56,144.94)
 const recovery=G(116.5,118.43,124.42,126.71)
 const mirrored=G(65.84,68.43,75.96,77.85)
 const duet=G(124.9,127.38,133.4,136.33)
 g.save()
 glow(194,359,258,blue,.25*lanterns+.27*duet+.13*under)
 glow(203,368,303,'#e85498',.24*garden+.25*recovery)
 if(under){
  g.save();g.globalCompositeOperation='lighter'
  for(const [u,v,d,k] of field.slice(0,124)){
   const z=(v+t*(.043+.12*d))%1
   const x=400*u+22*sin(t+k*11+z*3),y=900-z*950
   const r=1+d**6*21
   ring(x,y,r,.56*under*(.35+.65*k))
   g.globalAlpha=under*.7;g.fillStyle=pearl;g.fillRect(x-r*.6,y-r*.7,.84+r*.067,1.34)
  }
  g.restore()
 }
 // Three moving oval mirrors. Their reflected light turns into two ribbons.
 if(mirrored){
  const age=t-67
  for(let i=-1;i<=1;i++){
   const a=i*1.77+age*.61
   const x=200+189*sin(a),y=326+39*sin(a*2),s=.76+.35*cos(a)
   g.save();g.translate(x,y);g.scale(s,s);g.rotate(.14*sin(a))
   g.globalAlpha=mirrored;g.beginPath();g.ellipse(0,0,77,145,0,0,tau)
   const m=g.createLinearGradient(-76,-144,88,145)
   m.addColorStop(0,'#5267a6');m.addColorStop(.54,'#100d29');m.addColorStop(1,'#8f4469')
   g.fillStyle=m;g.fill();g.lineWidth=1.4;g.strokeStyle=gold;g.stroke();g.clip()
   for(const [u,v,d] of field.slice(0,188)){g.fillStyle=pearl;g.fillRect(u*158-79,v*284-142,d*1.56,d*1.56)}
   g.fillStyle='#08081a';g.strokeStyle='#cfa9db';g.lineWidth=.8
   g.beginPath();g.moveTo(-92,147);g.quadraticCurveTo(-91,102,-29,84)
   g.bezierCurveTo(-12,57,-91,-53,-34,-80);g.bezierCurveTo(-2,-110,35,-82,36,-42)
   g.lineTo(29,-26);g.lineTo(45,-7);g.lineTo(36,-3);g.lineTo(35,6);g.lineTo(31,8);g.lineTo(35,12)
   g.quadraticCurveTo(35,33,14,31);g.lineTo(7,70);g.lineTo(94,107);g.lineTo(94,157);g.closePath();g.fill();g.stroke()
   for(let j=0;j<30;j++){g.globalAlpha=mirrored*.32;g.beginPath();g.moveTo(-2+j*.67,-83);g.bezierCurveTo(-103,11,38+j,50+23*cos(t+j*.12),-58+j,158);g.lineWidth=.53;g.stroke()}
   g.restore()
  }
 }
 if(lanterns){
  g.save();g.globalCompositeOperation='lighter'
  for(let j=0;j<12;j++){
   const u=(j/12+t*.119)%1, r=28+315*u**2
   g.globalAlpha=lanterns*sin(Math.PI*u)*.4
   g.strokeStyle=j%2?gold:pink;g.lineWidth=1.45;g.setLineDash([1,7])
   g.beginPath();g.moveTo(200-r,402+r*.62);g.lineTo(200-r,383);g.ellipse(200,383,r,1.52*r,0,Math.PI,tau);g.lineTo(200+r,402+r*.62);g.stroke()
  }
  g.restore()
 }
 if(garden){
  for(const [u,v,k,a] of field.slice(0,68)){
   const z=(v+t*(.043+.036*k))%1
   const x=200+(u-.5)*(160+715*z)+64*sin(2*z+t*.7+k*7)
   const y=383+(a-.5)*(216+1030*z)+125*z
   const r=1+z**3*22*k
   g.save();g.translate(x,y);g.scale(.16+.84*Math.abs(cos(t*2+a*17)),1)
   g.rotate(k*7+t*.84);g.globalAlpha=garden*sin(z*Math.PI)*(.49+.5*k)
   const petal=g.createLinearGradient(-r,-r,r,r)
   petal.addColorStop(0,pearl);petal.addColorStop(.36,pink);petal.addColorStop(1,'#833264')
   g.fillStyle=petal;g.beginPath();g.moveTo(0,-r);g.bezierCurveTo(r,-r,.68*r,.56*r,0,r);g.quadraticCurveTo(-r,0,0,-r);g.fill();g.restore()
  }
 }
 if(recovery){
  const s=E(118.62,121.04)
  g.save();g.globalCompositeOperation='lighter'
  for(const [u,v,k] of field){
   const p=(v+t*.41)%1
   const y=513-p*248
   const x=200+(1-s)*130*(u-.5)+10*sin(y*.078)+6*cos(4*t+y*.13)
   g.globalAlpha=recovery*clamp((s-p)*13)*k;g.fillStyle=gold;g.fillRect(x,y,2,2)
  }
  glow(200,513-s*248,102,gold,recovery*.69)
  g.restore()
 }
 if(wish){
   g.save();g.globalCompositeOperation='lighter'
   const path=[[37,409],[111,359],[177,433],[261,307],[319,320],[359,227]]
   for(let j=0;j<path.length;j++){
    const k=E(135.81+j*.37,136.68+j*.37)*wish,[x,y]=path[j]
    if(j){g.globalAlpha=k*.62;g.strokeStyle=pearl;g.beginPath();g.moveTo(path[j-1][0],path[j-1][1]);g.lineTo(x,y);g.stroke()}
    glow(x,y,37,gold,k);g.fillStyle=pearl;g.globalAlpha=k;g.fillRect(x-1,y-8,2,16);g.fillRect(x-6,y-1,12,2)
   }
   g.restore()
 }
 const guide=G(38.27,41,55.67,58.17)+G(76.03,78.16,85.9,88.72)+G(117.14,119.04,135,137.64)+G(144.61,145.87,153.73,156.92)+G(163,165.43,169.1,171.7)
 if(guide){
  const healing=G(117,118.6,121,124)
  const at=(s:number,i:number)=>{
   const a=s*(.92+.3*duet)+i*Math.PI
   return [200+(146-129*healing)*cos(a),385+(129-84*healing)*sin(1.54*a)+36*cos(2*a)]
  }
  for(let i=0;i<2;i++){
    const w=guide*(i?duet:1)
    if(!w)continue
    const [x,y]=at(t,i)
    g.save();g.globalCompositeOperation='lighter'
    for(const [u,v,k] of field.slice(0,173)){
     const [X,Y]=at(t-u*1.68,i)
     g.globalAlpha=w*(1-u)*.83;g.fillStyle=i?pink:blue;g.fillRect(X+16*u*(v-.5),Y+16*u*(k-.5),1+k,1+k)
    }
    if(i)g.filter='hue-rotate(103deg)'
    butterfly(g,x,y,37+21*sin(1.39*t+i),2.48*t+i,.47*cos(1.8*t+i),w)
    g.restore()
  }
 }
 if(t>169&&t<185)glow(200,367,235,'#ffc297',.13*G(169,174,182,185))
 g.restore()
}
