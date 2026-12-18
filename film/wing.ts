import { sin, cos, tau, random, smooth, clamp } from '../src/shapes'
import type { View, FrameData } from '../src/particles'
type Brush = CanvasRenderingContext2D
const rand = random(152)
const stars = Array.from({ length: 850 }, () => [rand(), rand(), rand() ** 3, rand() * tau])
function canvas(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return c.getContext('2d')!
}
function glow(color: string) {
  const g = canvas(128),
    grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, color)
  grad.addColorStop(0.15, color + '8a')
  grad.addColorStop(0.5, color + '23')
  grad.addColorStop(1, color + '00')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  return g.canvas
}
const pink = glow('#ff629f'),
  blue = glow('#368cff'),
  violet = glow('#b581fe'),
  pearl = glow('#ffdfdd')
function light(g: Brush, s: HTMLCanvasElement, x: number, y: number, r: number, a: number) {
  g.globalAlpha = clamp(a)
  g.drawImage(s, x - r, y - r, r * 2, r * 2)
}
function star(g: Brush, x: number, y: number, r: number, a: number, c: string) {
  light(g, c === '#8ddaff' ? blue : pearl, x, y, r * 2, 0.56 * a)
  g.fillStyle = c
  g.globalAlpha = clamp(a)
  g.beginPath()
  g.moveTo(x, y - r)
  g.quadraticCurveTo(x + 0.08 * r, y - 0.07 * r, x + 0.78 * r, y)
  g.quadraticCurveTo(x + 0.08 * r, y + 0.07 * r, x, y + r)
  g.quadraticCurveTo(x - 0.08 * r, y + 0.07 * r, x - 0.78 * r, y)
  g.quadraticCurveTo(x - 0.08 * r, y - 0.07 * r, x, y - r)
  g.fill()
}
// Draw luminous scale cells and dark veins once. Each wing is projected separately.
function makeWing() {
  const g = canvas(256)
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 29000; i++) {
    const top = i % 3 !== 0,
      u = rand(),
      v = rand(),
      a = top ? u * 1.21 - 0.06 : -u * 1.45 - 0.08
    const r = (top ? 220 : 157) * (0.54 + 0.41 * sin(u * 3.14) ** 0.65) * (1 + 0.03 * sin(32 * u))
    const x = 12 + r * v * cos(a),
      y = 133 - r * v * sin(a) * 0.7
    if (y < 1 || y > 255) continue
    const vein = Math.abs(sin(u * 21 + v * 0.8)) < 0.12
    g.fillStyle =
      v > 0.96
        ? '#b6f6ff'
        : v > 0.84
          ? '#0355d9'
          : vein
            ? '#09218d'
            : rand() < v
              ? '#248eff'
              : '#56ddff'
    g.globalAlpha = vein ? 0.17 : v * 0.68
    g.fillRect(x, y, 1.75, 1.75)
  }
  return g.canvas
}
const wing = makeWing()
export function butterfly(
  g: Brush,
  x: number,
  y: number,
  r: number,
  t: number,
  angle: number,
  fade: number,
) {
  light(g, blue, x, y, r * 2.1, 0.46 * fade)
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  const flap = 0.62 + 0.33 * sin(t * 5.6)
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, 1)
    g.transform(flap + side * 0.14, -(1 - flap) * 0.49, 0, 1, 0, 0)
    g.globalAlpha = clamp(fade * 0.96)
    g.drawImage(wing, -r * 0.05, -r * 0.52, r, r)
    g.restore()
  }
  g.fillStyle = '#cafaff'
  g.globalAlpha = fade
  g.beginPath()
  g.ellipse(0, 0, r * 0.025, r * 0.26, 0, 0, tau)
  g.fill()
  g.restore()
}

