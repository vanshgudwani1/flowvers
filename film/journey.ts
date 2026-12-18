import {makeShape, type Shape, type Scene, random, sin,cos,tau} from '../src/shapes'
import {cloud} from '../src/clouds'
import {ease,gate} from './space'

// Each depth band has a different species, phase and skew. The path between
// the flower stems stays open as the camera travels down the centre.
function forest():Shape {
 const count=128000, pos=new Float32Array(count*3), bud=pos.slice(), tint=new Float32Array(count*4)
 const r=random(607)
 const species=['lily','rose','lily'].map((effect,i)=>makeShape({effect,palette:['blush','lilac','pearl'][i]} as Scene,8000))
 for(let i=0;i<32;i++){
  const flower=species[i%3], side=i%2?1:-1
  const dist=1.08+r()*.92, height=-1.67+3.5*r(), tilt=side*(r()*.86+.15)
  const width=.69+r()*.61
  for(let j=0;j<4000;j++){
   const k=i*4000+j
   const u=flower.pos[3*j],v=flower.pos[3*j+1]
   pos.set([side*dist+width*(u*cos(tilt)-v*sin(tilt)),height+width*(u*sin(tilt)+v*cos(tilt)),flower.pos[3*j+2]*width],3*k)
   bud.set([i*.51,side,height],3*k)
   tint.set(flower.tint.subarray(4*j,4*j+4),4*k)
  }
 }
 return {pos,bud,tint}
}
function ribbons():Shape{
 const n=63000,pos=new Float32Array(n*3),tint=new Float32Array(n*4),rand=random(41)
 for(let i=0;i<n;i++){
  const u=rand(),f=i%2?-1:1,a=rand()*tau
  pos.set([u,f,.027*sin(a)*rand()],i*3)
  tint.set(f>0?[1,.46,.72,.2+.67*rand()**4]:[.31,.68,1,.19+.61*rand()**4],i*4)
 }
 return {pos,bud:pos,tint}
}
export function extraWorlds(){
 const form=(effect:string,palette='lilac')=>makeShape({effect,palette} as Scene,78000)
 return [forest(),cloud('arches',78000),ribbons(),cloud('meadow',78000),form('rose','blush'),
 form('planet'),form('galaxy'),cloud('likeness',78000),cloud('posy',78000),form('butterfly','indigo'),form('garden','pearl'),form('name','blush')]
}
export const travel=`
 if(kind==7.){
   float d=mod(bud.x-progress+16.32,16.32)+.01;
   p.x+=.26*sin(d*.88+.75*t)+.09*sin(p.y*2.+t);
   p.y+=.23*cos(.83*d+t*.57);
   p.z=3.-d+p.z*.54;
   power*=smoothstep(.45,1.6,d)*(1.-smoothstep(5.,14.,d));
   defocus=(1.-smoothstep(.6,1.83,d))*.77;
 }
 if(kind==8.){
   float arc=length(vec2(p.x,p.y+.63));
   p.z*=.23;
   p.z+=.07*sin(4.*arc-2.7*t);
   power*=.87+.71*pow(.5+.5*cos(8.*arc-3.*t),6.);
   p.x+=.036*sin(16.*p.y+1.7*t)*smoothstep(1.45,2.,-p.y);
 }
 if(kind==9.){
   float u=p.x;
   float join=smoothstep(.37,.99,progress);
   float d=.94+5.*u;
   p=vec3(p.y*(1.13*(1.-u)*(1.-join)+.045*sin(12.*u+t))+.56*sin(5.*u+t*.65)+p.z,2.7*u-1.17+p.z,3.-d);
   power*=.41+.36*sin(t*3.-13.*u);
 }
 if(kind==10.||kind==17.){
    float delay=.27*seed+.14*(1.+sin(p.x*5.));
    float v=smoothstep(0.,.73,1.4*progress-delay);
    p=mix(bud,p,v);
    p.z*=.64;
    p.x+=.049*sin(t*1.77+p.y*1.6+p.z*4.);
    power*=.6+.4*v;
 }
 if(kind==11.){
   p=mix(bud,p,smoothstep(0.,1.,1.4*progress-.35*k));
   p.xy=rot(.13*cos(.9*t))*p.xy;
 }
 if(kind==12.){
   p.yz=rot(.22*sin(t*.73))*p.yz;
   p.xy=rot(.27*sin(t*.9))*p.xy;
 }
 if(kind==13.){
   float d=length(p);
   p.xy=rot(t*.18-.28*d)*p.xy;
   p.z+=.27*sin(3.*d+t);
 }
 if(kind==14.){
   p.z*=.15;
   if(length(p.xy-vec2(.73,.12))<.2)p.x=.73+(p.x-.73)*(.75+.25*cos(9.*t));
   float arrive=smoothstep(.0,.54,progress*1.34-.31*k-.22*abs(p.y-.78));
   float a=seed*6.283+t*(.74+k);
   p+=vec3(cos(a)*2.12,sin(a)*3.35,sin(4.*a)*1.46)*(1.-arrive);
   p.x+=.052*sin(t*.96+p.y*3.)*smoothstep(.55,1.07,abs(p.x));
   p.z+=.028*cos(p.y+t*1.7);
   power*=.37+.63*arrive;
 }
 if(kind==15.){
   p.z*=.13;
   p.x+=.021*sin(t*.94+p.y*1.47);
   p.xy+=vec2(cos(t+6.28*k),sin(t+6.28*k))*(1.-smoothstep(.0,.7,progress*1.15-.44*seed))*1.8;
 }
 if(kind==16.){
   float a=.62+.56*sin(8.*t);
   p.z+=abs(p.x)*sin(a);p.x*=cos(a);
   p.y+=.06*sin(3.*t);
 }
 if(kind==18.)p.y+=.03*cos(3.*p.x+t*1.62);
`
export const sea=`
 if(t>94.5&&t<116.8){
   float sea=smoothstep(94.5,97.,t)*(1.-smoothstep(113.5,116.8,t));
   vec2 q=p*vec2(1.,.54);
   float pool=fbm(q*vec2(6.,3.)+vec2(.5*t,.26*t));
   float rays=fbm(vec2(10.*(p.x-.28)/max(.23,1.5-p.y)+.35*t,.08*t));
   vec3 tide=mix(vec3(.008,.024,.093),vec3(.05,.48,.61),pool*pow(.5+.4*p.y,1.4)*(.5+1.2*rays));
   tide+=vec3(.18,.47,.48)*pow(rays,3.)*max(0.,.93+p.y);
   col+=sea*tide;
 }
`
type Draw=(index:number,weight:number,x:number,y:number,size:number,turn?:number,roll?:number,progress?:number)=>void
export function journey(t:number,draw:Draw,beat:number){
 const E=(a:number,b:number)=>ease(a,b,t),G=(a:number,b:number,c:number,d:number)=>gate(a,b,c,d,t)
 const pulse=.5+.5*cos(t*1.7)
 const dream=G(55.4,58.4,65.8,68.5),push=E(56,68)
 const flashback=G(149.6,151,154,155)
 const flurry=G(32.9,35.1,38.2,40.4)
 draw(3,flurry*2.4+.51*G(105,107,111,114)+G(158,160,163.2,166),200+52*sin(t*.84),402+51*cos(t*.93),184,0,t*.64,t*2.35)
 draw(7,G(37.6,41.3,54.2,57.45)*7.6,200+54*sin(.72*t),426+81*cos(t*.48),182,0,.22*sin(t*.61),1.29*(t-37))
 draw(8,(dream+flashback)*1.59,200+19*sin(t*.85),343+18*cos(t*.79),120+54*push+60*E(65,68)+flashback*(-58+64*E(150,154)),.033*sin(t),.035*sin(t))
 draw(9,1.23*G(76.1,78,81.9,83.7),200,462,145,0,.17*sin(.71*t),E(78.9,82.35))
 const bloom=G(81.65,83.48,86.87,88.91)
 draw(10,bloom*1.48,200,547,124+56*E(82,87.8),.12*cos(t),0,E(82.76,86.89))
 draw(11,1.37*G(86.85,89.92,94,97),200,490,112+42*E(88,94)+290*E(94,97)**2,.48*sin(t*.58),.13*sin(t),E(87,91))
 const ocean=G(94.86,97.43,100.72,102.55)
 draw(1,ocean*1.89,164+38*sin(t*.75),425+80*sin(.74*t),158+54*(1-E(96,99)),.15*cos(t),-.27+.26*sin(t*.92))
 const gaze=G(100.24,102.36,105.68,107.3)
 draw(2,gaze*2.25,164-80*E(104,107),345,149+161*E(104,107),-.19,.14*cos(t))
 const healing=G(114.75,116.82,124,127.4)
 draw(5,healing*1.37,200,369,144+beat*15,.27*cos(.84*t),-.15*sin(t*.49),1-E(118.69,121.32))
 const dance=G(125.24,128.63,133.8,136.94)
 draw(12,1.62*dance,200+31*sin(.73*t),383,94+67*E(125,130)+180*E(133,136),.24*sin(t*.35),-.32*sin(t*.52))
 const spiral=G(48.3,52,55.53,57.6)*.68+G(134.5,137.9,142.26,145.96)+G(163.25,165.6,169.86,173.37)
 draw(13,spiral*1.72,200,393,212+51*sin(.96*t)+163*E(142,145)*(1-E(145,147)),.27*sin(.59*t),t*.33)
 const portrait=G(168.24,171.78,182.98,186.37)
 draw(14,portrait*1.16,200,354,126+12*E(169,179)+21*E(181,186),.044*sin(.82*t),.012*sin(t),E(168.7,174.64)*(1-E(182,186.55)))
 const finish=E(193.48,198.44)
 draw(15,E(188.35,192.43)*1.53,200,330-131*finish,123+26*finish,.046*sin(.68*t),0,E(188.6,193.42))
 const wings=G(35.11,37.84,40,42.24)+G(109.75,111.76,114,116.76)+G(156.64,159.53,162.43,165.86)
 draw(16,wings*1.36,205+42*sin(t*1.34),371+36*sin(t*1.71),135+41*sin(t*.83)+156*E(39,42)*(1-E(42,43)),.19*sin(t),.35*sin(t*1.33))
 draw(17,1.78*G(143.87,146.58,149.86,151.03),191,549,146+55*E(145,149),.51*cos(t),.02,E(144.4,147.66))
 draw(0,1.27*G(153.64,155.14,158.4,160.12),205,338,123+74*E(155,159),.69*sin(t),-.21,E(153.89,156.16))
 draw(18,.59*G(183.42,185.5,187.96,190.81),200,337,107,.18*sin(t*.59))
}
