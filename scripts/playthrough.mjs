import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { strict as assert } from 'node:assert'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
const errors = []
page.on('pageerror', (err) => errors.push(String(err)))
await page.addInitScript(() => {
  const read = AnalyserNode.prototype.getByteFrequencyData
  window.stats = { frames: 0, peak: 0, seen: [], last: '' }
  AnalyserNode.prototype.getByteFrequencyData = function (buf) {
    read.call(this, buf)
    stats.frames++
    stats.peak = Math.max(stats.peak, ...buf)
    if (lyrics.textContent && lyrics.textContent !== stats.last) stats.seen.push(lyrics.textContent)
    stats.last = lyrics.textContent
  }
})
try {
  await page.goto(pathToFileURL('For Simar.html').href)
  await page.waitForSelector('.ready')
  await page.evaluate(() => (music.playbackRate = 3))
  await page.tap('#begin')
  await page.waitForSelector('#letter', { timeout: 100000 })
  const result = await page.evaluate(() => ({
    peak: stats.peak,
    frames: stats.frames,
    cues: stats.seen.length,
    elapsed: music.currentTime,
    missing: JSON.parse(score.textContent).lyrics.filter((l, i) => stats.seen[i] !== l.lyrics),
  }))
  console.log(result)
  assert.deepEqual(errors, [])
  assert(result.peak > 0)
  assert.equal(result.missing.length, 0)
} finally {
  await browser.close()
}
