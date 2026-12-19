const test = require('node:test'),
  a = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
test('手机操作：实战收益、进化追踪、工坊、图鉴、离线结算、每日与无尽', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })
  p.setDefaultTimeout(10000)
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.clock.setFixedTime(new Date(2026, 11, 20, 12, 0, 0))
  await p.addInitScript(require('./clock.cjs'))
  await p.addInitScript(() => {
    let seed = 701
    Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  })
  const tap = (id) => p.tap('[data-do="' + id + '"]')
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('little-guards-v1')))
  const fight = () =>
    p.evaluate(() => {
      const get = (k) => document.querySelector('[data-do="' + k + '"]')
      for (let i = 0; i < 75 && get('pause'); i++) {
        for (let j = 0; j < 3; j++) get('skill-' + j).click()
        advance(10)
      }
    })
  await p.goto(process.env.GAME_QA_URL || pathToFileURL('index.html').href)
  await p.waitForSelector('.home')
  for (const [width, height] of [
    [320, 568],
    [430, 932],
    [360, 740],
  ]) {
    await p.setViewportSize({ width, height })
    for (const id of ['work', 'trials', 'rewards', 'guide-0', 'cards']) {
      await tap(id)
      const fit = await p.evaluate(() => {
        const list = document.querySelector('.list'),
          r = document.querySelector('section').getBoundingClientRect()
        return (
          list.scrollWidth <= list.clientWidth + 1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1
        )
      })
      a.ok(fit, id + ' ' + width)
      await tap('camp')
    }
  }
  await tap('cards')
  await tap('track-0')
  await tap('camp')
  await tap('start')
  await tap('auto')
  await fight()
  a.equal((await read()).cleared, 1)
  a.match(await p.innerText('article'), /目标 · 烈焰飞刀/)
  await p.tap('summary')
  a.match(await p.innerText('article'), /武器直击/)
  await tap('pick-0')
  await tap('rewards')
  await tap('badge-0')
  await tap('camp')
  await tap('work')
  await tap('forge-blade')
  await tap('work-talent')
  await tap('forge-fury')
  await tap('work-wall')
  await tap('work-art')
  await tap('camp')
  a.equal((await read()).forge.blade, 1)
  a.equal((await read()).forge.fury, 1)
  for (let i = 0; i < 4; i++) {
    await tap('guide-' + i)
    a.match(await p.innerText('article'), /已收集/)
  }
  await tap('camp')
  await tap('trials')
  await tap('tier-2')
  a.equal((await read()).tier, 2)
  await tap('tier-0')
  await tap('daily')
  await fight()
  a.match(await p.innerText('article'), /获得 ◆ 300/)
  await tap('trials')
  await tap('daily')
  await fight()
  a.match(await p.innerText('article'), /获得 ◆ 0/)
  await tap('trials')
  await tap('endless')
  await p.evaluate(() => advance(45))
  await tap('pause')
  await tap('retire')
  a.match(await p.innerText('article'), /守住/)
  await tap('trials')
  await tap('camp')
  const old = await read()
  await p.evaluate(() => {
    const now = Date.now()
    window.dispatchEvent(new Event('pagehide'))
    Date.now = () => now + 121000
    window.dispatchEvent(new Event('pageshow'))
  })
  await tap('rewards')
  await tap('collect')
  await tap('camp')
  await p.reload()
  await p.waitForSelector('.home')
  const saved = await read()
  a.equal(saved.gold, old.gold + 2)
  a.equal(saved.cleared, 1)
  a.deepEqual(saved.cards, old.cards)
  a.equal(saved.goals[0], 0)
  a.equal(await p.innerText('aside'), '')
  a.deepEqual(errors, [])
})
