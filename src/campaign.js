// 存档只记录稳定编号，展示文字可以独立调整。
const chapters = ['青风营地', '赤霞峡谷', '寒星雪原', '翡翠幽林', '永夜王庭']
const bosses = ['铁角酋长', '熔岩领主', '霜甲巨人', '荆棘王', '永夜魔君']
const weapons = [
  ['飞刀', 0, '高速扇射，适合分裂和连锁'],
  ['战斧', 20, '旋转往返，贯穿并震退敌群'],
  ['宝剑', 40, '宽幅剑气，横扫多名敌人'],
]
const heroes = [
  ['赤焰游侠', 0, '攻速提高 15%，每五次齐射追加一枚', '狂暴连射', '持续 5 秒，双倍攻速，额外两枚并灼烧'],
  ['寒霜法师', 10, '命中减速 40%', '极寒领域', '全场冻结 5 秒，冻结目标承受双倍伤害'],
  ['雷霆骑士', 30, '命中有 30% 概率触发连锁闪电', '雷霆风暴', '连续四次轰击全场'],
  ['暗影刺客', 50, '暴击率提高 20%', '幻影双生', '召唤两名分身协助攻击 7 秒'],
  ['森林精灵', 70, '命中附加持续毒伤', '荆棘领域', '缠绕并持续伤害全场敌人 6 秒'],
  ['深渊领主', 90, '每次击杀增加本关攻击，最多叠加 50 次', '深渊黑洞', '牵引敌人并持续造成范围伤害 6 秒'],
]
// 试装页使用独立的内存战役，解锁表同时用于图鉴、地图和通关提示。
const trialMode = typeof RANGER_DEMO !== 'undefined' && RANGER_DEMO
if (trialMode) {
  for (const item of [...heroes, ...weapons]) item[1] = 0
}
function weaponLocked(s) {
  return !trialMode && s.locked
}
const upgrades = {
  power: ['基础攻击', '前15级每级 +10%，之后每级 +8%', 30],
  speed: ['攻击速度', '每级 +5%', 20],
  crit: ['暴击率', '每级 +2%', 20],
  burst: ['暴击伤害', '每级 +10%', 20],
  hp: ['防线生命', '每级 +120', 30],
  gold: ['金币收益', '每级 +6%', 15],
  luck: ['幸运', '提高稀有和史诗强化出现率', 10],
  refresh: ['刷新机会', '每次选卡额外刷新一次', 3],
  hero: [
    '角色修炼',
    trialMode ? '当前角色伤害 +8%，试装绝技无冷却' : '当前角色伤害 +8%，技能冷却缩短 3%',
    10,
  ],
  weapon: ['武器精锻', '当前武器伤害 +9%，每五级增加一枚', 10],
}
const cards = {
  multi: ['多重投掷', '旋斧齐发', '并行剑气', '每轮额外发射一枚', 0, 4],
  speed: ['极速投掷', '疾风战斧', '疾风剑诀', '攻速 +18%', 0, 4],
  power: ['锋利刀尖', '重刃', '剑心', '伤害 +25%', 0, 6],
  pierce: ['透骨', '破甲', '破阵', '额外穿透两个敌人', 1, 3],
  split: ['分裂飞刀', '碎刃', '剑影', '命中后分裂出两枚小型武器', 1, 2],
  burn: ['烈焰飞刀', '熔岩斧', '炎阳剑', '造成持续灼烧', 0, 3],
  ice: ['霜刃', '冰封斧', '寒星剑', '减速并概率冻结，冰冻时暴击加倍', 1, 3],
  shock: ['雷链', '雷锤', '奔雷剑', '命中触发连锁闪电，升级延长链条', 2, 3],
  blast: ['爆破刀', '爆裂斧', '爆炎剑', '命中造成范围爆炸', 2, 3],
  return: ['回收飞刀', '回旋切割', '飞剑归宗', '回程再次杀伤，战斧回程伤害翻倍', 2, 1],
  bounce: ['折射', '跳斧', '折光', '触碰侧墙弹射一次', 1, 2],
  nova: ['万刃齐发', '风暴斧阵', '万剑归宗', '每五次齐射追加环形攻击', 2, 1],
  vortex: ['无尽回旋', '地裂重击', '天雷剑阵', '飞刀无限穿透，战斧震晕，宝剑引雷', 2, 1],
}
const master = ['锋芒 · 永久伤害 +5%', '迅捷 · 永久攻速 +3%', '洞察 · 永久暴击 +2%']
function fresh() {
  return {
    version: 1,
    learning: !trialMode,
    cleared: 0,
    gold: 0,
    hero: 0,
    weapon: 0,
    locked: false,
    levels: {},
    cards: {},
    master: [0, 0, 0],
    pending: null,
    auto: false,
    muted: true,
    round: 1,
    rev: 0,
  }
}
function chapter(s) {
  return Math.floor(Math.min(s.cleared, 99) / 20)
}
function unlocked(s, list, i) {
  return !!list[i] && (s.round > 1 || s.cleared >= list[i][1])
}
function select(s, h, w) {
  if (
    s.pending ||
    s.cleared === 100 ||
    !unlocked(s, heroes, h) ||
    !unlocked(s, weapons, w) ||
    (weaponLocked(s) && s.weapon !== w)
  )
    return false
  s.hero = h
  s.weapon = w
  return true
}
function key(s, id) {
  return id === 'hero' ? id + s.hero : id === 'weapon' ? id + s.weapon : id
}
function level(s, id) {
  return s.levels[key(s, id)] || 0
}
function price(s, id) {
  return Math.round((id === 'refresh' ? 250 : 55) * (1 + level(s, id) * 0.52) ** 1.65)
}
function buy(s, id) {
  if (!Object.hasOwn(upgrades, id) || level(s, id) >= upgrades[id][2] || s.gold < price(s, id)) return false
  s.gold -= price(s, id)
  s.levels[key(s, id)] = level(s, id) + 1
  return true
}
function draw(s, rng) {
  const pool = Object.keys(cards).filter((id) => (s.cards[id] || 0) < cards[id][5])
  const result = []
  while (result.length < 3) {
    const weights = pool.map(
      (id) => [10, 5 + level(s, 'luck') * 0.4, 2 + level(s, 'luck') * 0.55][cards[id][4]],
    )
    let n = rng() * weights.reduce((a, b) => a + b)
    let idx = weights.findIndex((v) => (n -= v) < 0)
    result.push(pool.splice(idx, 1)[0])
  }
  return result
}
function begin(s) {
  if (s.pending || s.cleared >= 100) return null
  s.locked = true
  return { stage: s.cleared + 1, paid: false }
}
// 同一场战斗只结算一次。赢下章节末关时赠送永久专精，避免选完立即清空奖励。
function settle(s, b, rng = Math.random) {
  if (!b || b.paid || !['won', 'lost'].includes(b.state) || s.pending || b.stage !== s.cleared + 1)
    return false
  b.paid = true
  const win = b.state === 'won'
  const coins = Math.round(
    (b.coins + (win ? 80 + b.stage : Math.min(45, Math.floor(b.time)))) *
      (1 + 0.06 * level(s, 'gold')) *
      (win ? (b.bonus ?? 1) : 1),
  )
  require('./guide').remember(s, b)
  if (b.report) s.report = b.report
  s.gold += coins
  if (win) delete s.setbacks
  else if (!s.tier) s.setbacks = Math.min(4, (s.setbacks || 0) + 1)
  if (win) {
    s.cleared++
    const end = s.cleared % 20 === 0
    s.pending = { options: end ? [0, 1, 2] : draw(s, rng), left: end ? 0 : 1 + level(s, 'refresh'), coins }
  }
  return coins
}
function reroll(s, rng = Math.random) {
  if (!s.pending?.left) return false
  s.pending.left--
  s.pending.options = draw(s, rng)
  return true
}
function choose(s, id) {
  if (!s.pending?.options.includes(id)) return false
  if (s.cleared % 20 === 0) {
    s.master[id]++
    s.locked = false
    s.cards = {}
  } else s.cards[id] = (s.cards[id] || 0) + 1
  require('./guide').remember(s)
  s.pending = null
  return true
}
function nextRound(s) {
  if (s.cleared !== 100 || s.pending) return false
  s.round++
  s.cleared = 0
  return true
}
function validate(s) {
  const count = (n) => Number.isSafeInteger(n) && n >= 0
  if (
    !s ||
    s.version !== 1 ||
    (s.learning !== undefined && typeof s.learning !== 'boolean') ||
    ![s.gold, s.cleared, s.round, s.rev, s.hero, s.weapon].every(count) ||
    (s.setbacks !== undefined && (!count(s.setbacks) || s.setbacks > 4)) ||
    !s.round ||
    s.cleared > 100
  )
    return false
  if (
    !unlocked(s, weapons, s.weapon) ||
    !unlocked(s, heroes, s.hero) ||
    ![s.locked, s.auto, s.muted].every((x) => typeof x === 'boolean')
  )
    return false
  if (!Array.isArray(s.master) || s.master.length !== 3 || !s.master.every(count)) return false
  if (Array.isArray(s.cards) || Array.isArray(s.levels)) return false
  if (!s.cards || !s.levels || typeof s.cards !== 'object' || typeof s.levels !== 'object') return false
  for (const [k, n] of Object.entries(s.cards))
    if (!count(n) || !Object.hasOwn(cards, k) || n > cards[k][5]) return false
  for (const [k, n] of Object.entries(s.levels)) {
    const base = k.replace(/[0-9]+$/, '')
    if (!count(n) || !Object.hasOwn(upgrades, base) || n > upgrades[base][2]) return false
  }
  if (!require('./trials').valid(s)) return false
  if (s.tier !== undefined && ![0, 1, 2].includes(s.tier)) return false
  if (!require('./rewards').valid(s)) return false
  if (!require('./evolution').valid(s)) return false
  if (!require('./workshop').valid(s)) return false
  if (s.found !== undefined && (!Array.isArray(s.found) || s.found.some((x) => typeof x !== 'string')))
    return false
  if (s.report !== undefined && !require('./report').valid(s.report)) return false
  if (s.pending === null) return true
  const { left, options, coins } = s.pending
  if (
    !s.cleared ||
    !count(left) ||
    !count(coins) ||
    !Array.isArray(options) ||
    options.length !== 3 ||
    new Set(options).size !== 3
  )
    return false
  return options.every((x) =>
    s.cleared % 20 === 0 ? [0, 1, 2].includes(x) : typeof x === 'string' && Object.hasOwn(cards, x),
  )
}
const slot = 'little-guards-v1'
function inspect(storage) {
  let damaged = false
  for (const name of [slot, slot + '-backup']) {
    const raw = storage.getItem(name)
    if (raw == null) continue
    try {
      const data = JSON.parse(raw)
      if (validate(data)) return { state: data, recovered: name !== slot }
    } catch {}
    damaged = true
  }
  return { state: fresh(), damaged }
}
function load(storage) {
  return inspect(storage).state
}
// 仅在明确确认导入时使用。原始坏档先完整隔离，若空间不足则不动主记录。
function restore(s, storage) {
  if (!inspect(storage).damaged) return save(s, storage)
  if (!validate(s) || s.rev !== 0) throw Error('无法恢复')
  const raw = [slot, slot + '-backup'].map((key) => storage.getItem(key))
  storage.setItem(slot + '-damaged-' + Date.now(), JSON.stringify(raw))
  storage.setItem(slot, JSON.stringify({ ...s, rev: 1 }))
  s.rev = 1
}
function save(s, storage) {
  if (!validate(s)) throw Error('进度异常，已停止写入')
  const { state: current, damaged } = inspect(storage)
  if (damaged) throw Error('存档异常，已保留原数据')
  if (current.rev !== s.rev) throw Error('其他窗口已更新进度，请刷新')
  if (s.rev) storage.setItem(slot + '-backup', JSON.stringify(current))
  storage.setItem(slot, JSON.stringify({ ...s, rev: s.rev + 1 }))
  s.rev++
}
module.exports = {
  chapters,
  bosses,
  weapons,
  heroes,
  upgrades,
  cards,
  master,
  fresh,
  chapter,
  unlocked,
  weaponLocked,
  trialMode,
  select,
  level,
  price,
  buy,
  begin,
  settle,
  draw,
  reroll,
  choose,
  nextRound,
  validate,
  inspect,
  restore,
  load,
  save,
}
