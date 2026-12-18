import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync('dist/' + path, 'utf8')
const encode = (path) => readFileSync('dist/' + path).toString('base64')
let html = read('index.html')
const clouds = JSON.parse(read('artwork.json'))
const score = read('timeline.json')
const music = 'cinema.mp4'
const js = read(html.match(/src="(\/assets\/[^"]+\.js)"/)[1])
const css = read(html.match(/href="(\/assets\/[^"]+\.css)"/)[1]).replace(
  /url\((\/assets\/[^)]+\.(woff2?))\)/g,
  (_, file, ext) => 'url(data:font/' + ext + ';base64,' + encode(file) + ')',
)
html = html
  .replace(/<script type="module"[^>]+><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace('src="/cinema.mp4"', () => 'src="data:video/mp4;base64,' + encode(music) + '"')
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
writeFileSync('For Simar.html', html)
console.log('Wrote For Simar.html')
