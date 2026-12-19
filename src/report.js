const damage = { wall: '城防设施', weapon: '武器直击', effect: '元素与联动', bolt: '落雷', hero: '绝技直伤' }
const loss = { siege: '远程攻城', contact: '近身撞墙', boss: '首领攻击' }
const sum = (values) => Object.values(values).reduce((a, v) => a + v, 0)
function create() {
  const empty = (labels) => Object.fromEntries(Object.keys(labels).map((k) => [k, 0]))
  return { damage: empty(damage), loss: empty(loss), casts: [0, 0, 0, 0] }
}
function valid(report) {
  return (
    !!report &&
    (report.breaks === undefined || (Number.isSafeInteger(report.breaks) && report.breaks >= 0)) &&
    (report.bossHits === undefined ||
      (!!report.bossHits &&
        typeof report.bossHits === 'object' &&
        Object.entries(report.bossHits).every(
          ([k, v]) => Object.hasOwn(damage, k) && Number.isSafeInteger(v) && v >= 0,
        ))) &&
    Object.entries(create()).every(([key, group]) =>
      Object.keys(group).every(
        (id) =>
          (id === 'wall' && report[key]?.[id] === undefined) ||
          (Number.isSafeInteger(report[key]?.[id]) && report[key][id] >= 0),
      ),
    )
  )
}
function strike(b, n, key) {
  const amount = Math.round(n * (1 - b.p.resist - (key === 'siege' ? b.p.shelter : 0)))
  const absorbed = Math.min(b.shield, amount)
  b.shield -= absorbed
  const taken = Math.min(b.life, amount - absorbed)
  b.report.loss[key] += taken
  b.life -= taken
}
function show(r) {
  if (!valid(r)) return ''
  function bars(names, values) {
    const total = sum(values) || 1
    return Object.entries(names)
      .filter(([id]) => values[id])
      .map(([id, name]) => {
        const pct = Math.round((values[id] * 100) / total)
        return (
          '<div class="meter"><span>' +
          name +
          '</span><progress max="' +
          total +
          '" value="' +
          values[id] +
          '"></progress><span>' +
          values[id] +
          ' · ' +
          pct +
          '%</span></div>'
        )
      })
      .join('')
  }
  return (
    '<details class="report"><summary>战报　输出 ' +
    sum(r.damage) +
    ' · 防线受损 ' +
    sum(r.loss) +
    '</summary>' +
    bars(damage, r.damage) +
    '<small>释放次数　' +
    ['疾射', '冰封', '落雷', '绝技'].map((name, i) => name + ' ' + r.casts[i]).join(' · ') +
    '<br>增益期间的武器伤害计入武器直击。</small>' +
    bars(loss, r.loss) +
    (r.bossHits
      ? '<p>对首领输出 ' +
        sum(r.bossHits) +
        ' · 打断 ' +
        (r.breaks || 0) +
        ' 次</p>' +
        bars(damage, r.bossHits)
      : '') +
    '</details>'
  )
}
module.exports = { create, valid, strike, show }
