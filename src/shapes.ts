// Object space is y-up. The fourth component controls point luminance.
export type V = [number, number, number]
export type Shape = { pos: Float32Array; bud: Float32Array; tint: Float32Array }
export type Scene = {
  id: string
  start: number
  end: number
  effect: string
  palette: string
  camera: string
  transition: string
  intensity: number
  particles: number
  events: string[]
  placement: string
  morph?: number
}
export type Line = { lyrics: string; words: number[]; end: number; original?: string }
export type Timeline = {
  audio: string
  duration: number
  beats: number[]
  scenes: Scene[]
  lyrics: Line[]
}
export const { sin, cos, PI, sqrt, pow, abs } = Math,
  tau = PI * 2
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
const blend = (a: V, b: V, t: number): V => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]
const blush: V = [1, 0.265, 0.54],
  ice: V = [0.35, 0.72, 1],
  snow: V = [1, 0.88, 0.85],
  lilac: V = [0.7, 0.49, 1],
  golden: V = [1, 0.66, 0.24]
const palettes: Record<string, V> = { blush, indigo: ice, pearl: snow, lilac }
type Frame = (x: number, y: number, z: number) => V
function frame([x, y, z]: V, s: number, tilt: number, roll: number): Frame {
  const c = cos(tilt),
    d = sin(tilt),
    a = cos(roll),
    b = sin(roll)
  return (u, v, w) => [
    x + s * (a * u + b * (v * c + w * d)),
    y + s * (a * (v * c + w * d) - b * u),
    z + s * (w * c - v * d),
  ]
}

