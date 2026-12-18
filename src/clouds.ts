import { random, smooth, type Shape } from './shapes'

// Height/width and integrated brightness of each source. These values are
// produced by scripts/clouds.mjs, before point importance sampling.
const maps: Record<string, number[]> = {
  stargazer: [1.079, 0.222],
  tresses: [2.192, 0.264],
  iris: [1.033, 0.133],
  arches: [1.546, 0.293],
  meadow: [1.385, 0.435],
  likeness: [1.237, 0.336],
  posy: [0.821, 0.167],
}
const sources = new Map<string, DataView>()
export const isCloud = (type: string) => type in maps
export async function loadClouds() {
  const embedded = document.getElementById('clouds')
  const files = embedded
    ? JSON.parse(embedded.textContent!)
    : await (await fetch('/artwork.json')).json()
  await Promise.all(
    Object.keys(maps).map(async (key) => {
      const bytes = Uint8Array.from(atob(files[key]), (c) => c.charCodeAt(0)).buffer
      if (bytes.byteLength !== 78000 * 7) throw Error('Incomplete point data: ' + key)
      sources.set(key, new DataView(bytes))
    }),
  )
}
export function cloud(type: string, n: number): Shape {
  const raw = sources.get(type)!
  const [ratio, exposure] = maps[type]
  const pos = new Float32Array(n * 3),
    bud = new Float32Array(n * 3),
    tint = new Float32Array(n * 4)
  const rand = random(44)
  for (let i = 0; i < n; i++) {
    // Coprime stride distributes all scan lines across the adaptive draw range.
    const j = ((i * 37273) % n) * 7
    const u = raw.getUint16(j, true) / 65535,
      v = raw.getUint16(j + 2, true) / 65535
    const x = (u - 0.5) * 2.7,
      y = (0.5 - v) * ratio * 2.7
    const c = [raw.getUint8(j + 4) / 255, raw.getUint8(j + 5) / 255, raw.getUint8(j + 6) / 255]
    const light = Math.max(...c)
    const f = (a: number, b: number, width: number, height: number) =>
      Math.exp(-(((u - a) / width) ** 2 + ((v - b) / height) ** 2))
    let z = 0.06 * rand() + 0.04 * light
    if (type === 'likeness')
      z +=
        0.65 * f(0.47, 0.27, 0.2, 0.3) +
        0.14 * f(0.49, 0.29, 0.04, 0.05) +
        0.17 * f(0.5, 0.78, 0.3, 0.18)
    if (type === 'tresses') z += 0.44 * f(0.73, 0.17, 0.18, 0.16) + 0.19 * Math.sin(7 * u + 13 * v)
    if (type === 'iris') z += 0.46 * f(0.66, 0.55, 0.29, 0.32)
    if (type === 'arches') z -= 1.8 * (1 - Math.min(1, Math.hypot(u - 0.5, v - 0.66) * 1.65))
    if (type === 'meadow') z += v * 0.79 + 0.15 * Math.sin(u * 15)
    if (type === 'posy' || type === 'stargazer')
      z += 0.3 * Math.cos(8 * u + v * 7) * Math.sin(v * 4)
    pos.set([x, y, z], i * 3)
    const rise = type === 'meadow' ? smooth((v - 0.55) * 2) : 0
    bud.set([x * (0.46 + rise * 0.54), y * 0.42 - 0.64, z * 0.2], i * 3)
    tint.set([c[0] / light, c[1] / light, c[2] / light, exposure * 1.58 * light ** 0.22], i * 4)
  }
  return { pos, bud, tint }
}
