const fs = require('node:fs'),
  sharp = require('sharp'),
  esbuild = require('esbuild')
async function build() {
  const files = ['战场', '角色', '章节', '守卫', '营地地图', '待机']
  const images = await Promise.all(
    files.map(async (name) => {
      const data = await sharp(name + '.png')
        .webp({ quality: name === '待机' ? 83 : 94, alphaQuality: 100 })
        .toBuffer()
      return 'data:image/webp;base64,' + data.toString('base64')
    }),
  )
  const js = esbuild.buildSync({ entryPoints: ['src/main.js'], bundle: true, write: false, target: 'es2021' })
    .outputFiles[0].text
  fs.writeFileSync(
    'index.html',
    `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>小小守卫者</title><link rel="icon" href="data:,"><style>${fs.readFileSync('src/game.css')}</style><main><canvas width="720" height="1280"></canvas><article>正在集结守卫…</article><aside></aside></main><script>const assets=${JSON.stringify(images)};\n${js}</script></html>\n`,
  )
}
build()
