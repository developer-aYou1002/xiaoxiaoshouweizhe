const test = require('node:test'),
  assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
test('离线触控、暂停、选卡重载、强化、失守和原关续打', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    offline: true,
  })
  p.setDefaultTimeout(4000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  // 仅推进浏览器动画时钟。物理步、敌人、奖励及按钮使用发行版代码。
  await p.addInitScript(() => {
    let frameId = 0
    const queue = new Map()
    window.requestAnimationFrame = (f) => {
      queue.set(++frameId, f)
      return frameId
    }
    window.cancelAnimationFrame = (id) => queue.delete(id)
    window.advance = (n) => {
      let now = performance.now()
      while (n--) {
        now += 101
        const jobs = [...queue.values()]
        queue.clear()
        jobs.forEach((f) => f(now))
      }
    }
  })
  const tap = (id) => p.tap('[data-do="' + id + '"]')
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('little-guards-v1')))
  const tick = (n) => p.evaluate((n) => advance(n), n)
  await p.goto(pathToFileURL('index.html').href)
  await tap('weapon')
  assert.ok(await p.isDisabled('[data-do=weapon-1]'))
  await tap('camp')
  await tap('hero')
  assert.ok(await p.isDisabled('[data-do=hero-1]'))
  await tap('camp')
  await tap('start')
  await tick(4)
  await tap('skill-1')
  await tap('pause')
  await tick(510)
  assert.equal((await read()).cleared, 0)
  await tap('resume')
  await tap('auto')
  await tap('skill-2')
  await tick(600)
  assert.equal((await read()).cleared, 1)
  await tap('reroll')
  const pending = await read()
  assert.equal(pending.pending.left, 0)
  await p.reload()
  await p.waitForSelector('.card')
  assert.deepEqual(await read(), pending)
  await tap('pick-0')
  await tap('upgrade')
  await tap('buy-power')
  await tap('camp')
  const before = await read()
  assert.equal(before.levels.power, 1)
  assert.equal(before.cards[pending.pending.options[0]], 1)
  await tap('start')
  await tick(1)
  const r = await p.locator('canvas').boundingBox()
  await p.mouse.move(r.x + r.width - 2, r.y + r.height * 0.695)
  await p.mouse.down()
  await tick(600)
  await p.mouse.up()
  const after = await read()
  assert.equal(after.cleared, 1)
  assert.ok(after.gold > before.gold)
  assert.deepEqual(after.cards, before.cards)
  assert.match(await p.innerText('article'), /防线失守/)
  await tap('start')
  await tick(4)
  await tap('pause')
  assert.match(await p.innerText('article'), /第 2 关/)
  await tap('camp')
  await p.reload()
  await p.waitForSelector('.home')
  assert.equal((await read()).levels.power, 1)
  assert.equal(await p.innerText('aside'), '')
  assert.deepEqual(errors, [])
})
