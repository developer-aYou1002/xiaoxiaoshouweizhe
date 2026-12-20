const R = require('./campaign'),
  E = require('./evolution'),
  { traits } = require('./monsters')
const foes = {
  normal: ['尖耳兵', '靠近防线后持续攻击'],
  runner: ['快跑怪', '冲刺速度快，减速后优先解决'],
  guard: ['盾卫', '生命较高，适合集中火力'],
  elite: ['重甲精英', '撞墙伤害高，优先控制'],
  ...traits,
  ...Object.fromEntries(
    R.bosses.map((name, i) => [
      'boss' + i,
      [
        name,
        'Ⅰ · ' +
          ['冲锋 0.35 秒', '震地扣 96 点', '寒甲减伤 50%', '回复 6% 生命', '加速并短冲锋'][i] +
          '，蓄力 1.9 秒<br>Ⅱ · 半血召唤援军，蓄力缩至 1.3 秒' +
          (i === 1 ? '，震地提高至 156 点' : '') +
          '。落雷可打断',
      ],
    ]),
  ),
}
function remember(s, b) {
  const found = new Set(s.found)
  if (b?.seen) for (const id of b.seen) found.add(id)
  const cards = b?.evo ?? E.active(s.cards, s.levels.crit)
  for (const [id] of E.paths) if (cards[id]) found.add((b?.w ?? s.weapon) + id)
  s.found = [...found]
}
function page(s, tab, btn, img, heroes, arms, portrait, preview = false) {
  const nav = ['守卫', '兵器', '怪物', '进化']
    .map((title, i) => btn('guide-' + i, title, i === tab ? 'selected' : ''))
    .join('')
  let entries = []
  if (tab <= 1) {
    const list = tab ? R.weapons : R.heroes
    entries = list.map(([title, n, desc, skill], i) => [
      title,
      desc + (skill ? ' · ' + skill : ''),
      R.unlocked(s, list, i),
      img((tab ? arms : heroes)[i]),
      n + '关解锁',
    ])
  } else if (tab === 2) {
    entries = Object.entries(foes).map(([id, [title, desc, label]]) => [
      title,
      desc,
      s.found?.includes(id),
      img(portrait(id)) + (label ? '〔' + label + '〕' : ''),
      '未遭遇',
    ])
  } else {
    entries = R.weapons.flatMap((weapon, w) =>
      E.paths.map(([id, x, y, names, desc]) => [
        names[w],
        R.cards[x][w] + ' ＋ ' + R.cards[y][w] + '<br>' + desc,
        s.found?.includes(w + id),
        img(arms[w]),
        '未激活',
      ]),
    )
  }
  return (
    '<div class="strip">' +
    nav +
    '</div><p>已收集 ' +
    entries.filter((v) => v[2]).length +
    ' / ' +
    entries.length +
    '</p>' +
    (!tab && preview ? btn('preview-0', '六人动作试演', 'main') : '') +
    entries
      .map(
        ([name, desc, known, icon, missing]) =>
          '<div class="row ' +
          (known ? 'grade1' : 'unseen') +
          '">' +
          icon +
          '<em>' +
          (known ? '已收集' : missing) +
          '</em>' +
          name +
          '<small>' +
          desc +
          '</small></div>',
      )
      .join('')
  )
}
module.exports = { remember, page }
