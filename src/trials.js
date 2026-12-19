const tiers = [
  ['标准', 1, 1],
  ['困难', 1.35, 1.25],
  ['大师', 1.8, 1.55],
]
function tier(s) {
  return tiers[s.tier ?? 0]
}
function chooseTier(s, i) {
  if (!Number.isInteger(i) || !tiers[i] || s.pending) return false
  s.tier = i
  return true
}
function page(s, btn) {
  const nav = tiers.map(([name], i) => btn('tier-' + i, name, (s.tier ?? 0) === i ? 'selected' : '')).join('')
  const [, scale, reward] = tier(s)
  return (
    '<h2>出战难度</h2><div class="strip">' +
    nav +
    '</div><p>敌人生命 ×' +
    scale +
    '　胜利金币 ×' +
    reward +
    '</p><small>当前设置从下一场生效，失败不额外加成。</small>'
  )
}
module.exports = { tier, tiers, page, chooseTier }
