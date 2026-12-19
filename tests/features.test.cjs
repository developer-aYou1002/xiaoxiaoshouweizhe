const test = require('node:test'),
  a = require('node:assert/strict')
const R = require('../src/campaign'),
  B = require('../src/battle')
function advance(b, seconds) {
  for (let i = 0; i < seconds * 120 && b.state === 'play'; i++) B.step(b, 1 / 120)
}
test('实战战报只计算有效伤害，存档与丢失防线生命相符', () => {
  const s = R.fresh(),
    b = B.battle(s, () => 0.5)
  const before = b.foes.reduce((n, e) => n + e.hp, 0)
  B.trigger(b, 2)
  a.equal(b.report.damage.bolt, before - b.foes.reduce((n, e) => n + Math.max(0, e.hp), 0))
  b.aim = { x: 359, y: 446 }
  advance(b, 60)
  a.equal(b.state, 'lost')
  a.equal(
    Object.values(b.report.loss).reduce((n, v) => n + v, 0),
    b.p.hp,
  )
  R.settle(s, b)
  a.ok(R.validate(s))
  a.match(require('../src/report').show(s.report), /落雷/)
})
test('三武器五条进化路径，组合提示、实战场地、追踪与环绕', () => {
  const E = require('../src/evolution')
  for (let w = 0; w < 3; w++) {
    const s = R.fresh()
    s.round = 2
    s.weapon = w
    for (const [id, x, y, names] of E.paths) {
      s.cards[x] = 1
      a.ok(E.hint(s, y).includes(names[w]))
      s.cards[y] = 1
      a.ok(E.active(s.cards)[id])
    }
    const b = B.battle(s, () => 0)
    b.volley = 5
    advance(b, 0.25)
    a.ok(b.shots.some((p) => p.orbit))
    advance(b, 0.72)
    a.ok(b.nextShadow > 0 && b.nextFire > 0 && b.nextIce > 0)
    a.ok(b.fx.some((f) => f.type === 'arc') || b.report.damage.effect > 0)
  }
})
