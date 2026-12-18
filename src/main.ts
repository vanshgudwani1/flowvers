import './style.css'
import { typeface } from '../film/titles'
import { loadClouds } from './clouds'
import { type Scene, type Timeline, smooth } from './shapes'
import { Particles, type View } from './particles'
import { Sky } from './sky'
import { Lyrics } from './lyrics'
import { Sound } from './sound'

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const titles = byId<HTMLCanvasElement>('kinetic').getContext('2d')!

const original = new URLSearchParams(location.search).get('script') === 'original'
const audio = byId<HTMLVideoElement>('music'),
  sound = new Sound(audio)
const begin = byId<HTMLButtonElement>('begin'),
  welcome = byId('welcome'),
  letter = byId('letter')
const controls = byId('controls'),
  seek = byId<HTMLInputElement>('seek'),
  motion = byId('motion')
const body = document.body,
  root = document.documentElement,
  error = byId('warning')
const query = matchMedia('(prefers-reduced-motion: reduce)')
let reduced = query.matches
const setMotion = (value: boolean) => {
  reduced = value
  body.classList.toggle('reduced', value)
  motion.setAttribute('aria-pressed', String(value))
  motion.title = value ? 'Enable motion' : 'Reduce motion'
}
setMotion(reduced)
query.addEventListener('change', (e) => setMotion(e.matches))
motion.onclick = () => setMotion(!reduced)
const stamp = (t: number) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
function warning(message: string) {
  error.textContent = message
  error.hidden = false
}
const missing = () => {
  if (mode === 'song') {
    mode = 'intro'
    controls.hidden = true
    welcome.hidden = false
    welcome.inert = false
    body.classList.add('ready')
    showUI()
  }
  warning('The music could not load. Check the connection and tap Experience it to retry.')
}
const art = new Particles(byId('art')),
  sky = new Sky(byId('sky'))
let data: Timeline, lyrics: Lyrics
const intro: Scene = {
  id: 'intro',
  start: 0,
  end: 0,
  effect: 'stargazer',
  palette: 'blush',
  placement: 'center',
  particles: 76000,
  intensity: 0.32,
  camera: 'drift',
  transition: 'gather',
  events: [],
}
let mode: 'intro' | 'song' | 'end' = 'intro'
let origin = performance.now() / 1000,
  lastAction = 0,
  lastDraw = 0,
  quality = 1,
  frame = 0
const fallback = '/cinema.mp4'
function recoverVideo() {
  if (audio.getAttribute('src') !== '/cinema-4k.mp4') return missing()
  const resume = mode === 'song' && !audio.paused
  const position = audio.currentTime
  audio.src = fallback
  if (position) audio.currentTime = position
  if (resume) sound.activate().catch(missing)
}
audio.onerror = recoverVideo
if (audio.error) recoverVideo()
let view: View = { x: 0, y: 0, w: 0, h: 0, dpr: 1, s: 1 }
let pointer = [0, 0, 0],
  lastTouch = 0,
  lastFrame = 0,
  slow = 0,
  fast = 0
