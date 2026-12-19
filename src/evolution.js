const R = require('./campaign')
const paths = [
  ['fire', 'burn', 'blast', ['烈焰飞刀', '熔岩战斧', '炎阳剑阵'], '命中留下燃烧区，持续灼烧附近敌人'],
  ['ice', 'ice', 'pierce', ['极寒飞刀', '霜牙巨斧', '冰晶剑气'], '穿透时爆发冰刺，冻结周围敌人'],
  ['storm', 'shock', 'split', ['雷霆飞刀', '风暴碎斧', '天雷剑影'], '分裂武器额外传导两次闪电'],
  ['orbit', 'multi', 'return', ['万刃归宗', '环星战斧', '万剑归宗阵'], '每六轮召出六柄环绕兵器，随后齐射'],
  ['shadow', 'speed', 'power', ['暗影飞刀', '暗影巨斧', '暗影飞剑'], '暴击后生成追踪影刃，冷却 0.6 秒'],
]
function active(cards) {
  return Object.fromEntries(paths.map(([id, x, y]) => [id, !!(cards[x] && cards[y])]))
}
function book(s) {
  return paths
    .map(
      ([, x, y, names, desc]) =>
        '<div class="row ' +
        (s.cards[x] && s.cards[y] ? 'grade2' : '') +
        '"><em>' +
        (s.cards[x] && s.cards[y] ? '已进化' : '待组合') +
        '</em>' +
        names[s.weapon] +
        '<small>' +
        [x, y].map((k) => (s.cards[k] ? '✓ ' : '○ ') + R.cards[k][s.weapon]).join(' ＋ ') +
        '<br>' +
        desc +
        '</small></div>',
    )
    .join('')
}
function hint(s, key) {
  return paths
    .filter(([, x, y]) => [x, y].includes(key) && !s.cards[key])
    .map(([, x, y, names]) => {
      const other = key === x ? y : x
      return (
        '<small class="recipe">' +
        (s.cards[other] ? '✦ 本次进化' : '配合' + R.cards[other][s.weapon] + ' → ') +
        names[s.weapon] +
        '</small>'
      )
    })
    .join('')
}
function ground(b, dt, hurt) {
  for (const pool of b.pools) {
    pool.left -= dt
    pool.tick -= dt
    if (pool.tick > 0) continue
    pool.tick = 0.4
    for (const e of b.foes)
      if (!e.dead && e.y >= 15 && Math.hypot(pool.x - e.x, pool.y - e.y) <= pool.radius) {
        if (pool.ice) e.freeze = Math.max(e.freeze, 0.45)
        hurt(b, e, b.p.dmg * (pool.ice ? 0.4 : 0.24))
      }
  }
  if (b.pools.length) b.pools = b.pools.filter((p) => p.left > 0)
}
function field(b, e, ice) {
  const key = ice ? 'nextIce' : 'nextFire'
  if (b[key] > b.time) return
  b[key] = b.time + (ice ? 1.2 : 0.55)
  b.pools.push({ x: e.x, y: e.y, ice, left: ice ? 0.36 : 1.8, radius: ice ? 60 : 47, tick: 0 })
}
module.exports = { active, book, hint, ground, field, paths }
