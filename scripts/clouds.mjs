// Sample the approved artwork into compact point records. No photographs are needed at runtime.
// Run with a folder containing the seven numbered PNG concepts and FFmpeg on PATH.
import { execFileSync } from 'node:child_process'
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const dir = process.argv[2]
const files = readdirSync(dir)
  .filter((n) => n.endsWith('.png'))
  .sort()
const definitions = [
  ['stargazer', 900, 1748, 44, 1015],
  ['tresses', 847, 1857, 0, 1857],
  ['iris', 852, 1846, 330, 1210],
  ['arches', 899, 1750, 0, 1390],
  ['meadow', 898, 1752, 508, 1752],
  ['likeness', 852, 1846, 210, 1264],
  ['posy', 898, 1751, 22, 759],
]
const clouds = {}
for (const [index, [name, w, h, top, bottom]] of definitions.entries()) {
  const raw = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', join(dir, files[index]), '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'],
    { maxBuffer: 10000000 },
  )
  if (raw.length !== w * h * 3) throw Error(name)
  let sum = 0
  const cdf = new Float64Array(w * h)
  for (let j = 0; j < w * h; j++) {
    const y = Math.floor(j / w),
      k = 3 * j
    const light = Math.max(raw[k], raw[k + 1], raw[k + 2])
    if (y >= top && y < bottom && light > 15 && !(index === 1 && y > 703 && y < 1100)) {
      sum += Math.pow(light / 255, 0.78)
    }
    cdf[j] = sum
  }
  const N = 78000,
    out = Buffer.alloc(N * 7)
  let seed = 8
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  let j = 0
  for (let n = 0; n < N; n++) {
    const v = ((n + random()) / N) * sum
    while (cdf[j] <= v) j++
    const k = n * 7
    out.writeUInt16LE(Math.round((((j % w) + random()) / w) * 65535), k)
    out.writeUInt16LE(
      Math.round(((Math.floor(j / w) - top + random()) / (bottom - top)) * 65535),
      k + 2,
    )
    for (let m = 0; m < 3; m++) out[k + 4 + m] = raw[3 * j + m]
  }
  clouds[name] = out.toString('base64')
  console.log(name, 'aspect', (bottom - top) / w, 'exposure', sum / (w * w))
}
writeFileSync('public/artwork.json', JSON.stringify(clouds))
