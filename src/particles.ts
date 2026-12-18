import { isCloud, cloud } from './clouds'
import * as T from 'three'
import ShapeWorker from './worker?worker&inline'
import { makeShape, type Shape, type Scene, smooth, cos, sin } from './shapes'

export type View = { w: number; h: number; x: number; y: number; s: number; dpr: number }
export type FrameData = {
  prev: Scene
  scene: Scene
  mix: number
  time: number
  clock: number
  motion: number
  bass: number
  mid: number
  high: number
  beat: number
  pointer: number[]
  reveal: number
}
const vertex = `
attribute vec3 closed,previous;
attribute vec4 pigment,last;
uniform vec4 viewport, sound, dynamics;
uniform vec3 cameraMove, touch;
uniform vec2 center;
uniform float age, motion, song;
uniform float t,alpha,openPetals,previousStyle,style,flow,reveal,scale,density;
varying vec4 ink;
varying float letter;

float hash(float x){return fract(sin(x*91.857)*43758.54);}
// Local hinges for the little butterflies sampled with the flowers and shoulder.
vec3 wings(vec3 v, vec2 hinge, vec2 span){
  vec2 offset=v.xy-hinge;
  float influence=1.-smoothstep(.64,1.,length(offset/span));
  float angle=motion*influence*(.63+.56*sin(6.4*t));
  v.x=hinge.x+offset.x*cos(angle);
  v.z+=abs(offset.x)*sin(angle);
  v.y+=.023*influence*sin(3.*t);
  return v;
}
vec3 pose(vec3 v,float kind,float h){
  if(kind==5.)v=wings(v,vec2(.23,1.265),vec2(.22,.18));
  if(kind==11.)v=wings(v,vec2(.72,.82),vec2(.29,.28));
  if(kind==10.)v=wings(v,vec2(.73,.12),vec2(.215,.184));
  if(kind==7.)v=wings(v,vec2(.48,-.14),vec2(.15,.16));
  if(kind==1.){
    float a=v.x*2.7+t*.88+v.z;
    v.y+=.17*sin(a)+.069*sin(a*1.88+t*.48)+.045*sound.y*cos(a*3.);
    v.z+=.2*cos(a*.64);
  }
  if(kind==2.){
    float a=.46+.44*sin(t*4.8)+.13*sound.x;
    v.z+=abs(v.x)*sin(a); v.x*=cos(a);
    v.y+=.055*sin(t*2.);
  }
  if(kind==3.){
    float a=t*.095;
    v.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*v.xy;
  }
  if(kind==4.) v.y+=.036*sin(v.x*3.+t);
  if(kind==5. || kind==11.){
    float radial=length(v.xy);
    v.z+=.08*sin(3.*radial+t)*sin(v.y*7.);
    v.x+=.023*sin(t*1.07+v.y*2.);
    v.xy*=1.+.015*sin(t*1.45);
  }
  if(kind==6.){
    float strand=1.-smoothstep(.03,1.,v.x)*smoothstep(.25,.93,v.y);
    v.z+=.22*strand*cos(t+v.x*3.+v.y);
    v.y+=strand*(.077+sound.y*.08)*sin(t*1.48+v.x*2.5+v.z*4.);
    v.x+=strand*.047*sin(v.y*3.+t);
  }
  if(kind==7.){
    float close=motion*(1.-smoothstep(.0,.235,abs(age-1.28)));
    float lid=.3*sin(v.x*1.8)-.18;
    v.y=mix(v.y,lid,close*.96);
    v.z+=.04*cos(t*.7+v.x);
  }
  if(kind==8.){
    float distanceToArch=length(v.xy+vec2(0.,.7));
    v.z+=.17*sin(distanceToArch*4.-t*1.7);
    v.x+=.024*sin(t*1.8+v.y*13.)*smoothstep(1.45,2.,-v.y);
  }
  if(kind==9.){
    v.x+=.035*sin(t*1.6+v.y*2.+v.x*3.);
    v.z+=.11*cos(v.x*5.+t);
  }
  if(kind==10.){
    v.x+=.04*sin(t+v.y*3.)*smoothstep(.49,1.05,abs(v.x));
    v.z+=.024*sin(1.75*t-v.y);
  }
  if(kind==12.){
    float split=smoothstep(.0,.47,age-2.05)*(1.-smoothstep(.1,1.55,age-2.29));
    v.x+=sign(v.x-.088*sin(v.y*11.)-.035*sin(v.y*23.))*.12*split;
    v*=1.+.055*sound.w;
    v.z+=.072*sin(5.*v.y+t*2.);
  }
  if(kind==13.){
    v.z+=.12*sin(v.y*3.-t*1.6);
    v.x*=.23+.77*(1.-smoothstep(1.89,4.52,age)*motion);
  }
  if(kind==0.) v.x+=sin(v.y*1.4+t*.87)*.019;
  return v;
}
void main(){
  float id=float(gl_VertexID);
  float h=hash(id+.1), f=hash(id+3.7), k=hash(id+8.55);
  float m=smoothstep(.19*h,.82+.18*h,alpha);
  float bloom=smoothstep(0.,1.,openPetals*1.24-.24*k);
  vec3 p=mix(pose(previous,previousStyle,h),pose(mix(closed,position,bloom),style,h),m);
  float wave=sin(m*3.14159);
  float assemble=smoothstep(.4*k,.64+.36*k,reveal);
  float a=h*6.283+2.*m;
  p+=vec3(cos(a),sin(a)*(.38+.62*flow),k-.5)*(.65*wave*f+1.85*(1.-assemble)*f);
  float relief=mix(step(4.5,previousStyle)*step(previousStyle,11.5),step(4.5,style)*step(style,11.5),m);
  if(style==10. && motion>0.){
    float arrive=smoothstep(0.,1.,(age-.55-h*.84-.74*abs(p.y-.83))*.66);
    p.xy+=vec2(sin(a+t),cos(a+t))*(1.-arrive)*f*1.8;
  }
  float r=cameraMove.x, b=cameraMove.y;
  p.xz=mat2(cos(r),sin(r),-sin(r),cos(r))*p.xz;
  p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;
  float depth=1./(1.-p.z*mix(.128,.036,relief));
  vec2 v=p.xy*depth*cameraMove.z*(1.+.019*sound.x+.008*sound.w);
  vec2 diff=v-touch.xy;
  v+=normalize(diff+vec2(.00001))*touch.z*.16*exp(-14.*dot(diff,diff))*(.45+h);
  vec2 xy=center+v*scale;
  gl_Position=vec4(2.*xy/viewport.xy-1.,0.,1.);
  vec4 color=mix(last,pigment,m);
  float shine=sin(t*1.9+h*500.);
  letter=h>.75?floor(f*8.):8.;
  float px=letter>7.5?(1.3+2.45*f*f):(4.2+3.65*k);
  if(h>.921){letter=9.;px=5.+8.*k;}
  gl_PointSize=clamp(px*viewport.z*viewport.w*depth,1.,40.);
  float twinkle=.9+.19*shine+sound.z*.23+sound.w*.08;
  if(style==10. && h<.96){
     letter=8.;
     gl_PointSize=3.16*viewport.z*viewport.w*depth;
     twinkle*=.86;
  }
  if(style==7.)twinkle*=1.26;
  if(style==8.)twinkle+=.58*pow(max(0.,cos(length(p.xy+vec2(0.,.7))*6.-t*3.)),8.);
  if(style==7. && motion>0.)twinkle+=.66*exp(-24.*pow(abs(p.x-1.1+(age-2.75)*1.5),2.));
  if(style==12. && song>118.5 && song<121.25){
    float golden=smoothstep(.0,1.5,song-118.5)*exp(-4.*abs(p.x));
    color.rgb=mix(color.rgb,vec3(1.,.82,.46),golden);
  }
  ink=vec4(color.rgb,color.a*density*twinkle*mix(.18,1.,assemble)*(1.-.59*wave)*smoothstep(0.,.37,reveal));
}
`
const fragment = `
uniform sampler2D atlas;
varying vec4 ink;
varying float letter;
void main(){
  vec2 q=gl_PointCoord;
  float d=length(q-.5)*2.;
  float mask;
  if(letter<7.5) mask=texture2D(atlas,vec2((q.x+letter)*.125,1.-q.y)).a;
  else if(letter<8.5) mask=exp(-d*d*3.7)*1.18;
  else mask=exp(-d*d*5.)*.18+exp(-d*d*42.)*1.6;
  gl_FragColor=vec4(ink.rgb,ink.a*mask);
}
`

