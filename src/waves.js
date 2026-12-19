// 集中原有关卡预算内的敌人。首领单独登场，奖励和出怪总量都不变。
function waves(info) {
  const { n, limit, duration, local, boss } = info
  const groups = []
  const step = duration / (limit - 6)
  const size = Math.min(9, 4 + Math.floor(n / 8) + (local % 5 === 0 ? 1 : 0))
  const starts = new Set([0.25, 0.55, 0.82].map((ratio) => 6 + Math.floor((limit - 6) * ratio)))
  for (let id = 6; id < limit;) {
    const count = starts.has(id) ? Math.min(size, limit - id - (boss ? 1 : 0)) : 1
    const time = (id - 5 + Math.floor(count / 2)) * step
    groups.push({ time, count })
    id += count
  }
  return groups
}
module.exports = waves
