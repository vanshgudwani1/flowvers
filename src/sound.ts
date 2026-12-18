export class Sound {
  ctx?: AudioContext
  meter?: AnalyserNode
  bins = new Uint8Array(512)
  constructor(public el: HTMLMediaElement) {}
  activate() {
    if (!this.ctx && window.AudioContext) {
      try {
        this.ctx = new AudioContext()
        this.meter = this.ctx.createAnalyser()
        this.meter.fftSize = 1024
        this.meter.smoothingTimeConstant = 0.79
        this.ctx.createMediaElementSource(this.el).connect(this.meter).connect(this.ctx.destination)
      } catch {
        this.meter = undefined
      }
    }
    this.ctx?.resume().catch(() => {})
    return this.el.play()
  }
  read() {
    if (!this.meter || this.el.paused) return [0, 0, 0]
    this.meter.getByteFrequencyData(this.bins)
    const level = (start: number, end: number) => {
      let a = 0
      for (let i = start; i < end; i++) a += this.bins[i]
      return a / ((end - start) * 255)
    }
    return [level(1, 6), level(7, 54), level(80, 240)]
  }
}
