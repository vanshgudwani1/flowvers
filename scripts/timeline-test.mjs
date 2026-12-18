import { readFileSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'

const data = JSON.parse(readFileSync('public/timeline.json', 'utf8'))
for (const asset of ['cinema.mp4', 'artwork.json']) assert(statSync('public/' + asset).size > 0)
let end = 0
const ids = new Set()
for (const s of data.scenes) {
  assert(!ids.has(s.id))
  ids.add(s.id)
  assert.equal(s.start, end, s.id)
  assert(s.start < s.end && s.particles > 0 && s.particles <= 78000)
  assert(s.intensity >= 0 && s.intensity <= 1)
  end = s.end
}
assert.equal(end, data.duration)
end = 0
for (const line of data.lyrics) {
  assert.equal(line.lyrics.split(' ').length, line.words.length)
  assert(line.words[0] >= end, JSON.stringify(line))
  for (const t of line.words) {
    assert(t >= end && t < line.end && line.end <= data.duration, JSON.stringify(line))
    end = t
  }
  end = line.end
}
assert(data.beats.every((t, i) => t < data.duration && (!i || t > data.beats[i - 1])))
console.log(
  ids.size,
  'scenes,',
  data.lyrics.length,
  'lines,',
  data.lyrics.flatMap((l) => l.words).length,
  'word starts and',
  data.beats.length,
  'beat markers validated.',
)
