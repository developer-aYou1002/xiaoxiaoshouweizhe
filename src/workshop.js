// 永久设施使用独立的等级表，旧存档缺少字段时按未建造处理。
const grades = ['未打造', '普通', '精良', '稀有', '史诗', '传说']
const tabs = { gear: '装备', talent: '天赋', wall: '城墙', art: '绝技' }
const items = {
  turret: ['wall', '城垛弩炮', 4, 160, (n) => '每 2 秒自动攻击，造成 ' + n * 80 + '% 攻击伤害'],
  thorns: ['wall', '尖刺围栏', 4, 100, (n) => '受近身冲击时反击 ' + n * 55 + '% 攻击伤害'],
  ward: ['wall', '晨光屏障', 4, 120, (n) => '开局获得 ' + n * 100 + ' 点护盾'],
  repair: ['wall', '修缮站', 4, 130, (n) => '每 5 秒恢复 ' + n * 22 + ' 点生命'],
  fury: ['talent', '攻击 · 连发', 3, 100, (n) => '射速 +' + n * 5 + '%'],
  execute: ['talent', '↳ 斩杀', 2, 220, (n) => '目标生命低于 30% 时直击增伤 ' + n * 18 + '%', 'fury'],
  fort: ['talent', '防御 · 铁壁', 3, 100, (n) => '防线减伤 ' + n * 4 + '%'],
  bunker: ['talent', '↳ 庇护', 2, 220, (n) => '远程攻城额外减伤 ' + n * 10 + '%', 'fort'],
  spark: ['talent', '元素 · 共鸣', 3, 100, (n) => '元素与联动增伤 ' + n * 8 + '%'],
  thunder: ['talent', '↳ 雷鸣', 2, 220, (n) => '落雷冷却缩短 ' + n + ' 秒', 'spark'],
  blade: ['gear', '武器 · 焰纹刃', 5, 120, (n) => '武器伤害 +' + n * 6 + '%'],
  armor: ['gear', '防具 · 守望战甲', 5, 100, (n) => '防线生命 +' + n * 90],
  charm: ['gear', '饰品 · 星芒坠', 5, 110, (n) => '暴击率 +' + n * 2 + '%'],
}
const skills = [
  '额外投射物 +2',
  '冻结时伤害变为三倍',
  '风暴频率翻倍',
  '分身由两名增至四名',
  '每次脉冲修复 12 点防线',
  '黑洞脉冲伤害翻倍',
]
skills.forEach((text, i) => {
  items['art' + i] = [
    'art',
    ['焰潮', '霜裂', '连雷', '千影', '春生', '湮灭'][i],
    2,
    240,
    (n) => ['基础绝技', '持续时间 +1 秒', '延时并强化 · ' + text][n],
  ]
})
const level = (s, k) => s.forge?.[k] ?? 0
function valid(s) {
  if (s.forge === undefined) return true
  return (
    !!s.forge &&
    typeof s.forge === 'object' &&
    !Array.isArray(s.forge) &&
    Object.entries(s.forge).every(
      ([k, v]) => Object.hasOwn(items, k) && Number.isInteger(v) && v >= 0 && v <= items[k][2],
    )
  )
}
function offer(s, k) {
  const [tab, name, max, base, desc] = items[k],
    n = level(s, k),
    cost = base * (1 + n) ** 2
  const need = items[k][5]
  const R = require('./campaign')
  const hero = tab === 'art' ? R.heroes[Number(k.slice(3))] : null
  const status =
    hero && s.round === 1 && s.cleared < hero[1]
      ? hero[1] + '关解锁'
      : need && level(s, need) < 2
        ? items[need][1].split(' · ')[1] + ' 2级解锁'
        : n === max
          ? '已满级'
          : s.gold < cost
            ? '金币不足'
            : ''
  const label = (i) => (tab === 'gear' ? grades[i] : 'Lv.' + i)
  const detail = label(n) + ' · ' + desc(n) + (n < max ? '<br>↑ ' + label(n + 1) + ' · ' + desc(n + 1) : '')
  return {
    name: hero ? hero[0] + ' · ' + name : name,
    n,
    cost,
    status,
    detail: hero && !n ? detail + '<br>终阶 · ' + skills[Number(k.slice(3))] : detail,
    tab,
  }
}
function buy(s, k) {
  if (!Object.hasOwn(items, k) || s.pending) return false
  const { n, cost, status } = offer(s, k)
  if (status) return false
  s.gold -= cost
  s.forge ??= {}
  s.forge[k] = n + 1
  return true
}
function page(s, tab, btn) {
  const nav = Object.entries(tabs)
    .map(([id, name]) => btn('work-' + id, name, id === tab ? 'selected' : ''))
    .join('')
  const list = Object.keys(items)
    .filter((k) => items[k][0] === tab)
    .map((k) => {
      const { n, name, cost, status, detail } = offer(s, k)
      const price = status && status !== '金币不足' ? status : '◆ ' + cost
      return btn(
        'forge-' + k,
        require('./insignia')(k) +
          '<span class="option"><em>' +
          price +
          '</em>' +
          name +
          '<small>' +
          detail +
          '</small>' +
          (tab === 'gear'
            ? '<span class="gems" aria-label="品质 ' +
              n +
              ' 级">' +
              '◆'.repeat(n) +
              '◇'.repeat(5 - n) +
              '</span>'
            : '') +
          '</span>',
        'row item rank' + n,
        !!status,
      )
    })
    .join('')
  return '<div class="strip">' + nav + '</div><p>点击打造或升阶 · 自动装备，跨章节保留</p>' + list
}
module.exports = { level, valid, items, tabs, buy, page, offer }
