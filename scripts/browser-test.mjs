import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { pathToFileURL } from 'node:url'
import { mkdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const timeline = JSON.parse(readFileSync('dist/timeline.json'))
const server = await preview({ preview: { host: '127.0.0.1', port: 5234 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
mkdirSync('.review', { recursive: true })
const check = (page) => {
  page.setDefaultTimeout(8500)
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (msg) => {
    if (/WebGL.*ERROR|THREE.*Error|Uncaught/.test(msg.text())) errors.push(msg.text())
  })
}
const snap = (page, name) => page.screenshot({ path: '.review/' + name + '.png' })
try {
  const p = await browser.newPage({
    viewport: { width: 402, height: 874 },
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  check(p)
  await p.goto(url)
  await p.waitForSelector('.ready')
  await p.waitForTimeout(2500)
  assert(await p.evaluate(() => music.paused && music.currentTime === 0 && music.duration > 199))
  assert.deepEqual(await p.evaluate(() => [music.videoWidth, music.videoHeight]), [1840, 4002])
  await snap(p, 'portrait')
  await p.tap('#begin')
  await p.waitForFunction(() => music.currentTime > 0.4)
  assert(await p.evaluate(() => !!document.fullscreenElement))
  await p.tap('#full')
  await p.waitForFunction(() => !document.fullscreenElement)
  await p.tap('#volume')
  assert(await p.evaluate(() => music.muted))
  await p.tap('#volume')
  await p.tap('#toggle')
  const time = await p.evaluate(() => music.currentTime)
  await p.waitForTimeout(300)
  assert.equal(await p.evaluate(() => music.currentTime), time)
  await p.locator('#seek').fill('12')
  await p.waitForFunction(() => lyrics.textContent.includes('Zulfein'))
  await p.tap('#toggle')
  await p.waitForFunction(() => music.currentTime > 12.3)
  await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  assert(await p.evaluate(() => music.paused))
  await p.tap('#toggle')
  await p.waitForFunction(() => music.currentTime > 12.68)
  await p.tap('#toggle')
  console.log(
    'Playback, fullscreen, mute, seek, pause and simulated visibility interruption passed',
  )
  for (const scene of timeline.scenes) {
    const t = Math.round(20*(scene.start + Math.min(3.4, (scene.end - scene.start) * 0.6)))/20
    await p.locator('#seek').fill(String(t))
    await p.waitForTimeout(250)
    const text = await p.evaluate(() => lyrics.textContent)
    const line = timeline.lyrics.find((l) => t >= l.words[0] - 0.16 && t < l.end)
    if (line) assert.equal(text, line.lyrics, scene.id)
    if (
      [
        'first-chorus',
        'garden',
        'afterglow',
        'wish',
        'tresses',
        'reveal',
        'kajal1',
        'dream',
      ].includes(scene.id)
    )
      await snap(p, scene.id)
  }
  console.log('All scenes sampled with lyric checks')
  await p.locator('#seek').fill('198.6')
  await p.tap('#toggle')
  await p.waitForSelector('#letter')
  await p.touchscreen.tap(200, 184)
  await p.waitForTimeout(300)
  await snap(p, 'gift')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.waitForSelector('.reduced')
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [402, 874],
    [844, 390],
    [1280, 720],
    [768, 1024],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(170)
    const bottom = await p.locator('#letter').evaluate((el) => el.getBoundingClientRect().bottom)
    console.log('Letter bounds', width, height, Math.round(bottom))
    if (bottom > height + 1) errors.push('Letter overflow ' + width)
    if (width === 320 || width === 844) await snap(p, 'end-' + width)
  }
  await p.tap('#letter .replay')
  await p.waitForFunction(() => !music.paused && music.currentTime < 3)
  await p.close()
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  check(desktop)
  await desktop.goto(pathToFileURL('For Simar.html').href)
  await desktop.waitForSelector('.ready')
  await desktop.waitForTimeout(3000)
  await snap(desktop, 'cover')
  await desktop.click('#begin')
  await desktop.waitForFunction(() => music.currentTime > 0.35)
  await desktop.evaluate(() => {
    music.currentTime = 29
  })
  await desktop.waitForFunction(() => music.currentTime > 31)
  await snap(desktop, 'chorus')
  const perf = await desktop.evaluate(async () => {
    const start = performance.now()
    let frames = 0
    while (performance.now() - start < 2500) {
      await new Promise(requestAnimationFrame)
      frames++
    }
    return {
      rafPerSec: (frames * 1000) / (performance.now() - start),
      time: music.currentTime,
      context: !!art.getContext('webgl2'),
    }
  })
  console.log('Local standalone file', perf)
  if (!perf.context) errors.push('No WebGL2')
  await desktop.close()
  const f = await browser.newPage({ viewport: { width: 740, height: 360 } })
  check(f)
  await f.addInitScript(() => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: false })
    let native = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      return kind === 'webgl2' ? null : native.call(this, kind, ...rest)
    }
  })
  await f.goto(url)
  await f.waitForSelector('.ready')
  await f.waitForTimeout(2400)
  await snap(f, 'landscape')
  await f.click('#begin')
  await f.waitForFunction(() => music.currentTime > 0.3)
  assert(await f.isHidden('#full'))
  await f.close()
  for (const name of ['cinema.mp4', 'timeline.json', 'artwork.json']) {
    const pg = await browser.newPage()
    check(pg)
    console.log('Testing missing', name)
    if (name === 'cinema.mp4') await pg.route('**/cinema-4k.mp4', (r) => r.abort())
    await pg.route('**/' + name, (r) => r.abort())
    await pg.goto(url)
    await pg.waitForSelector('#warning')
    if (name === 'cinema.mp4') {
      await pg.click('#begin')
      await pg.waitForSelector('#warning')
      await pg.unroute('**/' + name)
      await pg.click('#begin')
      await pg.waitForFunction(() => !music.paused && music.currentTime > 0.2)
    }
    await pg.close()
  }
  console.log('Standalone, fallback and missing asset checks completed')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
