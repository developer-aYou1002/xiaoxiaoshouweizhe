const test = require('node:test'),
  a = require('node:assert/strict')
const B = require('../src/battle'),
  R = require('../src/campaign')
function run(n) {
  const s = R.fresh()
  s.cleared = n - 1
  return B.battle(s, () => 0.4)
}
test('特殊关实际改变敌群、护送目标与胜负条件', () => {
  const coin = run(4)
  a.equal(coin.foes.filter((e) => e.bounty).length, 2)
  a.ok(run(5).foes.some((e) => e.big))
  a.ok(run(8).limit > run(9).limit + 15)
  const defense = run(13)
  for (const e of defense.foes) {
    e.x = e.base = 180
    e.y = 370
  }
  B.step(defense, 1 / 120)
  a.equal(defense.crystal, 0)
  a.equal(defense.state, 'lost')
  a.ok(defense.life > 0)
  const survive = run(15)
  survive.time = 59.98
  B.step(survive, 0.01)
  a.equal(survive.state, 'play')
  B.step(survive, 0.01)
  a.equal(survive.state, 'won')
})
test('五章先锋和双王分配，双王同帧出现且施法各自独立', () => {
  for (let ch = 0; ch < 5; ch++)
    for (const local of [10, 18]) {
      const b = run(ch * 20 + local)
      while (b.waves.length) {
        b.time = b.waves[0].time
        B.step(b, 1 / 120)
      }
      const leaders = b.foes.filter((e) => e.boss)
      a.equal(b.spawned, b.baseCount)
      a.deepEqual(
        leaders.map((e) => e.style),
        local === 18 ? [0, 1] : [ch],
      )
      if (local === 18) {
        for (const e of leaders) e.windup = 0.001
        B.step(b, 1 / 120)
        a.ok(leaders[0].dash > 0 && b.report.loss.boss > 0)
      }
    }
})
