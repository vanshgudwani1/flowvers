import {journey,extraWorlds,travel,sea} from './journey'
import * as T from 'three'
import {cloud, loadClouds} from '../src/clouds'
import {makeShape,random,smooth,sin,cos,tau, type Shape} from '../src/shapes'
export const ease=(a:number,b:number,t:number)=>smooth((t-a)/(b-a))
export const gate=(a:number,b:number,c:number,d:number,t:number)=>ease(a,b,t)*(1-ease(c,d,t))
const vert=`
attribute vec4 ink;
attribute vec3 bud;
uniform float t,kind,weight,turn,size,ratio,progress,roll;
uniform vec2 origin;
varying vec4 light;
varying float halo;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float id=float(gl_VertexID);
 float seed=fract(id*.618034),k=fract(id*.38191);
 vec3 p=position;
 float power=1., defocus=0.;
 if(kind==0.){
    float u=smoothstep(0.,1.,progress*1.2-.2*seed);
    p=mix(bud,p,u);
    p.z+=.045*sin(5.*p.x+t*1.7)*p.y;
    p.x+=.033*cos(t+2.*p.y);
    p.yz=rot(.23*sin(t*.9))*p.yz;
 }
 if(kind==1.){
    float flow=1.-smoothstep(-.3,.35,p.x)*smoothstep(1.,1.7,p.y);
    p.y+=flow*(.17*sin(p.x*3.+t*1.6+p.z)+.066*sin(4.*t+6.*p.x));
    p.z+=flow*.44*sin(p.x*2.+t+p.y);
    p.x+=flow*.1*cos(t+p.y);
    power*=1.+.6*flow;
 }
 if(kind==2.){
    float blink=1.-smoothstep(0.,.19,abs(t-(t>100.?103.16:15.49)));
    float arc=.35*sin(p.x*1.6)-.27;
    p.y=mix(p.y,arc+.035*k,.95*blink);
    float sweep=smoothstep(16.98,18.12,t);
    power+=2.3*exp(-abs(p.x-1.1+sweep*2.35)*8.)*smoothstep(16.8,17.1,t);
    if(length(p.xy-vec2(.48,-.14))<.14)p.x=.48+(p.x-.48)*(.7+.29*cos(12.*t));
 }
 if(kind==3.){
    // Diverging silk filaments run from the far end of a helix past the lens.
    float distance=mod(p.z-progress,11.)+.02;
    float a=p.x+.55*distance+t*.34+.33*sin(p.x*4.+distance+t);
    float r=.86+p.y*.55+.16*sin(distance*1.7+p.x*4.-t);
    p=vec3(r*cos(a)+.43*sin(distance*.8+t),r*sin(a)+.31*cos(distance*.55+t*.93),3.-distance);
    power*=smoothstep(.15,1.3,distance)*(1.-smoothstep(5.,11.,distance));
    defocus=1.-smoothstep(.0,1.65,distance);
 }
 if(kind==4.){
    float d=mod(p.z-progress,15.)+.03;
    p.z=3.-d;
    power*=smoothstep(.05,1.4,d)*(1.-smoothstep(8.,15.,d));
    defocus=1.-smoothstep(0.,1.9,d);
 }
 if(kind==5.){
    float wave=t<100.?smoothstep(32.4,33.9,t):progress*.41;
    float fault=sign(p.x-.09*sin(11.*p.y)-.035*sin(23.*p.y));
    p.x+=fault*wave*(.31+.42*seed);
    p.z+=wave*(t<100.?2.:.49)*k;
    p.y+=wave*(t<100.?.83:.14)*sin(id);
    p.yz=rot(.19*sin(t*2.))*p.yz;
 }
 if(kind==6.){
    // A distant figure on the shore, with a tiered flowing skirt.
    float hem=smoothstep(.2,1.,-p.y);
    p.x+=hem*(.043*sin(t*2.+p.y*5.)+.08*sin(t*1.9+p.z*9.));
    p.z+=.031*cos(12.*p.x+t);
    if(ink.b<.46)p.x-=.12*smoothstep(-1.,.52,-p.y)*(.7+.3*sin(6.*p.y+t*2.8));
 }
 ${travel}
 p.xz=rot(turn)*p.xz;
 float z=3.-p.z;
 float depth=3./max(.06,z);
 vec2 screen=origin+rot(roll)*vec2(p.x,-p.y)*depth*size;
 gl_Position=vec4(screen.x/200.-1.,1.-screen.y/435.,0.,1.);
 if(z<.05)gl_Position.x=5.;
 float diameter=(1.08+1.76*seed*seed)*pow(depth,.62);
 if(kind==4.)diameter*=1.55;
 if(kind==3.)diameter*=.72;
 if(kind==6.)diameter*=.67; if(kind==14.)diameter=2.61;
 halo=step(.966,k);
 gl_PointSize=clamp(ratio*(diameter*(1.+halo*3.4)+defocus*14.),1.,52.);
 float flicker=.88+.26*sin(seed*51.+t*2.1);
 vec3 hue=ink.rgb;
 if(kind==5.&&t>115.)hue=mix(hue,vec3(1.,.8,.28),(1.-progress)*exp(-abs(p.x)*4.));
 if(kind==14.){halo=0.;gl_PointSize=diameter*ratio;flicker=.84+.074*sin(t*1.3+k*43.);}
 light=vec4(hue,ink.a*power*weight*flicker/(1.+defocus*4.));
}`
const frag=`
varying vec4 light;
varying float halo;
void main(){
 vec2 d=gl_PointCoord*2.-1.;
 float r=dot(d,d);
 float l=mix(exp(-3.35*r),.16*exp(-4.*r)+1.8*exp(-48.*r),halo);
 gl_FragColor=vec4(light.rgb,l*light.a);
}`
const atmosphere=`
uniform float t,water,cloudiness;
varying vec2 uv0;
float hash(vec2 p){
 vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
 float f=0.,a=.53;
 for(int j=0;j<5;j++){f+=a*noise(p);p=mat2(1.65,1.21,-1.21,1.65)*p+7.;a*=.5;}
 return f;
}
void main(){
 vec2 p=(uv0-.5)*vec2(1.,2.175);
 float pass=smoothstep(22.7,26.95,t);
 float h=.02+pass*.58;
 float y=p.y-h;
 float ripple=0.;
 float x=p.x;
 if(y<0.){
    float n=noise(vec2(p.x*29.,y*460.+t*2.4));
    float w=sin(length(vec2(p.x+.08,(y+.31)*2.2))*110.-t*8.);
    ripple=(n-.5)*.12+w*.016;
    x+=ripple;
    y=-y+ripple*.4;
 }
 vec3 col=vec3(.003,.004,.013);
 if(water>.0){
   float mx=-.21+.146*sin(.53*t);
   vec2 r=vec2(x-mx,y-.31);
   float d=length(r);
   vec3 horizon=mix(vec3(.92,.42,.39),vec3(.23,.31,.66),smoothstep(.0,.33,y));
   vec3 sky=horizon*exp(-y*3.7)+vec3(.045,.075,.18);
   sky+=vec3(.27,.36,.56)*exp(-d*6.);
   sky+=vec3(.91,.79,.58)*(1.-smoothstep(.107,.109,d))*(.86+.17*noise(r*39.));
   float veil=fbm(vec2(x*3.+t*.134,y*5.5));
   sky+=vec3(.63,.46,.6)*smoothstep(.53,.79,veil)*.64;
   for(int j=0;j<3;j++){
      float z=float(j);
      float peak=fbm(vec2(x*3.+z*6.+t*(.072+.094*z),z+10.));
      float ridge=(.39-z*.094)*peak-.035;
      sky=mix(sky,vec3(.11,.13,.28)*(.94-.34*z)+vec3(.05,.024,.03)*peak,1.-smoothstep(ridge,ridge+.004,y));
   }
   if(p.y<h)sky=sky*vec3(.58,.69,.86)+vec3(.27,.46,.65)*max(0.,ripple*10.)+.34*exp(-abs(x-mx)*15.)*vec3(1.,.64,.36)*max(0.,ripple*22.);
   sky*=1.-.51*pass*exp(-9.*abs(p.y+.024));col=mix(col,sky,water);
 }
 if(cloudiness>.0){
    vec2 q=p*vec2(1.6,1.25)/(1.+.1*cos(t))+vec2(.26*t,.45*t);
    float m=fbm(q*2.4+fbm(q*3.));
    vec3 light=mix(vec3(.16,.21,.52),vec3(1.,.63,.76),smoothstep(.48,.78,m));
    col+=cloudiness*light*smoothstep(.28,.69,m);
 }
 ${sea}
 gl_FragColor=vec4(col*(1.-.47*length(p)),1.);
}`
function extra(index:number,n:number):Shape{
 const rand=random(788),pos=new Float32Array(n*3), tint=new Float32Array(n*4)
 for(let i=0;i<n;i++){
  let a=rand()*tau,k=rand(),b=rand()
  if(index===3){
    a=Math.floor(a*46)/46
    pos.set([a,.5+.44*sin(7*a)+.02*k,b*11],i*3)
    tint.set([.48+.48*cos(7*a),.38+.35*sin(a),1,1.12+.76*k],i*4)
  }else if(index===4){
    pos.set([11*(rand()-.5),18*(rand()-.5),15*b],i*3)
    tint.set([1,.76+.22*k,.65+.35*k,.35+.65*k],i*4)
  }else{
    const y=2*k-1
    let width=.115+.06*k
    if(y<.17)width=.15+.23*(.17-y)
    if(y>.52)width=.21*Math.sqrt(Math.max(0,1-((y-.76)/.24)**2))
    width+=.028*sin(23*a)*Math.max(.1,-y)
    const hair=y>.52||y>-.32&&Math.abs(a-1.57)<1.03
    pos.set([width*cos(a),y,width*sin(a)+(hair?.13:0)],3*i)
    const glow=.065+.21*b**5+.13*(.5+.5*cos(a*21))+.45*(Math.abs(cos(a))**18)
    tint.set(hair?[.18,.22,.43,.044+.38*Math.abs(cos(a))**22]:[.46,.79,1,glow],4*i)
  }
 }
 return {pos,tint,bud:pos}
}
export async function space(canvas:HTMLCanvasElement){
 await loadClouds()
 const r=new T.WebGLRenderer({canvas,preserveDrawingBuffer:true,alpha:false})
 const camera=new T.Camera(),world=new T.Scene()
 const back=new T.ShaderMaterial({uniforms:{t:{value:0},water:{value:0},cloudiness:{value:0}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 uv0;void main(){uv0=uv; gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:atmosphere})
 world.add(new T.Mesh(new T.PlaneGeometry(2,2),back))
 const sets=[makeShape({effect:'lily',palette:'blush'} as any,78000),cloud('tresses',78000),cloud('iris',78000),extra(3,69000),extra(4,6200),makeShape({effect:'heart',palette:'blush'} as any,78000),extra(6,17500),...extraWorlds()]
 const layers=sets.map(({pos,tint,bud},kind)=>{
  const geometry=new T.BufferGeometry()
  for(const [key,data,size] of [['position',pos,3],['ink',tint,4],['bud',bud,3]] as const)geometry.setAttribute(key,new T.BufferAttribute(data,size))
  const uniforms=Object.fromEntries(['kind','t','weight','turn','size','ratio','progress','origin','roll'].map(k=>[k,{value:0 as any}]))
  uniforms.kind.value=kind; uniforms.ratio.value=canvas.width/400
  const mat=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false})
  const pts=new T.Points(geometry,mat);pts.frustumCulled=false;world.add(pts)
  return pts
 })
 return (t:number)=>{
  const E=(a:number,b:number)=>ease(a,b,t),G=(a:number,b:number,c:number,d:number)=>gate(a,b,c,d,t)
  const lake=G(18.39,19.64,27.43,28.89)+.55*G(66,69,75,78)
  back.uniforms.t.value=t; back.uniforms.water.value=lake
  back.uniforms.cloudiness.value=.47*G(5.2,6.6,8,9.88)+.89*G(12.72,13.87,14.22,15.17)+.53*G(18.05,18.94,19.45,20.5)+.15*G(38,41,53,58)+.34*G(142,145,148,151)+.18*G(164,166,169,173)
  function draw(i:number,weight:number,x:number,y:number,size:number,turn=0,roll=0,progress=0){
   const layer=layers[i];layer.visible=weight>.001
   const u=layer.material.uniforms
   for(const [k,v] of Object.entries({t,weight,origin:[x,y],size,turn,roll,progress}))u[k].value=v
  }
  for(const layer of layers)layer.visible=false
  const plunge=E(3.15,6.4)
  draw(0,G(-.38,1,5.08,6.02)*(1+plunge*3),200-110*plunge,379+101*plunge,127+46*E(0,3)+470*plunge,-.53+.2*t,.04*t,E(-.4,2.86))
  const zoom=E(11.7,14.4)
  draw(1,1.54*G(8.21,9.78,13.11,14.18),175-115*(1-E(8.4,10.34))+45*zoom,443+164*(1-E(8.4,10.36))-273*zoom,151+95*(1-E(8,10.38))+83*zoom,.12*sin(t),.095*cos(t))
  const push=E(17.38,19.36)**2
  draw(2,(1.94+6*push)*G(13.75,14.91,18.34,19.13),195-384*push,341+167*push,133+32*E(14,17)+710*push,.11*sin(t),.1*cos(.76*t))
  draw(3,G(4.59,6.45,8.6,10.2)+.52*G(27.34,28.4,28.6,29.66),200+45*sin(t),431+105*cos(1.67*t),209,0,.38*t,1.72*t+plunge*2)
  draw(4,(.82+.48*plunge-.8*lake)*(1-.72*E(36,41))*(1-.87*E(171,175)),200,435,142,0,.08*sin(t),.32*t+plunge*3+zoom*2.7+push*6+E(26,30)*8+E(36,57)*20+E(77,82)*7+E(133,139)*14+E(162,169)*25)
  const beat=Math.exp(-6*((t-.116+60/99)%(60/99)))
  draw(5,1.24*G(28.37,29.76,33.14,33.5),200,412,136+24*beat+18*sin(t*3),1.02*sin(2*t),-.15*cos(t*2))
  draw(6,0*G(18.96,20.52,23.18,25.36),266+81*cos(t*.88),415-259*E(22.7,25.4),73+97*E(19.15,24.27),.6*sin(t*.88))
  if(t>=33.45)journey(t,draw,beat)
  r.render(world,camera)
 }
}
