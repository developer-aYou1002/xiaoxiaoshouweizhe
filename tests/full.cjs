const test = require('node:test'),
  a = require('node:assert/strict')
const { chromium } = require('playwright-core'),
  serve = require('../server.cjs')
const { once } = require('node:events')
test('本地网页从初始存档经按钮推进 100 关、换人换武器、跨章和新周目', async (t) => {
  const server = serve(0)
  t.after(() => server.close())
  await once(server, 'listening')
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.addInitScript(require('./clock.cjs'))
  await p.addInitScript(() => {
    let seed = 701
    Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32
  })
  await p.goto('http://127.0.0.1:' + server.address().port)
  await p.waitForSelector('.home')
  for (const [width, height] of [
    [320, 568],
    [430, 932],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    for (const name of ['map', 'hero', 'weapon', 'upgrade', 'cards']) {
      await p.tap('[data-do=' + name + ']')
      const rect = await p.locator('section').boundingBox()
      a.ok(
        rect.y >= 0 && rect.y + rect.height <= height + 1 && rect.x >= 0 && rect.x + rect.width <= width + 1,
      )
      if (name === 'map') {
        a.equal(await p.locator('.pin').count(), 5)
        const before = await p.evaluate(() => localStorage.getItem('little-guards-v1'))
        await p.tap('[data-do=region-4]')
        a.match(await p.innerText('footer'), /通过第 80 关开放/)
        a.equal(await p.locator('[data-do=start]').count(), 0)
        await p.tap('footer button')
        a.match(await p.innerText('footer'), /第 10 关解锁寒霜法师/)
        a.equal(await p.evaluate(() => localStorage.getItem('little-guards-v1')), before)
      }
      await p.tap('[data-do=camp]')
    }
  }
  await p.setViewportSize({ width: 360, height: 640 })
  for (let n = 1; n <= 100; n++) {
    const result = await p.evaluate((n) => {
      const get = (k) => document.querySelector('[data-do="' + k + '"]')
      function click(k) {
        const el = get(k)
        if (!el || el.disabled) throw Error('按钮不可用 ' + k + ' 第 ' + n + ' 关')
        el.click()
      }
      const read = () => JSON.parse(localStorage.getItem('little-guards-v1'))
      if (n % 20 === 11) {
        click('hero')
        click('hero-' + Math.ceil(n / 20))
      }
      if (n === 21 || n === 41) {
        click('weapon')
        click('weapon-' + Math.floor(n / 20))
      }
      click('upgrade')
      for (const id of ['power', 'speed', 'weapon', 'hero', 'hp', 'crit', 'burst']) get('buy-' + id).click()
      click('camp')
      if (n % 20 === 1 || n % 20 === 0) {
        click('map')
        const region = Math.floor((n - 1) / 20)
        if (
          !get('region-' + region).classList.contains('here') ||
          !get('start').innerText.includes('第 ' + n + ' 关')
        )
          throw Error('章节定位错误')
        if (region) {
          click('region-' + (region - 1))
          if (get('start') || !document.querySelector('footer').innerText.includes('本章已通关'))
            throw Error('章节状态错误')
          click('region-' + region)
        }
      }
      click('start')
      if (n === 1) click('auto')
      for (let i = 0; i < 90 && get('pause'); i++) {
        for (let j = 0; j < 3; j++) click('skill-' + j)
        advance(10)
      }
      if (!get('pick-0')) throw Error(document.querySelector('article').innerText + ' 第 ' + n + ' 关')
      click('pick-0')
      const s = read()
      return [
        s.cleared,
        s.hero,
        s.weapon,
        s.locked,
        Object.values(s.cards).reduce((a, v) => a + v, 0),
        s.master[0],
      ]
    }, n)
    a.deepEqual(result, [
      n,
      Math.floor((n + 9) / 20),
      Math.min(2, Math.floor((n - 1) / 20)),
      n % 20 !== 0,
      n % 20,
      Math.floor(n / 20),
    ])
    if (n % 20 === 0) console.log('浏览器完成第', n, '关')
  }
  await p.tap('[data-do=next]')
  await p.reload()
  await p.waitForSelector('.home')
  a.match(await p.innerText('article'), /第 2 周目/)
  await p.tap('[data-do=map]')
  a.match(await p.innerText('footer'), /章末可选永久专精/)
  a.equal(await p.innerText('aside'), '')
  a.deepEqual(errors, [])
})
