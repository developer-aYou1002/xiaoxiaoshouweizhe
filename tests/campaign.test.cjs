const test = require('node:test'),
  a = require('node:assert/strict'),
  r = require('../src/campaign')
const result = (s, state) => ({ ...r.begin(s), state, coins: 30, time: 40 })
test('失败保留，三选一、刷新与重复领取保护', () => {
  const s = r.fresh()
  a.equal(r.select(s, 1, 0), false)
  const b = result(s, 'won')
  a.equal(r.settle(s, b), 111)
  a.equal(r.settle(s, b), false)
  a.equal(r.begin(s), null)
  a.ok(r.reroll(s))
  a.ok(!r.reroll(s))
  const id = s.pending.options[0]
  a.ok(r.choose(s, id))
  a.ok(!r.choose(s, id))
  const failed = result(s, 'lost')
  a.equal(r.settle(s, failed), 70)
  a.equal(r.begin(s).stage, 2)
  a.equal(s.cards[id], 1)
  a.ok(r.buy(s, 'power'))
  a.equal(r.level(s, 'power'), 1)
})
test('五章、角色、武器及永久专精', () => {
  const s = r.fresh()
  for (let n = 1; n <= 100; n++) {
    const b = result(s, 'won')
    a.equal(b.stage, n)
    a.ok(r.settle(s, b))
    a.ok(r.validate(s))
    a.ok(r.choose(s, s.pending.options[0]))
    if (n % 20 === 0) a.deepEqual(s.cards, {})
    a.equal(r.unlocked(s, r.weapons, 1), n >= 20)
    a.equal(r.unlocked(s, r.weapons, 2), n >= 40)
    if (n === 20) {
      a.ok(r.select(s, 1, 1))
      r.begin(s)
      a.ok(!r.select(s, 0, 0))
    }
  }
  a.ok(r.heroes.every((_, i) => r.unlocked(s, r.heroes, i)))
  a.equal(s.master[0], 5)
  a.equal(r.begin(s), null)
  a.ok(r.nextRound(s))
  a.ok(r.select(s, 5, 2))
})
test('存档、选卡恢复、冲突与损坏回退', () => {
  const map = new Map(),
    db = { setItem: (k, v) => map.set(k, v), getItem: (k) => map.get(k) }
  const s = r.fresh()
  r.settle(s, result(s, 'won'))
  r.save(s, db)
  const old = r.load(db)
  a.deepEqual(old, s)
  r.choose(s, s.pending.options[0])
  r.save(s, db)
  a.throws(() => r.save(old, db))
  map.set([...map.keys()][0], '{')
  a.deepEqual(r.load(db), old)
})
