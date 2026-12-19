const test = require('node:test'),
  assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
test('营地完整待机周期、地图静止、回营与减少动态效果', async (t) => {
  // 固定绘制后端，避免连续读取像素时浏览器从 GPU 切换到 CPU 产生舍入差异。
  const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-accelerated-2d-canvas'] })
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: 'no-preference' })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const frames = new Map()
    let next = 0
    performance.now = () => 0
    window.requestAnimationFrame = (f) => {
      frames.set(++next, f)
      return next
    }
    window.cancelAnimationFrame = (id) => frames.delete(id)
    window.stepFrame = (k) => {
      const jobs = [...frames.values()]
      frames.clear()
      for (const f of jobs) f(((k + 0.25) * 1000) / 15)
      const pixels = document.querySelector('canvas').getContext('2d').getImageData(245, 470, 290, 300).data
      let hash = 0
      for (let i = 0; i < pixels.length; i += 16) hash = (hash * 31 + pixels[i]) | 0
      return hash
    }
  })
  await page.goto(pathToFileURL('index.html').href)
  await page.waitForSelector('.home')
  const frames = await page.evaluate(() => Array.from({ length: 49 }, (_, i) => stepFrame(i)))
  assert.equal(new Set(frames.slice(0, 48)).size, 48)
  assert.equal(frames[48], frames[0])
  const click = (id) => page.locator('[data-do="' + id + '"]').evaluate((el) => el.click())
  const step = (k) => page.evaluate((k) => stepFrame(k), k)
  await click('map')
  assert.equal(await step(54), await step(60))
  await click('camp')
  assert.equal(await step(12), frames[12])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await click('hero')
  await click('camp')
  assert.equal(await step(30), frames[0])
  assert.deepEqual(errors, [])
})
