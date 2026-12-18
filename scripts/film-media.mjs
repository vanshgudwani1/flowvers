import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, readFile, rename, writeFile, rm } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'

const dir = 'media'
const manifest = dir + '/film.json'
const target = 'public/cinema-4k.mp4'
const hash = createHash('sha256')
if (process.argv.includes('--pack')) {
  // Keep each source asset below GitHub's large-file warning threshold.
  await mkdir(dir, { recursive: true })
  let index = 0
  for await (const chunk of createReadStream('.review/web-4k.mp4', { highWaterMark: 44 * 1024 * 1024 })) {
    hash.update(chunk)
    await writeFile(part(index++), chunk)
  }
  if (!index) throw Error('No movie data')
  await writeFile(manifest, JSON.stringify({ count: index, sha256: hash.digest('hex') }, null, 2) + '\n')
} else {
  const film = JSON.parse(await readFile(manifest, 'utf8'))
  async function *chunks() {
    for (let i = 0; i < film.count; i++) {
      for await (const chunk of createReadStream(part(i))) {
        hash.update(chunk)
        yield chunk
      }
    }
  }
  const tmp = target + '.tmp'
  try {
    await pipeline(chunks(), createWriteStream(tmp))
    if (hash.digest('hex') !== film.sha256) throw Error('Incomplete or damaged film')
    await rename(tmp, target)
    console.log('Verified and assembled ' + target)
  } finally {
    await rm(tmp, { force: true })
  }
}
function part(i) {
  return dir + '/film-' + String(i).padStart(3, '0') + '.part'
}
