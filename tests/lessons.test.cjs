const test = require('node:test'),
  a = require('node:assert/strict'),
  { chromium } = require('playwright-core')
test('新手阶段、跳过引导与手册偏好可重载，老存档保留入口', async (t) => {
  const R = require('../src/campaign'),
    lessons = require('../src/lessons')
  const old = R.fresh()
  delete old.learning
  a.ok(R.validate(old))
  for (const n of [0, 1, 2, 3, 5, 10, 15, 20, 30, 40, 60])
    a.equal(lessons.current({ ...old, cleared: n })[0], n)
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true })
  const tap = (id) => p.tap('[data-do="' + id + '"]')
  await p.goto(require('url').pathToFileURL('index.html').href)
  await tap('work')
  a.match(await p.innerText('article'), /首胜后开放/)
  await tap('camp')
  await tap('lesson')
  await tap('teaching')
  await p.reload()
  await tap('work')
  a.ok(await p.isVisible('[data-do="forge-blade"]'))
})
