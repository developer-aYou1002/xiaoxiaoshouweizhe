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
    for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) {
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
    a.equal(images.size, 8)
  }
  a.equal(await p.getAttribute('#models [aria-pressed=true]', 'value'), '4')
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
test('2D 四套逐帧检查透明边距、画面变化与脚底位置', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const page = await browser.newPage()
  await page.addScriptTag({
    content: 'var module={};' + require('node:fs').readFileSync('赤焰游侠/二维.js', 'utf8'),
  })
  for (const i of [4, 5, 6, 7]) {
    const result = await page.evaluate((style) => {
      const sheet = module.exports(style)
      const data = sheet.getContext('2d').getImageData(0, 0, sheet.width, sheet.height).data
      const frames = new Set()
      let margin = 256,
        feet = new Set()
      for (let k = 0; k < 96; k++) {
        let hash = 0,
          foot = 0
        for (let y = 0; y < 256; y++)
          for (let x = 0; x < 256; x++) {
            const at = 4 * ((Math.floor(k / 24) * 256 + y) * sheet.width + (k % 24) * 256 + x)
            if (data[at + 3] > 20) {
              margin = Math.min(margin, x, y, 255 - x, 255 - y)
              foot = y
              hash = (hash * 31 + data[at]) | 0
            }
          }
        frames.add(hash)
        feet.add(foot)
      }
      return [margin, frames.size, [...feet]]
    }, i)
    a.ok(result[0] >= 4, JSON.stringify(result))
    a.equal(result[1], 96)
    a.equal(result[2].length, 1)
    a.ok(result[2][0] > 210 && result[2][0] < 222)
  }
})
test('全场 2D 四类敌人和五章首领的步态、攻墙、受击及倒地', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage()
  await p.addScriptTag({
    content: 'var module={};' + require('node:fs').readFileSync('赤焰游侠/怪物.js', 'utf8'),
  })
  const result = await p.evaluate(() => {
    const render = module.exports()
    const poses = new Set(),
      clips = []
    for (let i = 0; i < 9; i++) {
      const e = { kind: ['normal', 'runner', 'guard'][i] || 'elite', boss: i >= 4 ? String(i) : null }
      for (let state = 0; state < 4; state++) {
        const frames = new Set()
        for (let k = 0; k < 24; k++) {
          const frame = render(
            { ...e, hit: state === 3 ? 0.19 : 0, dead: state === 2 },
            i - 4,
            state % 3,
            k / 24,
          )
          const data = frame.getContext('2d').getImageData(0, 0, 160, 160).data
          let hash = 0
          for (let j = 3; j < data.length; j += 4)
            if (data[j]) {
              const x = (j >> 2) % 160,
                y = j >> 2
              if (x === 0 || x === 159 || y < 160 || y >= 159 * 160) {
                clips.push([i, state, k])
                break
              }
              hash = (hash * 31 + data[j - 3]) | 0
            }
          frames.add(hash)
          if (k === 0) poses.add(hash)
        }
        if (frames.size < 12) throw Error([i, state, frames.size])
      }
    }
    return [poses.size, clips]
  })
  a.deepEqual(result, [36, []])
})

test('四种特性怪的装扮与基础外形不同，动画无裁切', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage()
  await p.addScriptTag({ content: 'var module={};' + require('fs').readFileSync('赤焰游侠/怪物.js', 'utf8') })
  const results = await p.evaluate(() => {
    const draw = module.exports(),
      seen = new Set(),
      bad = []
    for (const kind of ['normal', 'guard', 'runner', 'elite'])
      for (const trait of [null, 'medic', 'split', 'bomb', 'caller'])
        for (let mode = 0; mode < 3; mode++)
          for (let k = 0; k < 24; k++) {
            const img = draw({ kind, trait, dead: mode === 2 }, 0, mode, k / 24)
            if (!k && !mode) seen.add(img.toDataURL())
            const data = img.getContext('2d').getImageData(0, 0, 160, 160).data
            for (let j = 0; j < 160; j++)
              if ([j, 159 * 160 + j, j * 160, j * 160 + 159].some((x) => data[x * 4 + 3])) {
                bad.push([kind, trait, mode, k])
                break
              }
          }
    return [seen.size, bad]
  })
  a.deepEqual(results, [20, []])
})