export function makeShape(scene: Scene, n: number): Shape {
  const rand = random(521),
    jitter = () => rand() + rand() + rand() - 1.5
  const col = palettes[scene.palette] || blush,
    white: V = [1, 0.94, 0.99]
  const pos = new Float32Array(n * 3),
    bud = new Float32Array(n * 3),
    tint = new Float32Array(n * 4)
  let i = 0
  function put(p: V, color: V, brightness: number, closed: V = p) {
    pos.set(p, i * 3)
    bud.set(closed, i * 3)
    tint.set([...color, brightness], i * 4)
    i++
  }
  function stem(to: V, base: V, bow: number, leaves: number, amount: number) {
    const at = (t: number): V => [
      base[0] * (1 - t) + to[0] * t + bow * sin(t * PI),
      base[1] * (1 - t) + to[1] * t,
      base[2] * (1 - t) + to[2] * t - 0.08 * sin(t * PI),
    ]
    for (let k = 0; k < amount; k++) {
      const t = rand(),
        p = at(t),
        l = k % leaves
      let a = rand() * tau
      if (rand() < (leaves ? 0.26 : 1)) {
        p[0] += 0.012 * cos(a)
        p[2] += 0.012 * sin(a)
        put(p, [0.68, 0.98, 0.67], (0.36 + 0.23 * sin(a)) * smooth(t * 6))
      } else {
        const u = rand() ** 0.8,
          v = rand() * 2 - 1,
          q = at(0.17 + 0.18 * l),
          dir = l % 2 ? -1 : 1
        const w = 0.095 * sin(PI * u) ** 0.8 * v,
          len = 0.8 - l * 0.09
        q[0] += dir * (len * 0.85 * u - w * 0.72)
        q[1] += len * (u * 0.41 + 0.16 * sin(u * PI) + u ** 5 * 0.18) + w * 0.8
        q[2] += 0.12 * sin(PI * u) + w * 0.8 - 0.07 * l
        const vein = abs(v) < 0.032 || abs(v) > 0.956
        put(
          q,
          vein ? [0.8, 1, 0.73] : [0.31, 0.74, 0.53],
          (vein ? 0.84 : 0.23 + 0.17 * v) * (0.45 + 0.55 * u),
        )
      }
    }
  }
  // Six tepals on two staggered whorls. Curl the tips back, flute the margins,
  // and sample the longitudinal ribs and rim more densely than the membrane.
  function lily(
    origin: V,
    size: number,
    tilt: number,
    roll: number,
    color: V,
    count: number,
    phase = 0,
  ) {
    const at = frame(origin, size, tilt, roll)
    for (let k = 0; k < count; k++) {
      const m = k % 6,
        a = PI / 2 + (m * PI) / 3 + phase,
        outer = m % 2
      let u = rand() ** 0.76,
        v = rand() * 2 - 1
      const lane = rand(),
        edge = lane < 0.06,
        rib = lane > 0.774
      if (edge) v = Math.sign(v) * (1 - rand() * 0.018)
      if (rib) v = Math.round(v * 6) / 6 + jitter() * 0.012
      const l = 1 + 0.055 * sin(m * 8.2) + 0.03 * outer
      const r = l * (1.265 * u ** 1.23 - 0.123 * u ** 7)
      const bell = sin(PI * u) ** 0.72
      const w = (0.359 - 0.054 * outer) * v * bell * (0.78 + 0.4 * u)
      const h =
        0.66 * sin(u * 2.28) +
        0.04 * u -
        0.36 * u ** 6 -
        0.08 * outer * u +
        (0.105 * v * v + 0.012 * sin(27 * u + 4 * a) * v ** 4 - 0.018 * cos(8 * v)) * bell +
        0.07 * sin(m * 11) * u
      const x = r * cos(a) - w * sin(a),
        y = r * sin(a) + w * cos(a)
      const point = at(x, y, h)
      const tight = 0.16 * bell + 0.03 * u
      const closed = at(
        tight * cos(a) - w * 0.24 * sin(a),
        tight * sin(a) + w * 0.24 * cos(a),
        1.19 * u,
      )
      const pollen = u > 0.28 && u < 0.7 && rand() < 0.017
      const shade = blend([1, 0.14, 0.33], color, smooth(u * 2.3))
      const c = blend(shade, white, clamp(0.025 + abs(v) ** 2 * 0.39 + 0.11 * u + 0.12 * cos(a)))
      let b =
        (0.28 + u * 0.22 + 0.105 * cos(6 * v + 2 * u) + 0.072 * sin(44 * v + u * 4)) *
        (1 - 0.26 * outer)
      if (edge) b = 0.98
      if (rib) b += 0.28
      put(point, pollen ? golden : c, pollen ? 1 : b, closed)
    }
    for (let k = 0; k < count * 0.066 && i < n; k++) {
      const f = k % 7,
        a = f * 2.4,
        t = rand(),
        head = t > 0.71
      const u = head ? 1 : t / 0.71,
        r = (f === 6 ? 0 : 0.21 + 0.11 * sin(f * 7)) * u ** 1.45
      const h = (0.92 + 0.11 * cos(f * 7)) * u
      const l = head ? jitter() * 0.088 : 0
      const p = at(
        r * cos(a) + l + jitter() * 0.011,
        r * sin(a) + jitter() * 0.014,
        h + l * sin(f * 6.9) + jitter() * 0.014,
      )
      put(p, head ? golden : [1, 0.84, 0.65], head ? 0.92 : 0.46, at(0, 0, h * 0.65))
    }
  }
  function rosette(
    o: V,
    s: number,
    tilt: number,
    roll: number,
    c: V,
    count: number,
    budOnly = false,
  ) {
    const at = frame(o, s, tilt, roll)
    for (let k = 0; k < count; k++) {
      const m = k % (budOnly ? 5 : 21),
        f = 1 - m / 23,
        a = m * 2.4
      const u = rand(),
        v = rand() * 2 - 1
      const r = f * (0.25 + 0.74 * u - 0.25 * v * v * u)
      const w = f * 0.68 * v * sin(PI * u * 0.85) ** 0.62
      const h =
        0.22 +
        0.65 * sqrt(u) +
        0.19 * sin(PI * u) -
        0.54 * f * u -
        0.14 * v * v +
        0.06 * cos(v * 6 + a) * u ** 4
      const b = 0.25 * sin(PI * u) ** 0.55
      const closed = at(b * cos(a) - w * 0.26 * sin(a), b * sin(a) + w * 0.26 * cos(a), u * 1.24)
      const p = at(r * cos(a) - w * sin(a), r * sin(a) + w * cos(a), h)
      put(
        budOnly ? closed : p,
        blend(c, white, u ** 3 * 0.8),
        u > 0.965 ? 0.95 : 0.13 + 0.34 * u ** 2,
        closed,
      )
    }
  }
  const amount = (fraction: number) => Math.floor(n * fraction)
  const type = scene.effect
  if (type === 'heart') {
    // Nested latitude curves form a hollow, pulsing heart.
    while (i < n) {
      const a = rand() * tau,
        b = (Math.round(rand() * 124) * PI) / 124
      const q = sin(b),
        radius = 1.09 * q
      const x = radius * sin(a) ** 3
      const y = (radius * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))) / 16 + 0.13
      const z = 0.46 * cos(b) + 0.015 * jitter()
      const fissure = Math.abs(x - 0.088 * sin(y * 11) - 0.035 * sin(y * 23)) < 0.023
      put(
        [x, y, z],
        fissure ? golden : blend(blush, lilac, 0.5 + 0.5 * cos(a)),
        fissure ? 0.92 : 0.105 + 0.26 * rand() ** 4,
      )
    }
  } else if (type === 'roads') {
    while (i < n) {
      const t = rand(),
        sign = i % 2 ? 1 : -1,
        k = rand() - 0.5
      const x = sign * (1.1 * (1 - t) ** 1.8 + 0.23 * sin(t * 8) * (1 - t) + k * 0.14)
      put(
        [x, 1.78 * t - 0.95 + 0.09 * sin(t * 9), 0.7 - 1.35 * t + 0.04 * jitter()],
        sign > 0 ? ice : blush,
        (0.14 + rand() ** 4 * 0.66) * (0.48 + 0.5 * t),
      )
    }
  } else if (type === 'lily') {
    const o: V = [-0.018, 0.026, 0]
    stem(o, [0.025, -1.23, 0], 0.11, 3, amount(0.135))
    lily(o, 0.963, 0.68, -0.135, col, amount(0.808), -0.27)
  } else if (type === 'bouquet' || type === 'garden') {
    const garden = type === 'garden'
    const blooms: [V, number, number, number, V, string][] = [
      [[-0.58, 0.18, -0.11], 0.46, 0.57, -0.77, snow, 'lily'],
      [[0.52, 0.27, -0.12], 0.48, 0.58, 0.68, col, 'lily'],
      [[-0.13, 0.59, -0.32], 0.48, 0.61, -0.19, blush, 'lily'],
      [[-0.32, -0.18, 0.12], 0.33, 0.39, -0.42, blush, 'rose'],
      [[0.48, -0.12, 0.08], 0.29, 0.44, 0.59, lilac, 'rose'],
      [[0.055, 0.04, 0.35], 0.51, 0.35, 0.13, snow, 'lily'],
      [[0.27, 0.68, -0.31], 0.29, 1.16, 0.32, blush, 'bud'],
      [[-0.67, 0.52, -0.27], 0.29, 0.94, -0.53, snow, 'bud'],
      [[0.71, 0.01, -0.12], 0.27, 1.2, 0.99, blush, 'bud'],
    ]
    blooms.forEach(([o, s, t, r, c, style], j) => {
      if (garden) {
        o[0] *= 1.18
        o[1] += 0.19 * sin(j * 9)
        s *= 0.8
      }
      stem(
        o,
        [garden ? o[0] : -0.24 * o[0], -1.12, 0],
        garden ? 0.12 : 0.19 * o[0],
        j % 2 ? 2 : 1,
        amount(0.021),
      )
      if (style === 'lily') lily(o, s, t, r, c, amount(0.134), j * 1.7)
      else rosette(o, s, t, r, c, amount(style === 'bud' ? 0.018 : 0.073), style === 'bud')
    })
  } else if (type === 'rose') {
    stem([0, -0.09, 0], [0.2, -1.3, 0], -0.15, 3, amount(0.12))
    rosette([0, -0.09, 0], 1.12, 0.42, 0.21, col, amount(0.86))
  } else if (type === 'name') {
    const cv = document.createElement('canvas')
    cv.width = 960
    cv.height = 390
    const ctx = cv.getContext('2d')!
    ctx.font = 'italic 320px "Cormorant Garamond", serif'
    ctx.textAlign = 'center'
    ctx.fillText('Simar', 470, 285, 860)
    const pixels = ctx.getImageData(0, 0, 960, 390).data
    for (let k = 0; k < n * 0.94; k++) {
      let x, y
      do {
        x = rand() * 960
        y = rand() * 390
      } while (pixels[(Math.floor(y) * 960 + Math.floor(x)) * 4 + 3] < 100)
      put(
        [(x - 480) / 307, (192 - y) / 307, 0.1 * sin(x * 0.009) + 0.036 * jitter()],
        blend(blush, col, y / 390),
        0.33 + rand() * 0.33,
      )
    }
  } else if (type === 'silk') {
    while (i < n) {
      const u = rand(),
        strand = Math.floor(rand() * 1800) / 1800,
        g = (strand * 3) % 1
      const a = u * 5.8 + Math.floor(strand * 3) * 1.36 + g * 0.72
      const y =
        0.35 * sin(a) +
        0.25 * cos(3 * u + 3 * g) +
        0.21 * g +
        0.07 * sin(strand * 120) * sin(u * PI)
      put(
        [(u - 0.5) * 3.52, y, 0.52 * cos(a) + 0.25 * g],
        blend(col, white, g * g),
        (0.16 + 0.55 * rand() ** 3) * sin(u * PI) ** 0.6,
      )
    }
  } else if (type === 'butterfly') {
    while (i < n) {
      const body = i % 31 === 0,
        f = rand() < 0.6,
        dir = i % 2 ? 1 : -1,
        u = rand(),
        v = rand(),
        a = f ? u * 1.54 - 0.26 : -u * 1.27 - 0.29
      const r = (f ? 1.19 : 0.83) * (0.54 + 0.46 * sin(u * PI) ** 0.67) * (1 + 0.025 * sin(44 * u))
      const d = r * v ** 0.68
      const edge = v > 0.89 || v < 0.015,
        vein = abs(sin(u * PI * 9 + v * 0.9)) < 0.29
      if (body) {
        put([0.014 * jitter(), u * 0.69 - 0.34, 0.03], ice, 0.55)
        continue
      }
      put(
        [dir * (d * cos(a) + 0.018), d * sin(a), d * 0.23],
        edge ? lilac : blend(ice, [0.14, 0.23, 1], v),
        edge ? 0.23 : vein ? 0.018 : 0.6,
      )
    }
  } else {
    const galaxy = type === 'galaxy',
      moon = type === 'moon'
    while (i < n) {
      const a = rand() * tau,
        u = rand()
      if (galaxy) {
        const r = 1.4 * u ** 0.64,
          angle = 8 * sqrt(r) + ((i % 4) * PI) / 2 + jitter() * 0.48
        const x = r * cos(angle),
          z = r * sin(angle)
        put(
          [x, 0.42 * z + x * 0.26 + jitter() * 0.13, z * 0.7],
          blend(white, col, clamp(r)),
          (0.23 + rand() ** 4) * smooth((1.43 - r) * 2),
        )
      } else if (moon || i % 2) {
        const r = moon ? 0.847 : 0.59,
          t = rand() * 2 - 1,
          x = cos(a) * sqrt(1 - t * t),
          z = sin(a) * sqrt(1 - t * t)
        const light = clamp(-0.78 * x + 0.39 * t - 0.36 * z)
        put(
          [x * r, t * r, z * r],
          blend(lilac, col, light),
          z < 0 ? 0.016 : 0.04 + light * 0.64 + 0.4 * (1 - z) ** 6,
        )
      } else {
        const r = 0.83 + 0.48 * u + 0.013 * jitter(),
          x = cos(a) * r,
          z = sin(a) * r
        put(
          [x, z * 0.21 + x * 0.34, z],
          blend(col, white, u),
          z < 0 && abs(x) < 0.53 ? 0 : 0.24 + 0.19 * sin(u * 48),
        )
      }
    }
  }
  while (i < n) {
    const a = rand() * tau,
      r = rand() * 0.62 + 0.65
    put([cos(a) * r, sin(a) * r, jitter() * 0.8], col, rand() ** 4 * 0.48)
  }
  // Shuffle so reducing the GPU draw range preserves every part of a flower.
  for (let j = n - 1; j > 0; j--) {
    const other = Math.floor(rand() * (j + 1))
    for (const ar of [pos, bud, tint]) {
      const size = ar === tint ? 4 : 3
      for (let k = 0; k < size; k++) {
        const a = j * size + k,
          b = other * size + k,
          tmp = ar[b]
        ar[b] = ar[a]
        ar[a] = tmp
      }
    }
  }
  return { pos, bud, tint }
}
