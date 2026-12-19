// 本地存档只按离开和回到页面的时间差计息。不补发首次安装前的时间。
const cap = 480
function leave(s, now = Date.now()) {
  s.awaySince ??= now
}
function back(s, now = Date.now()) {
  if (!s.awaySince) return false
  const elapsed = Math.max(0, Math.floor((now - s.awaySince) / 60000))
  s.away = Math.min(cap, (s.away || 0) + elapsed)
  delete s.awaySince
  return true
}
function amount(s) {
  return (s.away || 0) * (1 + Math.floor(s.cleared / 20) + Math.min(5, s.round - 1))
}
function claim(s) {
  const n = amount(s)
  if (n <= 0) return false
  s.gold += n
  s.away = 0
  return n
}
const progress = (s) => (s.round - 1) * 100 + s.cleared
const badges = [
  ['初战告捷', '战役通关', 1, 100, progress],
  ['铁角克星', '战役通关', 20, 350, progress],
  ['剑锋出鞘', '战役通关', 40, 500, progress],
  ['王庭征服者', '战役通关', 100, 1200, progress],
  [
    '工坊匠师',
    '装备总品质',
    6,
    400,
    (s) => ['armor', 'blade', 'charm'].reduce((v, k) => v + (s.forge?.[k] || 0), 0),
  ],
  ['元素学者', '收集进化', 3, 300, (s) => s.found?.filter((k) => /^[012]/.test(k)).length || 0],
  ['日出巡守', '每日挑战获胜', 1, 150, (s) => (s.daily ? 1 : 0)],
  ['长夜守卫', '无尽最高波数', 5, 600, (s) => s.bestWave || 0],
]
function ready(s, i) {
  const entry = badges[i]
  return !!entry && !s.claimed?.includes(i) && entry[4](s) >= entry[2]
}
function unlock(s, i) {
  if (!Number.isInteger(i) || !ready(s, i)) return false
  s.claimed ??= []
  s.claimed.push(i)
  s.gold += badges[i][3]
  return true
}
function page(s, btn) {
  return (
    '<h2>营地补给</h2><small>离线累计 ' +
    (s.away || 0) +
    ' 分钟 · 上限 8 小时<br>每分钟获得 ◆ ' +
    amount({ ...s, away: 1 }) +
    '，随战役进度提升。</small>' +
    btn('collect', '领取 ◆ ' + amount(s), 'row grade1', !amount(s)) +
    '<h2>成就 · ' +
    (s.claimed?.length || 0) +
    ' / ' +
    badges.length +
    '</h2>' +
    badges
      .map(([title, desc, goal, gold, read], i) =>
        btn(
          'badge-' + i,
          '<em>' +
            (s.claimed?.includes(i) ? '已领取' : (ready(s, i) ? '领取 ' : '') + '◆ ' + gold) +
            '</em>' +
            title +
            '<small>' +
            desc +
            ' · ' +
            Math.min(goal, read(s)) +
            ' / ' +
            goal +
            '</small>',
          'row ' + (ready(s, i) ? 'grade2' : ''),
          !ready(s, i),
        ),
      )
      .join('')
  )
}
function valid(s) {
  return (
    [s.away, s.awaySince].every((n) => n === undefined || (Number.isSafeInteger(n) && n >= 0)) &&
    !(s.away > cap) &&
    (s.claimed === undefined ||
      (Array.isArray(s.claimed) &&
        new Set(s.claimed).size === s.claimed.length &&
        s.claimed.every((i) => Number.isInteger(i) && !!badges[i])))
  )
}
module.exports = { leave, back, claim, amount, page, valid, badges, ready, unlock }
