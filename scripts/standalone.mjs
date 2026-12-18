import { readFileSync, createReadStream, createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
const read = (path) => readFileSync('dist/' + path, 'utf8')
const encode = (path) => readFileSync('dist/' + path).toString('base64')
let html = read('index.html')
const clouds = JSON.parse(read('artwork.json'))
const score = read('timeline.json')
const js = read(html.match(/src="(\/assets\/[^"]+\.js)"/)[1])
const css = read(html.match(/href="(\/assets\/[^"]+\.css)"/)[1]).replace(
  /url\((\/assets\/[^)]+\.(woff2?))\)/g,
  (_, file, ext) => 'url(data:font/' + ext + ';base64,' + encode(file) + ')',
)
html = html
  .replace(/<script type="module"[^>]+><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace('src="/cinema-4k.mp4"', '')
  .replace(
    '</body>',
    () =>
      '<script type="application/json" id="clouds">' +
      JSON.stringify(clouds) +
      '</script><script type="application/json" id="score">' +
      score.replaceAll('<', '\\u003c') +
      '</script><script type="module">' +
      js.replaceAll('</script', '<\\/script') +
      '</script></body>',
  )
  .replace(
    '</html>',
    () => '<!--\n' + read('licenses.txt').replaceAll('--', '—') + '\n-->\n</html>',
  )
// Avoid browser data-URL and JS string size limits on the high-resolution film.
async function* standalone() {
  const split = html.indexOf('</video>') + '</video>'.length
  yield html.slice(0, split)
  yield '<script>const filmParts = []</script>'
  for await (const chunk of createReadStream('dist/cinema-4k.mp4', { highWaterMark: 1536 * 1024 })) {
    yield '<script type="application/octet-stream">' + chunk.toString('base64') + '</script>'
    yield `<script>{
      const part = document.currentScript.previousElementSibling
      const raw = atob(part.textContent)
      const bytes = new Uint8Array(raw.length)
      for (let i=0; i<raw.length; i++) bytes[i] = raw.charCodeAt(i)
      filmParts.push(new Blob([bytes]))
      part.remove()
      document.currentScript.remove()
    }</script>`
  }
  yield `<script>
    document.getElementById('music').src = URL.createObjectURL(new Blob(filmParts, {type:'video/mp4'}))
    filmParts.length = 0
  </script>`
  yield html.slice(split)
}
await pipeline(standalone(), createWriteStream('For Simar.html'))
console.log('Wrote For Simar.html')
