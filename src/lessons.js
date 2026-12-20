const route = [
  [0, '第一战', '松手自动攻击，按住拖动可集火。每次出战会锁定本章兵器。', 'start', '出发'],
  [
    1,
    '第一次强化',
    '点下方三个技能帮忙清场。首胜已开放工坊和挑战，奖励中心可以领取补给。',
    'rewards',
    '领取奖励',
  ],
  [2, '守卫绝技', '右下角头像满能后可释放。左下角可以切换为自动绝技。', 'hero', '查看守卫'],
  [3, '组建流派', '选定一条进化路线，战后选卡时留意带星号的推荐。', 'cards', '追踪进化'],
  [5, '永久成长', '失守也能积累金币。基础属性跨章保留，兵器和角色强化分别计算。', 'upgrade', '永久强化'],
  [10, '寒霜法师', '换人不会清空本章强化，用冻结阻止攻城倒计时。', 'hero', '更换守卫'],
  [15, '装备和天赋', '在工坊提升装备品质，再选择攻击、防御或元素天赋。', 'work', '进入工坊'],
  [20, '战斧与章节重玩', '新章节重新选定兵器，挑战大厅可以重玩已通关的章节。', 'weapon', '选择兵器'],
  [30, '每日挑战', '每日有指定强化和敌人变化，首胜获得额外金币。', 'trials', '前往挑战'],
  [40, '宝剑', '宽幅剑气能覆盖多名敌人，试试环绕兵器进化。', 'weapon', '选择兵器'],
  [60, '全兵器觉醒', '所有兵器伤害增加 25%，齐射数量加一。可尝试困难或大师。', 'trials', '选择难度'],
]
function current(s) {
  return route.findLast(([n]) => s.round > 1 || s.cleared >= n)
}
function page(s, btn) {
  const active = current(s)
  return [active, ...route.filter((x) => x !== active)]
    .map(
      ([n, title, desc, action, label], i) =>
        '<div class="row ' +
        (!i ? 'grade1' : '') +
        '"><em>' +
        (n ? '第 ' + n + ' 关后' : '出发前') +
        '</em>' +
        title +
        '<small>' +
        desc +
        '</small>' +
        (!i ? btn(action, label, 'lesson-go') : '') +
        '</div>',
    )
    .join('')
}
function tip(b) {
  if (b.mode || b.time > 12) return
  if (b.time < 4)
    return (
      b.event?.tip ||
      {
        1: '松手自动攻击 · 按住拖动集火',
        2: '先点疾射，再用冰封拖慢敌群',
        3: '右下头像满能后，点按释放绝技',
        6: '红标倒计时结束前，集火或冰封',
        11: '冰封会暂停敌人的攻城倒计时',
        20: '首领蓄力时，点落雷打断',
      }[b.stage]
    )
  if (b.stage === 2 && !b.report.casts[1] && b.time < 7) return '试试第二个按钮 · 冰封'
  if (b.stage === 3 && !b.auto && !b.report.casts[3] && b.charge === 100) return '绝技已就绪 · 点击右下角头像'
}
module.exports = { page, tip, current }
