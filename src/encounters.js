// 局部编号复用到每一章。敌人预算在排波前确定，不干扰召唤物计数。
const calendar = {
  4: ['金币运送', '击破携金币的敌人，额外获得金币'],
  5: ['精英小队', '精英更多，优先击退近身重甲'],
  8: ['怪物潮', '小怪成群出现，适合范围伤害'],
  10: ['先锋统领', '末波统领蓄力时用落雷打断'],
  13: ['守护水晶', '拦截中路敌人，防止水晶破碎'],
  15: ['限时生存', '防线坚持 60 秒即可获胜'],
  18: ['双王夹击', '两位守将同时出击，注意蓄力'],
}
function variant(local) {
  const item = calendar[local]
  return item ? { name: item[0], tip: item[1] } : null
}
function leader(b, id) {
  if (id === b.baseCount - 1 && b.boss) return { name: b.boss, style: b.chapter, hp: 1550 }
  if (!b.event) return
  if (b.local === 10 && id === b.baseCount - 1) return { name: '先锋统领', style: b.chapter, hp: 950 }
  if (b.local === 18 && id >= b.baseCount - 2) {
    const left = id === b.baseCount - 2
    return { name: left ? '破城将' : '熔火将', style: left ? 0 : 1, hp: 820, x: left ? 92 : 268 }
  }
}
function protect(b, e, fx) {
  if (!b.crystal || e.dead || e.struck || e.y < 360 || Math.abs(e.x - 180) > 65) return
  e.struck = true
  b.crystal = Math.max(0, b.crystal - (e.big ? 2 : 1))
  fx(b, 'wall', { x: 180, y: 383 }, { n: '水晶受损' })
}
module.exports = { variant, leader, protect }
