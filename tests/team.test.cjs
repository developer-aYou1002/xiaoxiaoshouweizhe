const test = require('node:test')
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
test('六位守卫的正面、投掷、背面共576帧完整且各不相同', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage()
  const code = require('esbuild').buildSync({
    stdin: {
      contents: "window.draw=(i,k)=>require('./赤焰游侠/二维')(7,require('./赤焰游侠/守卫装扮')(i),k)",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
  })
  await p.addScriptTag({ content: code.outputFiles[0].text })
  const result = await p.evaluate(() => {
    const hashes = new Set(),
      edges = []
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 96; k++) {
        const c = window.draw(i, k),
          data = c.getContext('2d').getImageData(0, 0, 256, 256).data
        let hash = 0,
          count = 0,
          edge = 256
        for (let j = 0; j < data.length; j += 4)
          if (data[j + 3] > 20) {
            const x = (j / 4) % 256,
              y = j >> 10
            edge = Math.min(edge, x, y, 255 - x, 255 - y)
            count++
            hash = (Math.imul(hash, 31) + j + data[j] + data[j + 1] + data[j + 3]) | 0
          }
        if (edge < 4 || count < 10000) edges.push([i, k, edge, count])
        hashes.add(hash)
        c.width = 0
      }
    return [hashes.size, edges]
  })
  assert.deepEqual(result, [576, []])
})
