import { sin, cos, tau, random, smooth, clamp } from './shapes'
import type { View, FrameData } from './particles'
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
function butterfly(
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
export class Sky {
  g: Brush
  bursts: { x: number; y: number; time: number }[] = []
  constructor(readonly el: HTMLCanvasElement) {
    this.g = el.getContext('2d')!
  }
  burst(x: number, y: number, time: number) {
    this.bursts.push({ x, y, time })
    if (this.bursts.length > 6) this.bursts.shift()
  }
  resize({ w, h, dpr }: View) {
    this.el.width = w * dpr
    this.el.height = h * dpr
  }
  draw({ x, y, s, w, h, dpr }: View, d: FrameData, now: number) {
    const g = this.g,
      t = d.clock,
      show = d.reveal
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    g.globalCompositeOperation = 'lighter'
    if (show > 0) {
    const amplitude = d.scene.intensity
    const aura = d.scene.palette === 'indigo' ? blue : d.scene.palette === 'lilac' ? violet : pink
    light(g, aura, x, y - 0.18 * s, s * 1.76, show * (0.088 + 0.08 * d.bass))
    light(g, violet, x - 0.44 * s, y + 0.14 * s, 1.48 * s, show * 0.045)
    const n = Math.min(stars.length, Math.floor((w * h) / 6000) + 18)
    for (let j = 0; j < n; j++) {
      const [u, v, size, a] = stars[j]
      const px = u * w + 5 * cos(a + t * 0.15),
        py = v * h + 7 * sin(t * 0.21 + a)
      const l = show * (0.68 + 0.32 * cos(a + t * (0.5 + size))) * (0.24 + size * 0.64)
      if (j % 21 === 0) star(g, px, py, 1.8 + size * 4, l, '#ffe6ea')
      else {
        const r = 0.46 + 1.25 * size
        g.fillStyle = j % 3 ? '#ffdde4' : '#ccbaff'
        g.globalAlpha = l
        g.fillRect(px, py, r, r)
      }
    }
    const event = (key: string) =>
      show *
      ((d.prev.events.includes(key) ? 1 - d.mix : 0) + (d.scene.events.includes(key) ? d.mix : 0))
    const weight = (effect: string) =>
      show * ((d.prev.effect === effect ? 1 - d.mix : 0) + (d.scene.effect === effect ? d.mix : 0))
    const silk = weight('tresses')
    if (silk > 0.001) {
      g.save()
      g.translate(x, y)
      g.scale(s, s)
      // Follow the cheek, turn around the initial Z and fan into the cloud bank.
      for (let i = 0; i < 105; i++) {
        const [u, v, size, a] = stars[i]
        const b = sin(3 * u + t * 0.79) * 0.19,
          k = 0.18 * cos(u * 4.2 + t)
        g.globalAlpha = silk * (0.067 + 0.28 * size)
        g.lineWidth = 0.0014 + size * 0.002
        g.strokeStyle = i % 3 === 0 ? '#659cff' : i % 2 ? '#d4afff' : '#ffd5d6'
        g.beginPath()
        g.moveTo(0.47 + u * 0.15, -2.74)
        g.bezierCurveTo(-0.7 + b, -2.45, -0.16 + k, -1.54 + u * 0.4, -1.25, -1.3 + v * 0.55)
        g.bezierCurveTo(-1.6, -0.82 + b, -0.72, -0.91 + k, -1.16 + 0.14 * v, -0.34)
        g.bezierCurveTo(-1.51, -0.03, -1.62, 0.63, -0.53, 0.64 + v * 0.28)
        g.bezierCurveTo(0.51, 1.05 + b, 1.6, 1.55 + k, 0.47 + u * 0.5, 2.1)
        g.stroke()
      }
      g.restore()
    }
    const tunnel = weight('arches')
    if (tunnel > 0.01) {
      for (let j = 0; j < 18; j++) {
        const u = (j / 18 + t * 0.044) % 1
        const a = (0.02 + 0.96 * stars[j][0]) * Math.PI
        const r = (0.15 + 1.6 * u * u) * s
        star(
          g,
          x + r * cos(a),
          y + 0.48 * s - r * sin(a) * 1.31,
          1 + u * 5,
          tunnel * sin(u * Math.PI),
          '#ffe2cf',
        )
      }
    }
    if (d.scene.effect === 'likeness' && d.time > 173.2 && d.time < 183.6 && h > w) {
      const alpha = smooth((d.time - 173.2) / 1.8) * smooth((183.6 - d.time) / 1.2)
      for (let i = 0; i < 480; i++) {
        const [u, v, size] = stars[i]
        const X = x + (u - 0.5) * s * 2.2,
          Y = h * 0.859 + s * (0.052 * sin(6.28 * u) + v * 0.032 + 0.054 * cos(5 * u + t))
        g.globalAlpha = alpha * sin(Math.PI * u) * (0.27 + 0.67 * size)
        g.fillStyle = i % 2 ? '#ffd3c5' : '#e8aaf5'
        g.fillRect(X, Y, 0.82 + size, 0.82 + size)
      }
    }
    const dust = event('fireflies')
    if (dust > 0.01) {
      // Sloping elliptical dust orbit
      for (let j = 0; j < 710; j++) {
        const [u, v, size, a] = stars[j],
          phi = u * tau + 0.15 * t
        const spread = (v - 0.5) * (0.04 + size * 0.39)
        const dx = 1.19 * cos(phi) + spread,
          dy = 0.32 * sin(phi) - 0.29 * dx + 0.25 + spread
        const px = x + dx * s,
          py = y + dy * s
        const l = (0.28 + size * 0.65) * (0.55 + 0.44 * cos(a + t)) * dust
        if (j % 51 === 0) star(g, px, py, 3 + size * 4, l, '#ffd6e5')
        else {
          g.fillStyle = '#ffb6d7'
          g.globalAlpha = l
          g.fillRect(px, py, 0.65 + size, 0.65 + size)
        }
      }
    }
    const flight = event('flight')
    if (flight > 0.01) {
      const total = amplitude > 0.72 ? 5 : 2
      for (let i = 0; i < total; i++) {
        const path = (f: number) => {
          if (d.scene.id === 'intro')
            return [
              x + s * (i === 0 ? 1.018 + 0.105 * sin(f * 0.68) : -0.932 + 0.132 * cos(f * 0.54)),
              y + s * (i === 0 ? -0.614 + 0.26 * sin(f * 0.82) : 0.33 + 0.31 * cos(f * 0.64)),
            ]
          const a = f * (0.35 + amplitude * 0.24) + i * 2.75
          return [
            x + s * ((0.99 + 0.16 * sin(f * 0.67 + i)) * cos(a)),
            y + s * (0.64 * sin(a) - 0.33 + 0.12 * cos(1.4 * f + i)),
          ]
        }
        const [px, py] = path(t),
          r = Math.max(10, s * (i === 0 ? 0.191 : 0.122))
        for (let j = 0; j < 58; j++) {
          const u = j / 58,
            [a, b] = path(t - u * 1.46),
            [dx, dy] = stars[j]
          const X = a + r * u * (dx - 0.5),
            Y = b + r * u * (dy - 0.3)
          if (j % 7 === 0) light(g, blue, X, Y, 6, flight * (1 - u) * 0.65)
          g.globalAlpha = flight * (1 - u) * 0.84
          g.fillStyle = '#7fceff'
          g.fillRect(X, Y, 1.4, 1.4)
        }
        butterfly(g, px, py, r, t + i, cos(t + i) * 0.43 - 0.3, flight)
      }
    }
    }
    this.bursts = this.bursts.filter((b) => now - b.time < 2.3)
    for (const b of this.bursts) {
      const age = (now - b.time) / 2.3
      if (d.motion)
        butterfly(
          g,
          b.x + sin(age * 6) * s * 0.3,
          b.y - age * s * 0.95,
          24,
          now * 1.4,
          0.28,
          1 - smooth(age),
        )
      for (let j = 0; j < 35; j++) {
        const [u, v, r] = stars[j]
        const dist = s * sqrtEase(age) * (0.06 + v * 0.39) * (0.3 + 0.7 * d.motion)
        star(
          g,
          b.x + cos(u * tau) * dist,
          b.y + sin(u * tau) * dist - age * 28,
          1 + r * 6,
          1 - age,
          '#ffdce8',
        )
      }
    }
    g.globalAlpha = 1
  }
}
function sqrtEase(t: number) {
  return 1 - (1 - t) ** 3
}
