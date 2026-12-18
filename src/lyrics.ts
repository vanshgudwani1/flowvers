import { smooth, sin, cos, random, type Line } from './shapes'

const focus =
  /^(zulfein|baadal|aankhon|aankhein|kajal|dil|ghaayal|paagal|neend|chehre|tasveer|nazar|raaste|phool|khilte|dua|pyaar|marham|mujhe|mulaqaatein|oh)$/i
export class Lyrics {
  current?: Line
  // Sparse particles sampled from the type itself, anchored to the same word boxes.
  seeds: { x: number; y: number; delay: number; at: number }[] = []
  seedWidth = 0
  sample() {
    const r = random(543)
    this.seeds = []
    this.seedWidth = innerWidth
    for (const { el, key, at } of this.pieces) {
      const box = el.getBoundingClientRect()
      const cv = document.createElement('canvas')
      const font = parseFloat(getComputedStyle(el).fontSize)
      cv.width = Math.ceil(box.width + font * 0.42)
      cv.height = Math.ceil(font * 1.35)
      const g = cv.getContext('2d')!
      g.font = (key ? 'italic ' : '') + font + 'px "Cormorant Garamond",serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(el.innerText, cv.width / 2, cv.height / 2, box.width)
      const mask = g.getImageData(0, 0, cv.width, cv.height).data
      for (let i = 0; i < cv.width * cv.height; i += 2) {
        if (mask[i * 4 + 3] > 90 && r() < (key ? 0.36 : 0.18))
          this.seeds.push({
            x: (i % cv.width) + box.x + (box.width - cv.width) / 2,
            y: Math.floor(i / cv.width) + box.y + (box.height - cv.height) / 2,
            at,
            delay: r(),
          })
      }
    }
  }
  dust(g: CanvasRenderingContext2D, t: number, x: number, y: number) {
    if (!this.current) return
    g.fillStyle = '#ffc4e3'
    const out = smooth(1 - (this.current.end - t) / 0.32)
    for (const p of this.seeds) {
      const offset = 1 - smooth((t - p.at + 0.21 - p.delay * 0.11) / 0.36)
      const phase = offset + out
      if (phase < 0.01 || phase > 0.99) continue
      const amount = phase * phase * (0.35 + 0.64 * p.delay)
      const wave = sin(phase * 3.14),
        a = p.delay * 12 + phase * 3
      const px = p.x + (x - p.x) * amount + wave * 22 * sin(a)
      const py = p.y + (y - p.y) * amount + wave * 17 * cos(a)
      g.globalAlpha = wave * (0.1 + 0.29 * p.delay)
      g.fillRect(px, py, 1.45, 1.45)
    }
    g.globalAlpha = 1
  }
  pieces: { el: HTMLElement; chars: HTMLElement[]; at: number; key: boolean }[] = []
  constructor(
    private root: HTMLElement,
    private cues: Line[],
    private original = false,
  ) {}
  draw(t: number, y: number, reduced: boolean) {
    const line = this.cues.find((l) => t >= l.words[0] - 0.16 && t < l.end)
    if (line !== this.current) {
      this.root.replaceChildren()
      this.current = line
      this.pieces = []
      this.seedWidth = 0
      if (line) {
        const original = this.original && line.original
        const words = (original || line.lyrics).split(' ')
        const lead = line.lyrics.split(' ')[0].toLowerCase()
        this.root.dataset.phrase = lead
        const split: Record<string, number> = {
          zulfein: 1,
          tumse: 3,
          tere: 3,
          neend: 2,
          ek: 4,
          dekh: 2,
          phool: 2,
          seene: 2,
          jaagta: 2,
          har: 2,
          woh: 3,
          pyaar: 2,
          baatein: 2,
          yeh: 2,
          toh: 2,
          phir: 2,
        }
        const cut = split[lead] ?? (words.length >= 5 ? Math.ceil(words.length / 2) : -1)
        this.root.lang = original ? 'hi' : 'hi-Latn'
        this.pieces = words.map((word, i) => {
          const el = document.createElement('span')
          const key = focus.test(line.lyrics.split(' ')[i])
          if (key) el.className = 'key'
          // Keep shaping intact for joined scripts.
          const chars = (original ? [word] : Array.from(word)).map((c) => {
            const glyph = document.createElement('b')
            glyph.textContent = c
            el.append(glyph)
            return glyph
          })
          if (i === cut) this.root.append(document.createElement('br'))
          if (i) this.root.append(' ')
          this.root.append(el)
          return { el, chars, at: line.words[i] ?? line.words[0], key }
        })
      }
    }
    if (!line) return
    this.root.style.top = y + 'px'
    if (!reduced && this.seedWidth !== innerWidth) this.sample()
    const exit = smooth(1 - (line.end - t) / 0.23),
      enter = smooth((t - line.words[0] + 0.15) / 0.27)
    const curved = /raaste|dua/i.test(line.lyrics)
    this.root.style.opacity = String(enter * (1 - exit))
    this.root.style.filter = reduced ? 'none' : 'blur(' + (1 - enter + exit) * 3 + 'px)'
    this.pieces.forEach(({ el, chars, at, key }, i) => {
      const hit = smooth((t - at + 0.09) / 0.22)
      const pulse = hit * (1 - smooth((t - at) / 0.6))
      const angle = i - (this.pieces.length - 1) * 0.5
      el.style.opacity = reduced ? '1' : String(0.73 + 0.27 * hit)
      el.style.transform = reduced
        ? 'none'
        : `translateY(${(curved ? 0.042 * angle * angle : 0) - pulse * 0.075}em) rotateZ(${curved ? angle * 3 : 0}deg) translateZ(${pulse * (key ? 47 : 19)}px)`
      chars.forEach((c, k) => {
        const unfold = /khilte|phool/i.test(el.textContent!)
        const ribbon = /zulfein|baadal|raaste/i.test(el.textContent!)
        const write = /kajal|dua|marham/i.test(el.textContent!)
        const progress = reduced ? 1 : smooth((t - at + 0.16 - k * 0.037) / 0.33)
        c.style.opacity = String(0.83 + progress * 0.17)
        c.style.color = write && progress > 0 && progress < 1 ? '#ffe6b4' : ''
        const q = sin(k * 42 + i * 8),
          shift = (1 - enter - exit) * q
        c.style.transform = reduced
          ? 'none'
          : `translate(${shift * 0.16 + (write ? -0.14 * (1 - progress) : 0)}em,${shift * 0.24 + (ribbon ? 0.055 * sin(k * 0.79 + t * 3) : 0.11 * (1 - progress))}em) rotate(${unfold ? (1 - progress) * (k - 2) * 9 : 0}deg) scale(${unfold ? 0.72 + 0.28 * progress : 1})`
        c.style.textShadow =
          reduced || Math.abs(shift) < 0.08 ? 'none' : `0 ${shift * 22}px 5px #f09bc288`
      })
    })
  }
}
