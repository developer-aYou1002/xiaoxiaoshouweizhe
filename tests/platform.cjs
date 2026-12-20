const { chromium, webkit } = require('playwright-core')
const test = require('node:test'),
  a = require('node:assert/strict'),
  { once } = require('node:events')
for (const engine of [chromium, webkit])
  test(engine.name() + ' 触控与真实时钟采样', async (t) => {
    const server = require('../server.cjs')(0)
    t.after(() => server.close())
    await once(server, 'listening')
    const base = process.env.PLATFORM_URL || 'http://127.0.0.1:' + server.address().port + '/'
    const b = await engine.launch(engine === chromium ? { channel: 'chrome' } : {})
    t.after(() => b.close())
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    p.setDefaultTimeout(12000)
    const tap = (id) => p.tap('[data-do="' + id + '"]')
    for (const name of ['index.html', 'ranger.html']) {
      const demo = name === 'ranger.html'
      const url = new URL(name, base)
      url.searchParams.set('perf', '1')
      if (process.env.REVISION) url.searchParams.set('v', process.env.REVISION)
      if (demo) url.hash = '7'
      await p.goto(url.href)
      await p.waitForSelector('.home')
      for (const [width, height] of [
        [320, 568],
        [430, 932],
        [844, 390],
        [390, 844],
      ]) {
        await p.setViewportSize({ width, height })
        for (const selector of ['main', '[data-do=start]', ...(demo ? ['#models'] : [])]) {
          const r = await p.locator(selector).boundingBox()
          a.ok(
            r.x >= -1 && r.y >= -1 && r.x + r.width <= width + 1 && r.y + r.height <= height + 1,
            selector + JSON.stringify(r),
          )
        }
      }
      if (demo) {
        await tap('hero')
        await tap('hero-5')
        await tap('weapon')
        await tap('weapon-2')
      }
      await tap('start')
      await tap('skill-0')
      await tap('skill-3')
      await p.waitForTimeout(4100)
      await tap('pause')
      const stats = await p.innerText('.perf')
      console.log(name, stats)
      a.match(stats, /\d+ FPS/)
      await tap('camp')
    }
    a.deepEqual(errors, [])
  })
