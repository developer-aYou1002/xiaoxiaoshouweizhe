// 永久设施使用独立的等级表，旧存档缺少字段时按未建造处理。
const grades = ['未打造', '普通', '精良', '稀有', '史诗', '传说']
const tabs = { gear: '装备' }
const items = {
  blade: ['gear', '武器 · 焰纹刃', 5, 120, (n) => '武器伤害 +' + n * 6 + '%'],
  armor: ['gear', '防具 · 守望战甲', 5, 100, (n) => '防线生命 +' + n * 90],
  charm: ['gear', '饰品 · 星芒坠', 5, 110, (n) => '暴击率 +' + n * 2 + '%'],
}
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
  const status = n === max ? '已满级' : s.gold < cost ? '金币不足' : ''
  const label = (i) => (tab === 'gear' ? grades[i] : 'Lv.' + i)
  const detail = label(n) + ' · ' + desc(n) + (n < max ? '<br>↑ ' + label(n + 1) + ' · ' + desc(n + 1) : '')
  return { name, n, cost, status, detail, tab }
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
      const price = status === '已满级' ? status : '◆ ' + cost
      return btn(
        'forge-' + k,
        '<em>' + price + '</em>' + name + '<small>' + detail + '</small>',
        'row rank' + n,
        !!status,
      )
    })
    .join('')
  return '<div class="strip">' + nav + '</div><p>点击打造或升阶 · 自动装备，跨章节保留</p>' + list
}
module.exports = { level, valid, items, tabs, buy, page, offer }
