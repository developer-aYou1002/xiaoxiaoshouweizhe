const R = require('./campaign')
const paths = [
  ['fire', 'burn', 'blast', ['烈焰飞刀', '熔岩战斧', '炎阳剑阵'], '命中留下燃烧区，持续灼烧附近敌人'],
  ['ice', 'ice', 'pierce', ['极寒飞刀', '霜牙巨斧', '冰晶剑气'], '穿透时爆发冰刺，冻结周围敌人'],
  ['storm', 'shock', 'split', ['雷霆飞刀', '风暴碎斧', '天雷剑影'], '分裂武器额外传导两次闪电'],
  ['orbit', 'multi', 'return', ['万刃归宗', '环星战斧', '万剑归宗阵'], '每六轮召出六柄环绕兵器，随后齐射'],
  [
    'shadow',
    'speed',
    'power',
    ['暗影飞刀', '暗影巨斧', '暗影飞剑'],
    '永久暴击率 1 级可替代伤害卡。暴击生成追踪影刃，冷却 0.6 秒',
  ],
]
function has(cards, k, crit) {
  return !!cards[k] || (k === 'power' && crit > 0)
}
function active(cards, crit = 0) {
  return Object.fromEntries(paths.map(([id, x, y]) => [id, !!cards[x] && has(cards, y, crit)]))
}
function track(s, i) {
  if (!Number.isInteger(i) || !paths[i]) return false
  s.goals ??= {}
  if (s.goals[s.weapon] === i) delete s.goals[s.weapon]
  else s.goals[s.weapon] = i
  return true
}
function valid(s) {
  return (
    s.goals === undefined ||
    (!!s.goals &&
      typeof s.goals === 'object' &&
      !Array.isArray(s.goals) &&
      Object.entries(s.goals).every(([w, i]) => /^[012]$/.test(w) && Number.isInteger(i) && !!paths[i]))
  )
}
function target(s) {
  const path = paths[s.goals?.[s.weapon]]
  if (!path) return ''
  const [, x, y, names] = path
  const missing = [x, y].filter((k) => !has(s.cards, k, s.levels.crit)).map((k) => R.cards[k][s.weapon])
  return (
    '<small class="recipe">目标 · ' +
    names[s.weapon] +
    '　' +
    (missing.length ? '还差 ' + missing.join('、') : '已进化') +
    '</small>'
  )
}
function book(s) {
  return paths
    .map(
      ([, x, y, names, desc], i) =>
        '<button data-do="track-' +
        i +
        '" class="row ' +
        (s.goals?.[s.weapon] === i
          ? 'grade2'
          : s.cards[x] && has(s.cards, y, s.levels.crit)
            ? 'grade1'
            : '') +
        '"><em>' +
        (s.goals?.[s.weapon] === i
          ? '★ 已追踪'
          : s.cards[x] && has(s.cards, y, s.levels.crit)
            ? '已进化'
            : '追踪') +
        '</em>' +
        names[s.weapon] +
        '<small>' +
        [x, y]
          .map((k) => (has(s.cards, k, s.levels.crit) ? '✓ ' : '○ ') + R.cards[k][s.weapon])
          .join(' ＋ ') +
        '<br>' +
        desc +
        '</small></button>',
    )
    .join('')
}
function hint(s, key) {
  return paths
    .filter(([, x, y]) => [x, y].includes(key) && !has(s.cards, key, s.levels.crit))
    .map(([id, x, y, names]) => {
      const other = key === x ? y : x
      return (
        '<small class="recipe">' +
        (paths[s.goals?.[s.weapon]]?.[0] === id ? '★ 目标推荐 · ' : '') +
        (has(s.cards, other, s.levels.crit) ? '✦ 本次进化' : '配合' + R.cards[other][s.weapon] + ' → ') +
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
module.exports = { track, target, valid, active, book, hint, ground, field, paths }
