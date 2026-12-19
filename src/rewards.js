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
function page(s, btn) {
  return (
    '<h2>营地补给</h2><small>离线累计 ' +
    (s.away || 0) +
    ' 分钟 · 上限 8 小时<br>每分钟获得 ◆ ' +
    amount({ ...s, away: 1 }) +
    '，随战役进度提升。</small>' +
    btn('collect', '领取 ◆ ' + amount(s), 'row grade1', !amount(s))
  )
}
function valid(s) {
  return (
    [s.away, s.awaySince].every((n) => n === undefined || (Number.isSafeInteger(n) && n >= 0)) &&
    !(s.away > cap)
  )
}
module.exports = { leave, back, claim, amount, page, valid }