function atlas() {
  const c = document.createElement('canvas')
  c.width = 320
  c.height = 40
  const g = c.getContext('2d')!
  g.font = 'bold 34px monospace'
  g.textAlign = 'center'
  g.fillStyle = 'white'
  Array.from('+*·:x~o/').forEach((c, i) => g.fillText(c, 20 + i * 40, 30))
  return new T.CanvasTexture(c)
}
function kind(s: Scene) {
  return (
    (
      {
        silk: 1,
        butterfly: 2,
        galaxy: 3,
        name: 4,
        stargazer: 5,
        tresses: 6,
        iris: 7,
        arches: 8,
        meadow: 9,
        likeness: 10,
        posy: 11,
        heart: 12,
        roads: 13,
      } as Record<string, number>
    )[s.effect] || 0
  )
}
const count = 78000
export class Particles {
  renderer?: T.WebGLRenderer
  fallback?: CanvasRenderingContext2D
  geometry = new T.BufferGeometry()
  world = new T.Scene()
  camera = new T.Camera()
  material?: T.ShaderMaterial
  texture = atlas()
  cache = new Map<string, Shape>()
  key = ''
  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    })
    if (!gl) {
      this.fallback = canvas.getContext('2d')!
      return
    }
    const renderer = (this.renderer = new T.WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: false,
    }))
    renderer.setClearColor(0, 0)
    const uniforms: Record<string, T.IUniform> = {}
    for (const k of 'age motion song viewport sound dynamics cameraMove touch center t alpha openPetals previousStyle style flow reveal scale density'.split(
      ' ',
    ))
      uniforms[k] = { value: 0 }
    uniforms.atlas = { value: this.texture }
    this.material = new T.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T.AdditiveBlending,
    })
    const dots = new T.Points(this.geometry, this.material)
    dots.frustumCulled = false
    this.world.add(dots)
  }
  private pending = ''
  private worker?: Worker
  prepare(s: Scene) {
    const key = s.effect + '-' + s.palette
    if (this.pending || this.cache.has(key)) return
    if (isCloud(s.effect) || s.effect === 'name' || !window.Worker) {
      this.get(s)
      return
    }
    if (!this.worker) {
      try {
        this.worker = new ShapeWorker()
        this.worker.onmessage = ({ data }) => {
          if (!this.cache.has(this.pending)) {
            if (this.cache.size >= 3) this.cache.delete(this.cache.keys().next().value!)
            this.cache.set(this.pending, data)
          }
          this.pending = ''
        }
        this.worker.onerror = () => {
          this.worker?.terminate()
          this.worker = undefined
        }
      } catch {
        return
      }
    }
    this.pending = key
    this.worker.postMessage({ s, count })
  }
  get(s: Scene) {
    const key = s.effect + '-' + s.palette
    if (!this.cache.has(key)) {
      if (this.cache.size >= 3) this.cache.delete(this.cache.keys().next().value!)
      this.cache.set(key, isCloud(s.effect) ? cloud(s.effect, count) : makeShape(s, count))
    }
    const shape = this.cache.get(key)!
    this.cache.delete(key)
    this.cache.set(key, shape)
    return shape
  }
  resize({ w, h, dpr }: View) {
    if (this.renderer) this.renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false)
    else {
      this.canvas.width = w * dpr
      this.canvas.height = h * dpr
    }
  }
  render(v: View, d: FrameData, quality: number) {
    const { scene, prev, clock: t, motion, mix, time } = d
    const s = this.get(scene),
      old = mix < 1 ? this.get(prev) : s
    const age = time - scene.start
    const bloom =
      scene.effect === 'meadow' && motion
        ? smooth((age - 1.38) / 2.45)
        : d.motion && scene.events.includes('bloom')
          ? smooth((age + 0.2) / 2.65)
          : 1
    const detailed = isCloud(scene.effect)
    const yaw =
      (detailed ? 0.053 : scene.camera === 'orbit' ? 0.36 : 0.135) * sin(t * 0.48) * motion +
      d.pointer[0] * d.pointer[2] * 0.08
    const tilt =
      (detailed ? 0.009 : scene.camera === 'glide' ? 0.13 : 0.044) * sin(t * 0.63) * motion
    const zoom =
      1 +
      (detailed
        ? 0.018 * sin(t * 0.79)
        : scene.camera === 'approach'
          ? 0.12 * smooth(age / 6)
          : 0.022 * sin(t * 1.25)) *
        motion
    const { w, h, x, y, s: scale, dpr } = v
    if (this.fallback) {
      const g = this.fallback
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, w, h)
      g.globalCompositeOperation = 'lighter'
      for (let j = 0; j < count; j += 4) {
        const a = j * 3,
          c = j * 4
        const px = old.pos[a] * (1 - mix) + mix * (s.pos[a] * bloom + s.bud[a] * (1 - bloom))
        let py =
          old.pos[a + 1] * (1 - mix) + mix * (s.pos[a + 1] * bloom + s.bud[a + 1] * (1 - bloom))
        if (kind(scene) === 1) py += 0.15 * sin(t + px * 3)
        const z = s.pos[a + 2],
          r = (scale * zoom) / (1 - 0.12 * z)
        g.fillStyle =
          'rgba(' +
          Math.floor(255 * s.tint[c]) +
          ',' +
          Math.floor(255 * s.tint[c + 1]) +
          ',' +
          Math.floor(255 * s.tint[c + 2]) +
          ',' +
          s.tint[c + 3] * d.reveal * 0.8 +
          ')'
        g.fillRect(x + r * (px * cos(yaw) - z * sin(yaw)), y - py * r, 1.85, 1.85)
      }
      return
    }
    const key = scene.id + (mix < 1 ? prev.id : '')
    if (key !== this.key) {
      this.key = key
      // Reuse VBOs when a scene changes.
      for (const [name, arr] of Object.entries({
        position: s.pos,
        closed: s.bud,
        pigment: s.tint,
        previous: old.pos,
        last: old.tint,
      })) {
        const attr = this.geometry.getAttribute(name)
        if (attr) {
          attr.array.set(arr)
          attr.needsUpdate = true
        } else
          this.geometry.setAttribute(name, new T.BufferAttribute(arr.slice(), arr.length / count))
      }
    }
    const limit = Math.floor(
      Math.min(count, scene.particles * mix + prev.particles * (1 - mix)) * quality,
    )
    this.geometry.setDrawRange(0, limit)
    const size = Math.max(0.48, Math.min(2, scale / (detailed ? 154 : 190)))
    const values: Record<string, unknown> = {
      age,
      motion,
      song: time,
      viewport: [w, h, dpr, size],
      sound: [d.bass, d.mid, d.high, d.beat],
      cameraMove: [yaw, tilt, zoom],
      touch: d.pointer,
      center: [x, h - y],
      t,
      alpha: mix,
      openPetals: bloom,
      previousStyle: kind(prev),
      style: kind(scene),
      flow: scene.transition === 'flow' ? 0 : 1,
      reveal: d.reveal,
      scale,
      density: detailed
        ? 78000 / limit
        : Math.min(2.2, Math.pow(60000 / limit, 0.75)) * (scene.effect === 'name' ? 0.42 : 1.04),
    }
    for (const [k, value] of Object.entries(values)) this.material!.uniforms[k].value = value
    this.renderer!.render(this.world, this.camera)
  }
  dispose() {
    this.worker?.terminate()
    this.cache.clear()
    this.geometry.dispose()
    this.material?.dispose()
    this.texture.dispose()
    this.renderer?.dispose()
  }
}
