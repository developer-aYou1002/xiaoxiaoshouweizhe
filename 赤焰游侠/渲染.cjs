const fs = require('node:fs'),
  sharp = require('sharp'),
  { chromium } = require('playwright-core')
async function render() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage()
    await page.addScriptTag({
      content: 'var exports={};' + fs.readFileSync(require.resolve('three'), 'utf8') + ';window.T=exports;',
    })
    for (const path of ['模型.js', '赤焰游侠/造型.js']) await page.addScriptTag({ path })
    for (const v of [1, 2, 3]) {
      const layers = []
      for (const lobby of [true, false]) {
        const data = await page.evaluate(([v, lobby]) => window.bake(0, lobby, v), [v, lobby])
        const input = await sharp(Buffer.from(data.split(',')[1], 'base64'))
          .resize(6144)
          .png()
          .toBuffer()
        layers.push({ input, top: lobby ? 0 : 512, left: 0 })
      }
      await sharp({ create: { width: 6144, height: 1024, channels: 4, background: '#0000' } })
        .composite(layers)
        .webp({ quality: 90, alphaQuality: 100 })
        .toFile('赤焰游侠/' + v + '.webp')
    }
  } finally {
    await browser.close()
  }
}
render()
