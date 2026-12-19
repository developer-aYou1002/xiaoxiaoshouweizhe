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
test('特殊怪治疗、分裂、一次召唤与蓄力爆破', () => {
  const M = require('../src/monsters')
  const s = R.fresh()
  s.cleared = 5
  const b = B.battle(s, () => 0.3),
    e = b.foes[0],
    other = b.foes[1]
  e.trait = 'medic'
  e.castLeft = 0
  other.hp = 1
  M.update(b, e, 0.01, () => {})
  a.ok(other.hp > 1)
  e.trait = 'caller'
  e.castLeft = 0
  M.update(b, e, 0.01)
  M.update(b, e, 10)
  a.equal(b.limit, b.baseCount + 2)
  e.trait = 'split'
  e.hp = 1
  B.trigger(b, 2)
  a.equal(b.limit, b.baseCount + 4)
  const bomber = b.foes.find((v) => !v.dead)
  bomber.trait = 'bomb'
  bomber.y = 350
  bomber.fuse = 0.001
  B.step(b, 1 / 120)
  a.ok(bomber.dead && b.report.loss.contact > 0)
})
test('五章首领半血只召唤一次，落雷打断蓄力，随后能重新施法', () => {
  for (let i = 0; i < 5; i++) {
    const s = R.fresh()
    s.cleared = i * 20 + 19
    const b = B.battle(s, () => 0.5)
    b.foes = []
    b.spawned = b.baseCount - 1
    b.waves = [b.waves.at(-1)]
    b.time = b.duration + 0.1
    B.step(b, 1 / 120)
    const king = b.foes[0]
    king.y = 75
    king.hp = king.max / 2
    king.next = 0
    b.aim = { x: 355, y: 446 }
    advance(b, 0.1)
    a.ok(king.enraged && king.windup > 0)
    a.equal(b.limit, b.baseCount + 2)
    B.trigger(b, 2)
    a.equal(b.report.breaks, 1)
    a.ok(b.report.bossHits.bolt > 0)
    a.match(require('../src/report').show(b.report), /对首领输出/)
    a.equal(king.windup, 0)
    a.equal(king.stun, 1)
    advance(b, 5.45)
    a.equal(b.limit, b.baseCount + 2)
    a.ok([king.dash > 0, b.report.loss.boss > 0, king.armor > 0, king.hp > king.max / 2, king.speed > 42][i])
  }
})
test('新章节开局三关有恢复期，第四关回归标准节奏', () => {
  for (const cleared of [20, 40, 60, 80]) {
    const factors = [0, 1, 2, 3].map((i) => {
      const s = R.fresh()
      s.cleared = cleared + i
      return (
        B.battle(s).scale /
        ((2.5 + 0.16 * s.cleared) * (1 + 0.041 * s.cleared) * (1 + 0.045 * i) * (1 + 0.035 * i))
      )
    })
    a.deepEqual(
      factors.map((x) => Math.round(x * 100)),
      [62, 76, 89, 100],
    )
  }
})
const W = require('../src/workshop')
test('装备跨战斗生效，品质有上限并兼容无工坊的旧存档', () => {
  const s = R.fresh(),
    p = B.stats(s)
  a.ok(R.validate(s))
  a.ok(!W.buy(s, 'blade'))
  s.gold = 50000
  for (const k of ['blade', 'armor', 'charm']) {
    for (let i = 0; i < 5; i++) a.ok(W.buy(s, k))
    a.ok(!W.buy(s, k))
  }
  const b = B.battle(s)
  a.ok(b.p.dmg > p.dmg && b.p.hp > p.hp && b.p.crit > p.crit)
  a.ok(R.validate(s))
  s.forge.blade = 6
  a.ok(!R.validate(s))
})
test('三系天赋要求前置二级，施法与防线减伤生效', () => {
  const s = R.fresh()
  s.gold = 10000
  for (const [first, next] of [
    ['fury', 'execute'],
    ['fort', 'bunker'],
    ['spark', 'thunder'],
  ]) {
    a.ok(W.buy(s, first))
    a.ok(!W.buy(s, next))
    a.ok(W.buy(s, first))
    a.ok(W.buy(s, next))
  }
  const b = B.battle(s)
  B.trigger(b, 2)
  a.equal(b.cd[2], 10)
  require('../src/report').strike(b, 100, 'siege')
  a.equal(b.report.loss.siege, 82)
  a.ok(b.p.element > 1 && b.p.execute > 0 && b.p.interval < B.stats(R.fresh()).interval)
})
test('城墙护盾吸收、反击、自动弩炮和定时修复', () => {
  const s = R.fresh()
  s.forge = { turret: 1, thorns: 1, repair: 1, ward: 1 }
  const b = B.battle(s)
  b.foes[0].y = 424
  B.step(b, 1 / 120)
  a.equal(b.shield, 45)
  a.equal(b.life, b.p.hp)
  a.ok(b.report.damage.wall > 0)
  b.foes[0].y = 70
  require('../src/report').strike(b, 100, 'contact')
  const before = b.life
  b.aim = { x: 355, y: 446 }
  advance(b, 5.1)
  a.ok(b.fireAt > 5 && b.life === before + 22)
})
test('六名守卫独立进化且锁定角色不可购买', () => {
  const s = R.fresh()
  s.gold = 99999
  a.ok(!W.buy(s, 'art1'))
  s.round = 2
  for (let i = 0; i < 6; i++) {
    s.hero = i
    const start = B.battle(s)
    a.equal(start.art, 0)
    for (let j = 0; j < 2; j++) a.ok(W.buy(s, 'art' + i))
    const b = B.battle(s)
    for (const v of [start, b]) {
      v.charge = 100
      v.life -= 50
      B.trigger(v, 3)
    }
    a.equal(b.special, start.special + 1)
    advance(b, 0.2)
    advance(start, 0.2)
    if (i === 0 || i === 3) a.ok(b.shots.length > start.shots.length)
    if (i === 2) a.ok(b.pulse < start.pulse)
    if (i === 4) a.ok(b.life > start.life)
    if (i === 5) a.ok(b.report.damage.hero > start.report.damage.hero)
  }
})
test('图鉴持久记录实际出现的怪物与已激活进化，不解锁未见首领', () => {
  const s = R.fresh()
  s.cleared = 2
  s.cards = { ice: 1, pierce: 1 }
  const b = B.battle(s, () => 0.5)
  b.aim = { x: 355, y: 446 }
  advance(b, 60)
  R.settle(s, b)
  a.ok(s.found.includes('0ice') && s.found.includes('medic'))
  a.ok(!s.found.includes('boss0'))
  a.ok(R.validate(s))
})
const T = require('../src/trials')
test('难度切换改变敌人生命，通关奖励按开战时难度锁定', () => {
  const s = R.fresh()
  const base = B.battle(s)
  a.ok(!T.chooseTier(s, 3))
  for (let i of [1, 2]) {
    T.chooseTier(s, i)
    const b = B.battle(s)
    a.ok(b.foes[0].hp > base.foes[0].hp)
    T.chooseTier(s, 0)
    b.state = 'won'
    a.equal(R.settle(s, b), Math.round((80 + b.stage) * T.tiers[i][2]))
    R.choose(s, s.pending.options[0])
  }
})
test('章节重玩有独立选卡、兵器和奖励，不改主线或重复发永久专精', () => {
  const s = R.fresh()
  a.equal(T.replay(s, 0), null)
  s.cleared = 21
  s.cards = { burn: 1 }
  for (let i = 0; i < 20; i++) {
    const b = T.replay(s, 0)
    a.equal(b.stage, i + 1)
    b.state = 'won'
    a.ok(T.settle(s, b) > 0)
    a.equal(T.settle(s, b), false)
    a.ok(R.validate(s))
    if (i < 19) {
      a.equal(T.replay(s, 0), null)
      a.ok(T.pick(s, 0, 0))
    }
  }
  a.deepEqual(s.cards, { burn: 1 })
  a.equal(s.cleared, 21)
  a.deepEqual(s.master, [0, 0, 0])
  a.equal(T.replay(s, 0).stage, 1)
})
test('每日同日同规则，首胜只领取一次，次日刷新且主线不变', () => {
  const D = require('../src/daily'),
    s = R.fresh()
  for (const [date, gold] of [
    [1, 300],
    [1, 0],
    [2, 300],
  ]) {
    const now = new Date(2026, 0, date),
      b = D.enter(s, now)
    a.deepEqual(b.foes, D.enter(s, now).foes)
    a.ok(Object.values(b.evo).some(Boolean))
    b.state = 'won'
    a.equal(T.settle(s, b), gold)
    a.equal(T.settle(s, b), false)
  }
  a.equal(s.gold, 600)
  a.equal(s.cleared, 0)
  a.deepEqual(s.cards, {})
})
test('无尽连续推进、五波首领、撤离结算和纪录不覆盖主线', () => {
  const s = R.fresh()
  s.round = 2
  s.levels = { power: 30, speed: 20 }
  s.auto = true
  const b = require('../src/endless').enter(s, () => 0.25)
  for (let i = 0; i < 150 * 120 && b.wave < 5; i++) B.step(b, 1 / 120)
  a.equal(b.wave, 5)
  a.equal(b.boss, R.bosses[0])
  a.ok(b.totalKills > 0)
  b.state = 'retired'
  a.ok(T.settle(s, b) > 0)
  a.equal(s.bestWave, 4)
  a.equal(s.cleared, 0)
  a.equal(T.settle(s, b), false)
  a.ok(R.validate(s))
})
const Rewards = require('../src/rewards')
test('离线从实际离开计时，跨重载领取、封顶、倒拨和重复触发', () => {
  const s = R.fresh()
  a.equal(Rewards.back(s), false)
  a.equal(Rewards.claim(s), false)
  Rewards.leave(s, 1000)
  Rewards.leave(s, 2000)
  const loaded = JSON.parse(JSON.stringify(s))
  Rewards.back(loaded, 61000)
  a.equal(Rewards.claim(loaded), 1)
  a.equal(Rewards.claim(loaded), false)
  Rewards.leave(s, 2000)
  Rewards.back(s, 500)
  a.equal(Rewards.claim(s), false)
  Rewards.leave(s, 1000)
  Rewards.back(s, 86401000)
  a.equal(Rewards.claim(s), 480)
  a.ok(R.validate(s))
})
test('八项成就按实际进度领取，一次领取跨周目保留', () => {
  const s = R.fresh()
  a.ok(!Rewards.unlock(s, 0))
  Object.assign(s, {
    cleared: 100,
    daily: 20261220,
    bestWave: 5,
    found: ['0ice', '1ice', '2ice'],
    forge: { blade: 3, charm: 3 },
  })
  Rewards.badges.forEach((_, i) => a.ok(Rewards.unlock(s, i)))
  R.nextRound(s)
  a.ok(R.validate(s))
  Rewards.badges.forEach((_, i) => a.ok(!Rewards.unlock(s, i)))
  a.equal(
    s.gold,
    Rewards.badges.reduce((t, v) => t + v[3], 0),
  )
})
test('进化目标按武器独立保存，只推荐缺少的卡，达成后可取消', () => {
  const E = require('../src/evolution'),
    s = R.fresh()
  E.track(s, 0)
  a.match(E.hint(s, 'burn'), /目标推荐/)
  s.weapon = 1
  E.track(s, 2)
  a.doesNotMatch(E.hint(s, 'burn'), /目标推荐/)
  s.weapon = 0
  s.cards = { burn: 1 }
  a.equal(E.hint(s, 'burn'), '')
  a.match(E.target(s), /爆破刀/)
  s.cards.blast = 1
  a.match(E.target(s), /已进化/)
  E.track(s, 0)
  a.equal(E.target(s), '')
  a.ok(R.validate(s))
})
test('已觉醒兵器重玩早期章节保留属性，每日试用按实际参战流派收录', () => {
  const s = R.fresh()
  s.cleared = 60
  s.weapon = 2
  const b = T.replay(s, 0)
  a.ok(b.p.advanced)
  const daily = require('../src/daily').enter(s)
  daily.state = 'lost'
  T.settle(s, daily)
  a.ok(s.found.includes('2' + Object.keys(daily.evo).find((k) => daily.evo[k])))
})
test('困难加快攻城，大师多一名红标敌人，标准节奏不变', () => {
  for (const tier of [0, 1, 2]) {
    const s = R.fresh()
    T.chooseTier(s, tier)
    const b = B.battle(s)
    b.time = b.waves.find((v) => v.count > 1).time
    b.waves = b.waves.filter((v) => v.time >= b.time)
    B.step(b, 1 / 120)
    const attackers = b.foes.filter((e) => e.siege > 0)
    a.equal(attackers.length, tier === 2 ? 2 : 1)
    a.ok(Math.abs(attackers[0].siege - (3.6 - 0.35 * tier)) < 0.01)
  }
})
test('攻速与永久暴击解锁暗影，旧伤害搭配仍可用', () => {
  const s = R.fresh()
  s.cards.speed = 1
  a.ok(!B.battle(s).evo.shadow)
  s.levels.crit = 1
  const b = B.battle(s, () => 0)
  a.ok(b.evo.shadow)
  advance(b, 1)
  a.ok(b.nextShadow > 0)
  const E = require('../src/evolution')
  E.track(s, 4)
  a.match(E.target(s), /已进化/)
  delete s.levels.crit
  s.cards.power = 1
  a.ok(B.battle(s).evo.shadow)
})
