const test = require('node:test')
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
const { heroes, weapons } = require('../src/campaign')

test('试装页18种组合、六个专属技能、章内换装及正式版隔离', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.addInitScript(require('./clock.cjs'))
  await p.addInitScript(() => {
    let seed = 701
    Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32
    const draw = CanvasRenderingContext2D.prototype.fillText
    window.labels = new Set()
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      window.labels.add(text)
      return draw.call(this, text, ...args)
    }
  })
  const button = (k) => p.locator('[data-do="' + k + '"]')
  const tap = (k) => button(k).tap()
  const read = () => p.evaluate(() => localStorage.getItem('little-guards-v1'))
  const base = process.env.LOADOUT_URL || pathToFileURL('ranger.html').href + '#7'
  const formal = new URL('index.html', base)
  formal.search = new URL(base).search
  await p.goto(formal.href)
  await tap('start')
  await tap('pause')
  await tap('camp')
  const original = await read()
  assert.ok(original)
  await p.goto(base)
  await p.waitForSelector('.home')
  assert.equal(await p.getAttribute('#models [aria-pressed=true]', 'value'), '7')
  for (let h = 0; h < 6; h++)
    for (let w = 0; w < 3; w++) {
      await p.evaluate(
        ([h, w]) => {
          const click = (id) => document.querySelector('[data-do="' + id + '"]').click()
          for (const [key, i] of [
            ['hero', h],
            ['weapon', w],
          ]) {
            click(key)
            const target = document.querySelector('[data-do="' + key + '-' + i + '"]')
            if (target.disabled && !target.classList.contains('selected')) throw Error('试装被锁定')
            click(target.disabled ? 'camp' : key + '-' + i)
          }
          click('start')
          labels.clear()
          advance(15)
        },
        [h, w],
      )
      assert.equal(await button('skill-3').innerText(), heroes[h][3])
      if (w === 0) {
        const cast = await p.evaluate((name) => {
          for (let i = 0; i < 22; i++) {
            advance(10)
            document.querySelector('[data-do="skill-3"]').click()
            advance(1)
            if (labels.has(name)) return true
          }
          return false
        }, heroes[h][3])
        assert.ok(cast, heroes[h][3])
      }
      if (!h && !w) {
        await p.evaluate(() => {
          for (let i = 0; i < 70 && document.querySelector('[data-do=pause]'); i++) {
            for (const skill of document.querySelectorAll('.skill')) skill.click()
            advance(10)
          }
        })
        await tap('pick-0')
        assert.match(await button('start').innerText(), /第 2 关/)
      } else {
        await tap('pause')
        assert.ok((await p.innerText('article')).includes(weapons[w][0]))
        await tap('camp')
      }
    }
  await p.reload()
  await p.waitForSelector('.home')
  assert.match(await button('start').innerText(), /第 1 关/)
  assert.equal(await read(), original)
  await p.goto(formal.href)
  for (const [key, count] of [
    ['hero', 6],
    ['weapon', 3],
  ]) {
    await tap(key)
    for (let i = 1; i < count; i++) assert.ok(await button(key + '-' + i).isDisabled())
    await tap('camp')
  }
  assert.deepEqual(errors, [])
})
