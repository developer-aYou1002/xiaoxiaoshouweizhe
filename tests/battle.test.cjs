const test = require('node:test'),
  a = require('node:assert/strict')
const R = require('../src/campaign'),
  B = require('../src/battle'),
  simulate = require('./run.cjs')
function advance(b, seconds) {
  for (let i = 0; i < seconds * 120; i++) B.step(b, 1 / 120)
}
test('真实收益逐关推进，三组种子覆盖全部章节与技能解锁', () => {
  for (const seed of [42, 701, 997]) {
    const runs = simulate(seed)
    const wins = runs.filter((r) => r[1] === 'won')
    a.deepEqual(
      wins.map((r) => r[0]),
      Array.from({ length: 100 }, (_, i) => i + 1),
    )
    a.ok(wins.every((r) => r[2] >= 30 && r[2] <= 60))
    a.equal(new Set(wins.map((r) => r[4])).size, 6)
    a.equal(new Set(wins.map((r) => r[5])).size, 3)
    console.log(
      '种子',
      seed,
      '尝试',
      runs.length,
      '通关秒数范围',
      Math.min(...wins.map((r) => r[2])),
      Math.max(...wins.map((r) => r[2])),
    )
  }
})
test('十八种搭配均能攻击，能量、主动技能和冷却有效', () => {
  for (let h = 0; h < 6; h++)
    for (let w = 0; w < 3; w++) {
      const s = R.fresh()
      s.round = 2
      a.ok(R.select(s, h, w))
      const b = B.battle(s, () => 0.2)
      a.ok(!B.trigger(b, 3))
      advance(b, 1.6)
      a.ok(b.volley > 0 && b.kills > 0)
      advance(b, 16)
      a.equal(b.charge, 100)
      a.ok(B.trigger(b, 3))
      a.ok(!B.trigger(b, 3))
      advance(b, 0.08)
      a.ok(b.special > 0 && b.cd[3] > 0)
      a.ok(b.foes.every((e) => Number.isFinite(e.hp)))
    }
})
test('瞄准偏离会失败，失败可以原关续打', () => {
  const s = R.fresh(),
    b = B.battle(s)
  b.aim = { x: 359, y: 446 }
  advance(b, 60)
  a.equal(b.state, 'lost')
  a.ok(R.settle(s, b) > 0)
  a.equal(B.battle(s).stage, 1)
})
test('战斧回旋，剑气宽斩，飞刀穿透、分裂和元素联动', () => {
  const s = R.fresh()
  s.round = 2
  for (let w of [1, 2, 0]) {
    s.locked = false
    R.select(s, 0, w)
    s.cards = w === 0 ? { split: 1, blast: 1, shock: 1, ice: 1, burn: 1, pierce: 1 } : {}
    const b = B.battle(s, () => 0.05)
    let returning = false,
      split = false,
      shock = false,
      blast = false
    for (let i = 0; i < 350; i++) {
      B.step(b, 1 / 120)
      returning ||= b.shots.some((p) => p.back)
      split ||= b.shots.some((p) => p.fragment)
      shock ||= b.fx.some((f) => f.type === 'arc')
      blast ||= b.fx.some((f) => f.type === 'boom')
    }
    a.equal(returning, w === 1)
    a.ok(b.kills > 0)
    if (!w) a.ok(split && shock && blast)
  }
})
test('五章末波保留首领名称，普通关没有首领', () => {
  for (let chapter = 0; chapter < 5; chapter++) {
    for (const last of [false, true]) {
      const s = R.fresh()
      s.cleared = 20 * chapter + (last ? 19 : 18)
      const b = B.battle(s)
      b.spawned = b.limit - 1
      b.time = b.duration
      advance(b, 0.01)
      const final = b.foes.find((e) => e.id === b.limit - 1)
      a.equal(final.boss, last ? R.bosses[chapter] : null)
    }
  }
})
