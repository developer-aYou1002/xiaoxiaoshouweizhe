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
  for (const demo of [false, true]) {
    const js = esbuild.buildSync({
      entryPoints: ['src/main.js'],
      bundle: true,
      write: false,
      target: 'es2021',
      define: { RANGER_DEMO: String(demo) },
    }).outputFiles[0].text
    const bar = demo
      ? '<div id="models" aria-label="赤焰游侠试装">' +
        ['原版', '3D A 尖帽', '3D B 灵狐', '3D C 幼龙', '2D D 焰心', '2D E 绒兔', '2D F 侠影', '全场2D']
          .map((name, i) => `<button value="${i}">${name}</button>`)
          .join('') +
        '</div>'
      : ''
    const data = demo
      ? [1, 2, 3].map(
          (i) => 'data:image/webp;base64,' + fs.readFileSync(`赤焰游侠/${i}.webp`).toString('base64'),
        )
      : []
    fs.writeFileSync(
      demo ? 'ranger.html' : 'index.html',
      `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>小小守卫者${demo ? ' · 赤焰游侠试装' : ''}</title><link rel="icon" href="data:,"><style>${fs.readFileSync('src/game.css')}${demo ? fs.readFileSync('赤焰游侠/切换.css') : ''}</style>${bar}<main><canvas width="720" height="1280"></canvas><article>正在集结守卫…</article><aside></aside></main><script>const assets=${JSON.stringify(demo ? images : images.map((src, i) => ([1, 3, 5].includes(i) ? null : src)))};${demo ? 'const outfits=' + JSON.stringify(data) + ';' : ''}\n${js}</script></html>\n`,
    )
  }
}
build()
