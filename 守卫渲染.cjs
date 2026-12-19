const fs = require('fs'),
  sharp = require('sharp'),
  { chromium } = require('playwright-core')
async function render() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await browser.newPage()
    await p.addScriptTag({
      content: 'var exports={};' + fs.readFileSync(require.resolve('three'), 'utf8') + ';window.T=exports;',
    })
    await p.addScriptTag({ path: '模型.js' })
    await p.addScriptTag({ path: '装扮.js' })
    const layers = []
    for (let i = 1; i <= 5; i++) {
      const png = await p.evaluate((i) => window.bake(i), i)
      const input = await sharp(Buffer.from(png.split(',')[1], 'base64'))
        .resize(3840)
        .png()
        .toBuffer()
      layers.push({ input, top: (i - 1) * 320, left: 0 })
    }
    await sharp({ create: { width: 3840, height: 1600, channels: 4, background: '#0000' } })
      .composite(layers)
      .png()
      .toFile('守卫.png')
  } finally {
    await browser.close()
  }
}
render()
