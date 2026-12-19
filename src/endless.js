const R = require('./campaign')
function enter(s, rng) {
  if (s.pending) return null
  const b = require('./battle').battle({ ...s, cleared: R.chapter(s) * 20, cards: { ...s.cards } }, rng, {
    endless: true,
    progress: s.cleared,
  })
  b.mode = 'endless'
  b.wave = 1
  b.totalKills = 0
  b.title = '无尽守卫'
  return b
}
function next(b, spawn) {
  b.totalKills += b.kills
  b.wave++
  b.scale *= 1.24
  b.speedFactor = Math.min(2, b.speedFactor + 0.045)
  b.siegeDamage = Math.round(b.siegeDamage * 1.08)
  b.life = Math.min(b.p.hp, b.life + Math.floor(b.p.hp * 0.1))
  b.chapter = Math.floor((b.wave - 1) / 5) % 5
  b.boss = b.wave % 5 === 0 ? R.bosses[b.chapter] : null
  b.limit = b.baseCount
  b.spawned = b.kills = 0
  b.shots = []
  b.pools = []
  b.cast = 0
  b.waves = require('./waves')(b).map((w) => ({ ...w, time: w.time + b.time }))
  for (let i = 0; i < 6; i++) spawn(b, 54 + Math.floor(i / 3) * 54)
}
function finish(s, b) {
  if (b.paid || b.mode !== 'endless' || !['lost', 'retired'].includes(b.state)) return false
  b.paid = true
  require('./guide').remember(s, b)
  s.bestWave = Math.max(s.bestWave ?? 0, b.wave - 1)
  const gold = Math.round(b.coins * 0.25 * b.bonus)
  s.gold += gold
  return gold
}
function menu(s, btn) {
  return btn(
    'endless',
    '<em>最高 ' +
      (s.bestWave || 0) +
      ' 波</em>无尽守卫<small>沿用本章强化，每波恢复 10%，每五波遭遇首领。暂停可撤离，结算 25% 金币。</small>',
    'row grade1',
  )
}
module.exports = { enter, next, finish, menu }
