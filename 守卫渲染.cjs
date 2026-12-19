const fs = require('fs'),
  sharp = require('sharp'),
  { chromium } = require('playwright-core')
async function render(lobby) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await browser.newPage()
    await p.addScriptTag({
      content: 'var exports={};' + fs.readFileSync(require.resolve('three'), 'utf8') + ';window.T=exports;',
    })
    await p.addScriptTag({ path: '模型.js' })
    await p.addScriptTag({ path: '装扮.js' })
    if (lobby) await p.addScriptTag({ path: '待机.js' })
    const first = lobby ? 0 : 1
    const width = lobby ? 5376 : 3840
    const height = width / 12
    const layers = []
    for (let i = first; i <= 5; i++) {
      const png = await p.evaluate(([i, lobby]) => window.bake(i, lobby), [i, lobby])
      const input = await sharp(Buffer.from(png.split(',')[1], 'base64'))
        .resize(width)
        .png()
        .toBuffer()
      layers.push({ input, top: (i - first) * height, left: 0 })
    }
    await sharp({ create: { width, height: height * layers.length, channels: 4, background: '#0000' } })
      .composite(layers)
      .png()
      .toFile(lobby ? '待机.png' : '守卫.png')
  } finally {
    await browser.close()
  }
}
render(process.argv.includes('--lobby'))
