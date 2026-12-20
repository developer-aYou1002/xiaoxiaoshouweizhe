const test = require('node:test'),
  assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
test('实际渲染七首配乐与事件音色，手机开关和战斗切换无异常', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await p.addScriptTag({ content: 'var module={};' + require('fs').readFileSync('src/music.js', 'utf8') })
  const data = await p.evaluate(async (exportAudio) => {
    const { tracks, cues, beat, sound } = module.exports
    const out = []
    async function render(duration, schedule) {
      const c = new OfflineAudioContext(1, Math.ceil(duration * 22050), 22050)
      schedule(c)
      const pcm = (await c.startRendering()).getChannelData(0)
      let peak = 0,
        hash = 0,
        bytes = ''
      for (const v of pcm) {
        peak = Math.max(peak, Math.abs(v))
        const n = Math.round(v * 32767)
        hash = (Math.imul(hash, 31) + n) | 0
        if (exportAudio) bytes += String.fromCharCode(n & 255, (n >> 8) & 255)
      }
      out.push({ peak, hash, pcm: exportAudio ? btoa(bytes) : null })
    }
    for (let i = 0; i < tracks.length; i++)
      await render(4, (c) => {
        let time = 0
        for (let j = 0; time < 3.8; j++) time += beat(c, c.destination, i, j, time)
      })
    for (const name of Object.keys(cues)) await render(1, (c) => sound(c, c.destination, name, 0))
    return out
  }, Boolean(process.env.SCORE_PCM))
  assert.equal(data.length, 7 + Object.keys(require('../src/music').cues).length)
  assert.equal(new Set(data.map((i) => i.hash)).size, data.length)
  assert.ok(data.every((i) => i.peak > 0.01 && i.peak < 1))
  if (process.env.SCORE_PCM)
    require('fs').writeFileSync(
      process.env.SCORE_PCM,
      Buffer.concat(data.map((i) => Buffer.from(i.pcm, 'base64'))),
    )
  await p.goto(pathToFileURL('index.html').href)
  const tap = (id) => p.tap('[data-do="' + id + '"]')
  await tap('sound')
  await tap('start')
  await tap('skill-0')
  await p.waitForTimeout(750)
  await tap('pause')
  await tap('sound')
  await tap('camp')
  assert.match(await p.innerText('[data-do=sound]'), /关/)
  assert.deepEqual(errors, [])
})
