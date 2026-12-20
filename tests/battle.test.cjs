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
test('百关各有三次突袭，关底首领单独登场，总敌人数不变', () => {
  const waves = require('../src/waves')
  for (let n = 1; n <= 100; n++) {
    const info = B.stageInfo(n),
      groups = waves(info)
    a.equal(groups.filter((w) => w.count > 1).length, 3)
    a.equal(
      groups.reduce((total, w) => total + w.count, 6),
      info.limit,
    )
    a.ok(groups.every((w, i) => w.count > 0 && (!i || w.time > groups[i - 1].time)))
    if (info.boss) a.equal(groups.at(-1).count, 1)
  }
})
test('冰封暂停攻城，解冻后仅结算一次，提前击杀可阻止攻城', () => {
  for (const interrupt of [true, false]) {
    const b = B.battle(R.fresh(), () => 0.4)
    const t = b.waves.find((w) => w.count > 1).time
    advance(b, t - 1)
    b.aim = { x: 359, y: 446 }
    advance(b, 1.1)
    const attacker = b.foes.find((e) => e.siege > 0)
    const remaining = attacker.siege
    a.ok(B.trigger(b, 1))
    advance(b, 3)
    a.equal(attacker.siege, remaining)
    if (interrupt) {
      b.aim = attacker
      B.trigger(b, 0)
      B.trigger(b, 2)
      advance(b, 1.4)
      a.ok(attacker.dead)
    }
    advance(b, 4)
    a.equal(b.siegeHits, interrupt ? 0 : 1)
  }
})
test('中后期突袭金盾可用冰封破除，换章前三关不出盾', () => {
  for (const stage of [21, 24, 64, 89]) {
    const s = R.fresh()
    s.cleared = stage - 1
    const b = B.battle(s, () => 0.4)
    b.aim = { x: 359, y: 446 }
    b.time = b.waves.find((w) => w.count > 1).time
    while (b.waves[0]?.time <= b.time) B.step(b, 1 / 120)
    const guards = b.foes.filter((e) => e.cover)
    a.equal(guards.length, stage === 21 ? 0 : 1)
    a.ok(B.trigger(b, 1))
    a.ok(guards.every((e) => !e.cover))
  }
})
test('标准主线原关连败援助，不影响困难，过关清空', () => {
  const s = R.fresh()
  s.cleared = 64
  for (let i = 0; i < 2; i++) {
    const b = B.battle(s)
    b.state = 'lost'
    R.settle(s, b)
  }
  a.ok(R.validate(s))
  a.equal(B.battle(s).relief, 1)
  a.equal(B.battle({ ...s, tier: 1 }).relief, 0)
  const b = B.battle(s)
  b.state = 'won'
  R.settle(s, b)
  a.equal(s.setbacks, undefined)
})