function resize() {
  const w = body.clientWidth,
    h = body.clientHeight,
    dpr = Math.min(devicePixelRatio, quality < 0.8 ? 1.5 : 3)
  // Match the visible film area on retina displays, including fullscreen changes.
  const pixels = Math.min(w, h * 400 / 870) * devicePixelRatio
  const scale = Math.min(4.6, Math.max(2, Math.ceil(pixels / 40) / 10))
  if (titles.canvas.width !== Math.round(400 * scale) || titles.getTransform().a === 1) {
    titles.canvas.width = Math.round(400 * scale)
    titles.canvas.height = Math.round(870 * scale)
    titles.setTransform(scale, 0, 0, scale, 0, 0)
  }
  view = { ...view, w, h, dpr }
  art.resize(view)
  sky.resize(view)
}
resize()
window.addEventListener('resize', resize)
function layout(scene: Scene) {
  const { w, h } = view,
    portrait = w / h <= 0.8,
    wide = w >= h && h <= 540
  const centered = scene.placement === 'center',
    above = scene.placement === 'above'
  const letterScene = mode === 'end' && scene !== intro
  const opening = scene === intro
  const finish = letterScene
    ? 1
    : scene.id === 'for-simar'
      ? smooth((audio.currentTime - 194.2) / 4)
      : 0
  const x = wide ? w * (opening || letterScene ? 0.213 : centered ? 0.5 : 0.24) : w * 0.5
  const special: Record<string, number[]> = {
    stargazer: [0.282, 0.379, 0.184, 0.72],
    tresses: [0.493, 0.361, 0.161, 0.488],
    iris: [0.39, 0.361, 0.227, 0.728],
    arches: [0.392, 0.383, 0.181, 0.806],
    meadow: [0.635, 0.375, 0.184, 0.178],
    likeness: [0.416, 0.356, 0.21, 0.795],
    posy: [0.354 - 0.13 * finish, 0.369, 0.231 - 0.055 * finish, 0.73],
  }
  const spec = special[scene.effect]
  if (spec) {
    const [cy, width, height, lyric] = spec
    const side = wide
    return {
      x: side ? w * 0.235 : w * 0.5,
      y: h * (side ? 0.46 : cy),
      s: Math.min(w * width, h * (side ? Math.min(0.32, height * 1.27) : height)),
      ty: h * (side ? 0.47 : lyric),
    }
  }
  const y = wide
    ? 0.46
    : opening
      ? portrait
        ? 0.307
        : 0.322
      : letterScene
        ? portrait
          ? 0.23
          : 0.242
        : centered
          ? 0.49
          : above
            ? 0.585
            : 0.365
  const size = wide
    ? 0.32
    : opening
      ? portrait
        ? 0.185
        : 0.206
      : letterScene
        ? portrait
          ? 0.16
          : 0.173
        : centered
          ? 0.32
          : 0.249
  const s = Math.min(
    w * (scene.effect === 'name' ? 0.291 : scene.effect === 'silk' ? 0.3 : 0.346),
    size * h,
  )
  const endY = wide ? 0.46 : portrait ? 0.23 : 0.242
  const endSize = Math.min(w * 0.346, h * (wide ? 0.32 : portrait ? 0.16 : 0.173))
  return {
    x: wide ? x + (0.213 * w - x) * finish : x,
    y: (y + (endY - y) * finish) * h,
    s: s + (endSize - s) * finish,
    ty: h * (wide ? 0.46 : above ? 0.203 : 0.759),
  }
}
function showUI() {
  lastAction = performance.now()
  body.classList.remove('quiet')
}
function icon(id: string, svg: string, label: string) {
  const button = byId(id)
  button.querySelector('use')!.setAttribute('href', '#' + svg)
  button.setAttribute('aria-label', label)
  button.title = label
}
function playState() {
  icon('toggle', audio.paused ? 'play' : 'pause', audio.paused ? 'Play' : 'Pause')
  showUI()
}
function screenState() {
  byId('leave').hidden = mode !== 'end' || !document.fullscreenElement
  byId('full').hidden = !document.fullscreenEnabled
  icon(
    'full',
    document.fullscreenElement ? 'shrink' : 'expand',
    document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen',
  )
}
function full() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  else if (document.fullscreenEnabled) root.requestFullscreen().catch(() => {})
}
screenState()
document.onfullscreenchange = screenState
byId('full').onclick = full
byId('leave').onclick = full
function start() {
  const first = mode === 'intro'
  if (audio.error) audio.load()
  error.hidden = true
  audio.currentTime = 0
  sound.activate().catch((e) => {
    if (e.name === 'AbortError') return
    mode = 'intro'
    welcome.hidden = false
    welcome.inert = false
    controls.hidden = true
    body.classList.add('ready')
    missing()
    showUI()
  })
  if (first && !document.fullscreenElement) full()
  mode = 'song'
  screenState()
  origin = performance.now() / 1000
  body.classList.remove('ready')
  welcome.inert = true
  letter.hidden = true
  controls.hidden = false
  showUI()
}
begin.onclick = start
document.querySelectorAll<HTMLButtonElement>('.replay').forEach((b) => (b.onclick = start))
function toggle() {
  if (audio.paused) sound.activate().catch(missing)
  else audio.pause()
}
function mute() {
  audio.muted = !audio.muted
  icon('volume', audio.muted ? 'mute' : 'sound', audio.muted ? 'Unmute' : 'Mute')
}
byId('toggle').onclick = toggle
byId('volume').onclick = mute
audio.onpause = playState
audio.onplay = playState
audio.onended = () => {
  mode = 'end'
  screenState()
  origin = performance.now() / 1000
  controls.hidden = true
  letter.hidden = false
  showUI()
}
Array.from(letter.children).forEach((p, i) =>
  (p as HTMLElement).style.setProperty('--i', String(i)),
)
audio.onloadedmetadata = () => {
  seek.max = String(audio.duration)
  byId('duration').textContent = stamp(audio.duration)
}
seek.oninput = () => {
  audio.currentTime = Number(seek.value)
  showUI()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'song') audio.pause()
  if (!document.hidden) {
    resize()
    showUI()
  }
})
document.addEventListener('keydown', (e) => {
  showUI()
  if (mode !== 'song' || e.target instanceof HTMLInputElement) return
  if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault()
    toggle()
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
    audio.currentTime = Math.max(0, audio.currentTime + (e.key === 'ArrowLeft' ? -5 : 5))
  if (e.key === 'm') mute()
})
function interact(e: PointerEvent) {
  showUI()
  if ((e.target as Element).closest('button,nav')) return
  const { x, y, s } = view
  if (!s) return
  pointer = [(e.clientX - x) / s, (y - e.clientY) / s, 1]
  lastTouch = performance.now()
  if (e.type === 'pointerdown') sky.burst(e.clientX, e.clientY, lastTouch / 1000)
}
document.addEventListener('pointerdown', interact)
document.addEventListener('pointermove', interact)
document.addEventListener('pointerup', (e) => {
  const target = e.target instanceof Element ? e.target.closest<HTMLElement>('button,input') : null
  if (target) requestAnimationFrame(() => target.blur())
})
function draw(ms: number) {
  frame = requestAnimationFrame(draw)
  if (document.hidden) return
  const gap = ms - lastFrame
  lastFrame = ms
  if (!reduced && gap > 0 && gap < 200) {
    slow = gap > 24 ? slow + 1 : Math.max(0, slow - 1)
    fast = gap < 19 ? fast + 1 : 0
    if (slow > 23 && quality > 0.55) {
      quality = Math.max(0.55, quality - 0.24)
      slow = 0
      resize()
    }
    if (fast > 240 && quality < 1) {
      quality = Math.min(1, quality + 0.1)
      fast = 0
      resize()
    }
  }
  const pause = mode === 'song' && audio.paused
  const still = (pause || (reduced && mode !== 'song')) && ms - lastTouch > 2400
  if (ms - lastDraw < (still ? 200 : pause || reduced ? 49 : quality < 0.8 ? 30 : 14)) return
  lastDraw = ms
  const now = ms / 1000,
    age = now - origin,
    playing = mode === 'song'
  const time = mode === 'intro' ? age : audio.currentTime
  const clock = reduced ? 0 : mode === 'end' ? time + age : time
  const scenes = data.scenes
  const index =
    mode === 'intro'
      ? -1
      : Math.max(
          0,
          scenes.findIndex((s) => time < s.end + 0.00001),
        )
  const scene =
    mode === 'intro'
      ? intro
      : mode === 'end' || time >= data.duration
        ? scenes[scenes.length - 1]
        : scenes[index]
  const prev = index <= 0 ? intro : scenes[index - 1]
  const mix = playing
    ? smooth(
        (time - scene.start) /
          (reduced ? 0.28 : (scene.morph ?? (scene.transition === 'flow' ? 1.65 : 1.34))),
      )
    : 1
  const a = layout(prev),
    b = layout(scene)
  for (const k of ['x', 'y', 's'] as const) view[k] = a[k] + (b[k] - a[k]) * mix
  if (playing) {
    if (!pause && ms - lastAction > 3200) body.classList.add('quiet')
    if (time > 1) welcome.hidden = true
    seek.value = String(time)
    seek.style.setProperty('--pos', (time / data.duration) * 100 + '%')
    byId('elapsed').textContent = stamp(time)
  }
  const title = byId('reveal-name')
  title.hidden = !(playing && time >= 173.2 && time < 183.6)
  title.style.opacity = String(smooth((time - 173.2) / 1.8) * smooth((183.6 - time) / 1.2))
  byId('lyrics').classList.toggle('inside', scene.effect === 'tresses')
  lyrics.draw(playing ? time : -1, b.ty, reduced)
  pointer[2] = reduced ? 0 : 1 - smooth((ms - lastTouch - 150) / 850)
  let beatTime: number | undefined
  for (const v of data.beats) {
    if (v > time) break
    beatTime = v
  }
  const beat = playing && beatTime !== undefined ? Math.exp((beatTime - time) * 6) : 0
  const [bass, mid, high] = (reduced ? [0, 0, 0] : sound.read()).map((a) => a * scene.intensity)
  const info = {
    scene,
    prev,
    mix,
    clock,
    time,
    motion: reduced ? 0 : 1,
    beat: reduced ? 0 : beat,
    bass,
    mid,
    high,
    pointer,
    reveal: mode === 'intro' && !reduced ? smooth(age / 2.25) : 1,
  }
  const cinema = playing && !reduced && !original
  body.classList.toggle('cinema', cinema)
  if (cinema) {
    titles.clearRect(0, 0, 400, 870)
    typeface(titles, time, data.lyrics)
    sky.draw(view, { ...info, reveal: 0 }, now)
    return
  }
  art.render(view, info, quality)
  if (!pause && mix === 1 && scenes[index + 1]) art.prepare(scenes[index + 1])
  sky.draw(view, info, now)
  if (playing && !reduced) lyrics.dust(sky.g, time, view.x, view.y)
}
async function boot() {
  const embedded = byId('score')
  if (embedded) data = JSON.parse(embedded.textContent!)
  else {
    const response = await fetch('/timeline.json')
    if (!response.ok) throw Error('Timeline unavailable')
    data = await response.json()

  }
  if (!data.scenes.length || !data.lyrics || !data.beats) throw Error('Invalid timeline')
  await loadClouds()
  await document.fonts.load('italic 400 40px "Cormorant Garamond"')
  await Promise.all(['italic 400 60px Cormorant','400 60px Cormorant','800 60px Manrope'].map(font => document.fonts.load(font)))
  lyrics = new Lyrics(
    byId('lyrics'),
    data.lyrics,
    new URLSearchParams(location.search).get('script') === 'original',
  )
  origin = performance.now() / 1000
  frame = requestAnimationFrame(draw)
  begin.disabled = false
  window.setTimeout(
    () => {
      if (mode === 'intro') body.classList.add('ready')
    },
    reduced ? 0 : 620,
  )
}
boot().catch((e) => {
  console.error(e)
  warning('The artwork or timeline could not load. Refresh to try again.')
})
window.addEventListener('pagehide', (e) => {
  if (e.persisted) return
  cancelAnimationFrame(frame)
  art.dispose()
  sound.ctx?.close()
})
