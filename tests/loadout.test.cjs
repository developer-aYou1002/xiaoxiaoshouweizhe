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
      // 只计入技能生效飘字，排除底部常驻技能名称。
      if (args[0] === 180 && args[1] > 365 && args[1] <= 396) window.labels.add(text)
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
  await tap('skill-3')
  assert.equal(
    await p.evaluate((name) => {
      advance(1)
      return labels.has(name)
    }, heroes[0][3]),
    false,
  )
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
        // 两次释放间清掉上次的短暂飘字，确认第二次也确实触发。
        for (let repeat = 0; repeat < 2; repeat++) {
          await tap('skill-3')
          assert.ok(
            await p.evaluate((name) => {
              labels.clear()
              advance(1)
              const shown = labels.has(name)
              advance(5)
              labels.clear()
              return shown
            }, heroes[h][3]),
            heroes[h][3],
          )
        }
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
      if (w === 1) {
        await tap('auto')
        const auto = await p.evaluate((name) => {
          labels.clear()
          advance(20)
          const first = labels.has(name)
          labels.clear()
          advance(10)
          const repeated = labels.has(name)
          labels.clear()
          advance(65)
          return [first, repeated, labels.has(name)]
        }, heroes[h][3])
        assert.deepEqual(auto, [true, false, true])
        await tap('auto')
      }
      if (w === 2) {
        const common = await p.evaluate(() => {
          const cast = () => {
            labels.clear()
            for (let i = 0; i < 3; i++) document.querySelector('[data-do="skill-' + i + '"]').click()
            advance(1)
            return ['疾射', '冰封', '落雷'].filter((name) => labels.has(name))
          }
          const first = cast()
          advance(5)
          return [first, cast()]
        })
        assert.deepEqual(common, [['疾射', '冰封', '落雷'], []])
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

test('六名守卫无限连放绝技时，增援能入场且关卡可结算', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(require('./clock.cjs'))
  await p.goto(process.env.LOADOUT_URL || pathToFileURL('ranger.html').href + '#7')
  await p.waitForSelector('.home')
  for (let h = 0; h < 6; h++) {
    const result = await p.evaluate((h) => {
      const click = (id) => document.querySelector('[data-do="' + id + '"]').click()
      if (h) {
        click('hero')
        click('hero-' + h)
      }
      if (h === 1 || h === 2) {
        click('weapon')
        click('weapon-' + h)
      }
      click('start')
      for (let i = 0; i < 60 && document.querySelector('[data-do=pause]'); i++) {
        click('skill-3')
        advance(10)
      }
      const text = document.querySelector('article').innerText
      if (document.querySelector('[data-do=pick-0]')) click('pick-0')
      return text
    }, h)
    assert.ok(result.includes('第 ' + (h + 1) + ' 关胜利'), heroes[h][0] + result)
  }
  assert.deepEqual(errors, [])
})
