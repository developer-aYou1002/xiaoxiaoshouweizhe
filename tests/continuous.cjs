const { webkit } = require('playwright-core'),
  a = require('node:assert/strict')
;(async () => {
  const b = await webkit.launch()
  try {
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
    await p.goto(process.env.LOADOUT_URL || require('url').pathToFileURL('ranger.html').href + '?perf=1#7')
    const tap = (k) => p.tap('[data-do="' + k + '"]')
    await p.waitForSelector('.home')
    await tap('sound')
    for (let i = 0; i < 3; i++) {
      for (const [key, n] of [
        ['hero', [2, 4, 5][i]],
        ['weapon', [1, 2, 0][i]],
      ]) {
        await tap(key)
        await tap(key + '-' + n)
      }
      await tap('start')
      await tap('skill-0')
      let casts = 0
      while (await p.locator('[data-do="pause"]').count()) {
        await p.evaluate(() => {
          document.querySelector('[data-do="skill-3"]')?.click()
        })
        casts++
        await p.waitForTimeout(2100)
        if (casts > 32) throw Error('timeout')
      }
      a.ok(await p.locator('[data-do="pick-0"]').count())
      console.log('stage', i + 1, 'casts', casts, await p.innerText('.perf'))
      await tap('pick-0')
    }
    a.equal(await p.evaluate(() => localStorage.getItem('little-guards-v1')), null)
    a.deepEqual(errors, [])
    console.log('OK')
  } finally {
    await b.close()
  }
})()
