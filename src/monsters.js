// 特性独立于基础外形，两个渲染版本使用同一套规则。
const traits = {
  medic: ['治疗师', '每隔两秒治疗附近受伤的同伴', '＋', '#10775c'],
  split: ['分裂兽', '倒下后分裂为两只幼兽', '分', '#7b418e'],
  bomb: ['爆破手', '接近城墙后蓄力自爆，冰封可延缓', '爆', '#c13128'],
  caller: ['召唤师', '首次施法召唤两只幼兽', '召', '#3c4bbc'],
}
function trait(stage, id) {
  if (stage < 3 || id % 9 !== 3) return null
  return Object.keys(traits)[(Math.floor(id / 9) + stage - 3) % Math.min(4, stage - 2)]
}
function addPair(b, e) {
  for (const side of [-1, 1]) {
    const x = Math.max(24, Math.min(336, e.x + side * 26)),
      hp = Math.ceil(60 * b.scale)
    b.foes.push({
      id: b.limit++,
      x,
      base: x,
      y: Math.max(16, e.y - 16),
      kind: 'runner',
      child: true,
      boss: null,
      big: false,
      hp,
      max: hp,
      phase: b.rng(),
      speed: 64 * b.speedFactor,
      attack: 0,
      hit: 0,
      dead: 0,
      freeze: 0,
      chill: 0,
      burn: 0,
      venom: 0,
      dot: 0,
      stun: 0,
      siege: 0,
      next: Infinity,
    })
  }
}
function update(b, e, dt, fx, strike, die) {
  if (!e.trait || e.y < 15) return false
  e.castLeft -= dt
  if (e.trait === 'medic' && e.castLeft <= 0) {
    e.castLeft = 2
    for (const other of b.foes) {
      if (
        other === e ||
        other.dead ||
        other.hp >= other.max ||
        Math.hypot(other.x - e.x, other.y - e.y) > 118
      )
        continue
      other.hp = Math.min(other.max, other.hp + Math.ceil(other.max * 0.12))
      fx(b, 'heal', other)
    }
  }
  if (e.trait === 'caller' && e.castLeft <= 0) {
    e.castLeft = Infinity
    addPair(b, e)
  }
  if (e.trait === 'bomb' && e.y >= 350) {
    e.fuse = (e.fuse ?? 1.45) - dt
    if (e.fuse <= 0) {
      strike(b, 170 + b.chapter * 36, 'contact')
      fx(b, 'boom', e, { r: 96 })
      die(b, e)
    }
    return true
  }
  return false
}
module.exports = { traits, trait, addPair, update }
