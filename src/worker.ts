import { makeShape } from './shapes'

self.onmessage = ({ data }) => {
  const shape = makeShape(data.s, data.count)
  self.postMessage(shape, { transfer: [shape.pos.buffer, shape.bud.buffer, shape.tint.buffer] })
}
