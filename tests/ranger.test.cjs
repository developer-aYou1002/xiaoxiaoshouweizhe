const test = require('node:test'),
  a = require('node:assert/strict')
const { chromium } = require('playwright-core')
const sharp = require('sharp')
test('三套模型共288帧，全部有像素、无裁切且同组无重复', async () => {
  for (const i of [1, 2, 3]) {
    const { data, info } = await sharp('赤焰游侠/' + i + '.webp')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    a.equal(info.width, 6144)
    a.equal(info.height, 1024)
    const hashes = new Set()
    for (let k = 0; k < 96; k++) {
      let total = 0,
        hash = 0
      for (let y = 0; y < 256; y++)
        for (let x = 0; x < 256; x++) {
          const at = 4 * ((Math.floor(k / 24) * 256 + y) * info.width + (k % 24) * 256 + x)
          if (data[at + 3] > 20) {
            if (x < 3 || y < 3 || x >= 253 || y >= 253) throw Error('贴边 ' + i + ' / ' + k)
            hash = (hash * 31 + data[at]) | 0
            total++
          }
        }
      a.ok(total > 5000)
      hashes.add(hash)
    }
    a.equal(hashes.size, 96)
  }
})
test('同场切换赤焰游侠造型，验证营地、战斗、结算和正式存档隔离', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    offline: true,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.addInitScript(require('./clock.cjs'))
  await p.goto(require('url').pathToFileURL('ranger.html').href)
  await p.waitForSelector('.home')
  const tap = (k) => p.tap('[data-do="' + k + '"]')
  async function compare() {
    const images = new Set()
    for (const i of [0, 1, 2, 3]) {
      await p.tap('#models button[value="' + i + '"]')
      images.add(
        await p.evaluate(() => {
          const tmp = document.createElement('canvas')
          tmp.width = tmp.height = 80
          tmp.getContext('2d').drawImage(document.querySelector('canvas'), 220, 460, 300, 520, 0, 0, 80, 80)
          return tmp.toDataURL()
        }),
      )
    }
    a.equal(images.size, 4)
  }
  await compare()
  await tap('start')
  await p.evaluate(() => advance(8))
  await compare()
  await tap('skill-2')
  await p.evaluate(() => advance(550))
  await p.waitForSelector('.card')
  await tap('pick-0')
  a.match(await p.innerText('article'), /第 2 关/)
  a.equal(await p.evaluate(() => localStorage.getItem('little-guards-v1')), null)
  a.deepEqual(errors, [])
})
