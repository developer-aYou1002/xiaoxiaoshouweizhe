const Evo = require('./evolution'),
  R = require('./campaign')
function today(s, now = new Date()) {
  const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate()
  let seed = day
  const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 4; i++) rng()
  const path = Evo.paths[Math.floor(rng() * Evo.paths.length)]
  const type = Math.floor(rng() * 3)
  const label = ['疾行 · 移速 +20%', '厚甲 · 生命 +25%', '重炮 · 攻城伤害 +40%'][type]
  const stage = R.chapter(s) * 20 + 1 + Math.floor(rng() * 4)
  return { day, rng, path, type, label, stage }
}
function enter(s, now) {
  if (s.pending) return null
  const { day, rng, path, type, label, stage } = today(s, now)
  const b = require('./battle').battle(
    { ...s, cleared: stage - 1, cards: { [path[1]]: 1, [path[2]]: 1 } },
    rng,
    { progress: s.cleared, speed: type === 0 ? 1.2 : 1, hp: type === 1 ? 1.25 : 1 },
  )
  b.mode = 'daily'
  b.day = day
  b.title = '每日 · ' + label
  if (type === 2) b.siegeDamage = Math.round(b.siegeDamage * 1.4)
  return b
}
function menu(s, btn) {
  const { day, path, label } = today(s)
  const prize = Math.round(300 * require('./trials').tier(s)[2])
  return btn(
    'daily',
    '<em>' +
      (s.daily >= day ? '今日已领' : '首胜 ◆ ' + prize) +
      '</em>每日挑战<small>' +
      label +
      '<br>免费体验 ' +
      path[3][s.weapon] +
      ' · 每日零点刷新</small>',
    'row grade2',
  )
}
function finish(s, b) {
  if (b.paid || b.mode !== 'daily' || !['won', 'lost'].includes(b.state)) return false
  b.paid = true
  require('./guide').remember(s, b)
  if (b.state !== 'won' || s.daily >= b.day) return 0
  s.daily = b.day
  const gold = Math.round(300 * b.bonus)
  s.gold += gold
  return gold
}
module.exports = { today, enter, menu, finish }
