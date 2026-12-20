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

test('正式图鉴可以试演六位守卫，返回时存档保持不变', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const read = () => p.evaluate(() => localStorage.getItem('little-guards-v1'))
  const tap = (id) => p.tap('[data-do="' + id + '"]')
  await p.goto(process.env.GAME_QA_URL || require('node:url').pathToFileURL('index.html').href)
  await p.waitForSelector('.home')
  const before = await read()
  await tap('guide-0')
  for (let i = 0; i < 6; i++) {
    await tap('preview-' + i)
    assert.ok((await p.innerText('header')).includes(require('../src/campaign').heroes[i][0]))
    await p.waitForFunction(() => {
      const ctx = document.querySelector('.guard-preview').getContext('2d')
      return [128, 384].every((x) => ctx.getImageData(x, 128, 1, 1).data[3] > 0)
    })
  }
  await tap('guide-0')
  await tap('camp')
  await p.waitForSelector('.home')
  assert.equal(await read(), before)
  assert.deepEqual(errors, [])
})
