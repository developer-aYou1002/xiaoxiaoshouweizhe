const { create, strike } = require('./report')
const W = require('./workshop')
const Evo = require('./evolution')
const encounters = require('./encounters')
const mobs = require('./monsters')
const waves = require('./waves')
const R = require('./campaign')
const { sin, cos, min, max, PI, hypot } = Math
const distance = (a, b) => hypot(a.x - b.x, a.y - b.y)
const active = (e) => !e.dead && !e.entering && e.y >= 15
const clamp = (x, l, h) => min(h, max(l, x))
function stats(s) {
  const l = (id) => R.level(s, id),
    w = s.weapon,
    h = s.hero,
    c = s.cards,
    m = s.master
  // 前十五级收益不变，后续仍有成长，减少满级攻击与多重投掷相乘带来的碾压。
  const power = l('power')
  const advanced = s.cleared >= 60 || s.round > 1
  return {
    dmg: Math.round(
      [62, 111, 153][w] *
        (1 + 0.1 * min(15, power) + 0.08 * max(0, power - 15) + 0.05 * m[0]) *
        (1 + 0.09 * l('weapon')) *
        (1 + 0.08 * l('hero') + 0.085 * h) *
        (1 + 0.25 * (c.power || 0)) *
        (1 + 0.06 * W.level(s, 'blade')) *
        (advanced ? 1.25 : 1),
    ),
    hp: 1000 + 90 * W.level(s, 'armor') + 120 * l('hp'),
    crit: 0.1 + 0.02 * W.level(s, 'charm') + 0.02 * (l('crit') + m[2]) + (h === 3 ? 0.2 : 0),
    burst: 1.6 + 0.1 * l('burst'),
    interval:
      [0.405, 0.64, 0.54][w] /
      (1 +
        0.05 * W.level(s, 'fury') +
        0.05 * l('speed') +
        0.03 * m[1] +
        0.18 * (c.speed || 0) +
        (h === 0 ? 0.15 : 0)),
    count: [3, 2, 2][w] + (c.multi || 0) + Math.floor(l('weapon') / 5) + (advanced ? 1 : 0),
    cooldown: R.trialMode ? 0 : 15 * (1 - 0.03 * l('hero')),
    execute: W.level(s, 'execute') * 0.18,
    resist: W.level(s, 'fort') * 0.04,
    shelter: W.level(s, 'bunker') * 0.1,
    element: 1 + W.level(s, 'spark') * 0.08,
    boltTime: 11 - W.level(s, 'thunder'),
    advanced,
  }
}
function stageInfo(n) {
  const chapter = Math.floor((n - 1) / 20),
    local = ((n - 1) % 20) + 1
  return {
    n,
    chapter,
    local,
    title: R.chapters[chapter],
    boss: local === 20 ? R.bosses[chapter] : null,
    event: encounters.variant(local),
    limit: 45 + chapter * 5 + local + (local === 8 ? 22 : local === 5 ? -8 : local === 15 ? 18 : 0),
    duration: local === 15 ? 60 : 32 + (local % 5) + chapter + (local === 20 ? 2 : 0),
  }
}
// 全局成长对齐永久强化，章内成长随每章选卡重置。前六关逐步增加压力。
function enemyScale(info, round) {
  const stage = info.n - 1,
    level = info.local - 1
  const campaign = (1 + 0.16 * stage + (stage ? 0.3 : 0) + min(1.2, stage * 0.25)) * (1 + 0.041 * stage)
  const chapter = (1 + 0.045 * level) * (1 + 0.035 * level)
  // 换章后卡组清空，前三关让玩家重新组建流派。
  const grace = info.chapter > 0 ? ([0.62, 0.76, 0.89][level] ?? 1) : 1
  return campaign * chapter * grace * (1 + 0.55 * (round - 1))
}
function battle(s, rng = Math.random, mod = {}) {
  const ticket = R.begin(s)
  if (!ticket) return null
  const info = stageInfo(ticket.stage),
    p = stats(mod.progress === undefined ? s : { ...s, cleared: mod.progress })
  if (mod.endless) {
    info.event = null
    info.limit = 46
    info.duration = 17
  }
  const b = {
    ...ticket,
    ...info,
    crystal: info.event && info.local === 13 ? 6 : null,
    survival: info.event && info.local === 15,
    p,
    rng,
    h: s.hero,
    w: s.weapon,
    c: { ...s.cards },
    auto: s.auto,
    state: 'play',
    time: 0,
    art: W.level(s, 'art' + s.hero),
    life: p.hp,
    shield: 100 * W.level(s, 'ward'),
    turret: W.level(s, 'turret'),
    thorns: W.level(s, 'thorns'),
    repair: W.level(s, 'repair'),
    fireAt: 2,
    repairAt: 5,
    coins: 0,
    kills: 0,
    spawned: 0,
    waves: waves(info),
    baseCount: info.limit,
    shots: [],
    foes: [],
    fx: [],
    aim: null,
    facing: 1,
    target: null,
    cast: 0,
    volley: 0,
    cd: [0, 0, 0, 0],
    rapid: 0,
    frost: 0,
    special: 0,
    charge: R.trialMode ? 100 : 0,
    pulse: 0,
    tier: s.tier ?? 0,
    relief: s.tier ? 0 : Math.floor((s.setbacks || 0) / 2),
    speedFactor: (mod.speed ?? 1) * (1 + 0.08 * (s.tier ?? 0)),
    scale: (mod.hp ?? 1) * enemyScale(info, s.round) * require('./trials').tier(s)[1],
    bonus: require('./trials').tier(s)[2],
    evo: Evo.active(s.cards, s.levels.crit),
    pools: [],
    nextShadow: 0,
    seen: new Set(),
    report: create(),
    siegeHits: 0,
    siegeDamage: 185 + info.chapter * 68 + (info.local % 5 === 0 ? 45 : 0),
  }
  for (let i = 0; i < 6; i++) spawn(b, 54 + Math.floor(i / 3) * 54)
  return b
}
function spawn(b, y, lane) {
  const id = b.spawned++,
    leader = encounters.leader(b, id),
    boss = leader?.name ?? null
  const big = !!boss || (b.event && b.local === 5 ? id % 4 === 3 : id % 12 === 7)
  const kind = big
    ? 'elite'
    : ['normal', 'runner', 'normal', 'guard', 'normal', 'runner', 'normal'][(id + b.stage) % 7]
  const x =
    leader?.x ?? lane ?? (y > 0 ? [72, 180, 287, 115, 226, 321][id] : 40 + ((id * 101 + b.stage * 37) % 280))
  const hp = Math.ceil(
    b.scale *
      (b.event && b.local === 8 ? 0.59 : 1) *
      (boss ? leader.hp : big ? 426 : kind === 'guard' ? 187 : kind === 'runner' ? 94 : 127),
  )
  const enemy = {
    id,
    // 试装可永久维持全场控制，屏外增援必须先进入可见、可攻击区。
    entering: R.trialMode && (b.h === 1 || b.h === 4) && y < 0,
    x,
    base: x,
    y,
    kind,
    trait: big ? null : mobs.trait(b.stage, id),
    castLeft: 1.4,
    boss,
    style: leader?.style,
    bounty: b.event && b.local === 4 && id % 3 === 0,
    big,
    hp,
    max: hp,
    phase: b.rng(),
    hit: 0,
    dead: 0,
    speed: ((boss ? 34 : big ? 32 : kind === 'runner' ? 68 : 39) + b.chapter * 2) * b.speedFactor,
    attack: 0,
    freeze: 0,
    chill: 0,
    burn: 0,
    venom: 0,
    dot: 0,
    stun: 0,
    next: boss ? b.time + 1.55 : Infinity,
    siege: 0,
  }
  b.seen.add(boss && !b.event ? 'boss' + b.chapter : kind)
  if (enemy.trait) b.seen.add(enemy.trait)
  b.foes.push(enemy)
  return enemy
}
function fx(b, type, e, extra = {}) {
  if (b.fx.length < 210) b.fx.push({ type, x: e.x, y: e.y, t: 0, ...extra })
}
function hurt(b, e, damage, crit = false, source = 'effect') {
  if (e.dead) return
  const n = Math.max(1, Math.round(damage * (source === 'effect' ? b.p.element : 1)))
  if (e.cover && (source === 'bolt' || source === 'hero')) e.cover = false
  if (e.boss) {
    b.report.bossHits ??= {}
    b.report.bossHits[source] = (b.report.bossHits[source] || 0) + min(n, e.hp)
  }
  b.report.damage[source] += min(n, e.hp)
  e.hp -= n
  e.hit = 0.19
  fx(b, 'hit', e, { n, crit })
  if (e.hp > 0) return
  die(b, e)
}
function die(b, e) {
  if (e.trait === 'split') mobs.addPair(b, e)
  e.dead = 0.001
  b.kills++
  b.coins += e.bounty ? 9 : e.boss ? 120 : e.big ? 15 : 3
  b.charge = min(100, b.charge + (e.big ? 18 : 6))
}
function splash(b, e, r, d) {
  for (const v of b.foes) if (active(v) && distance(v, e) <= r) hurt(b, v, d)
  fx(b, 'boom', e, { r })
}
function lightning(b, e, damage, length) {
  let src = e
  const seen = new Set([e.id])
  for (let i = 0; i < length; i++) {
    const dest = b.foes
      .filter((v) => active(v) && !seen.has(v.id))
      .sort((x, y) => distance(x, src) - distance(y, src))[0]
    if (!dest) break
    seen.add(dest.id)
    fx(b, 'arc', src, { endX: dest.x, endY: dest.y })
    hurt(b, dest, damage)
    src = dest
  }
}
function trigger(b, i) {
  if (b.state !== 'play' || !(i >= 0 && i < 4) || b.cd[i] > 0) return false
  if (i === 3) {
    if (b.charge < 100) return false
    if (!R.trialMode) b.charge = 0
    b.special = [5, 5, 4, 7, 6, 6][b.h] + (b.art ? 1 : 0)
    b.pulse = 0
  }
  b.report.casts[i]++
  b.cd[i] = [9, 13, b.p.boltTime, b.p.cooldown][i]
  if (i === 0) b.rapid = 3.8
  if (i === 1) {
    b.frost = 3.1
    for (const e of b.foes) e.cover = false
  }
  if (i === 2)
    for (const e of b.foes
      .filter(active)
      .sort((a, z) => Number(!!z.windup) - Number(!!a.windup) || z.y - a.y)
      .slice(0, 7)) {
      fx(b, 'bolt', e)
      if (e.windup) {
        b.report.breaks = (b.report.breaks || 0) + 1
        e.windup = 0
        e.next = b.time + 4
        e.stun = 1
        fx(b, 'interrupt', e)
      }
      hurt(b, e, b.p.dmg * 3.5, true, 'bolt')
    }
  fx(b, 'skill', { x: 180, y: 400 }, { i })
  return true
}
function skills(b, dt) {
  b.cd = b.cd.map((v) => max(0, v - dt))
  b.rapid -= dt
  b.frost -= dt
  b.special -= dt
  b.pulse -= dt
  b.charge = min(100, b.charge + dt * 5)
  // 试装手动可立即重放，自动模式等本次效果结束，避免每个模拟步重复触发。
  if (b.auto && (!R.trialMode || b.special <= 0) && b.foes.some(active)) trigger(b, 3)
  if (b.special <= 0 || b.pulse > 0) return
  const h = b.h
  b.pulse = h === 2 && b.art < 2 ? 1 : 0.5
  if (h === 4 && b.art === 2) b.life = min(b.p.hp, b.life + 12)
  for (const e of b.foes.filter(active)) {
    if (h === 2) {
      fx(b, 'bolt', e)
      hurt(b, e, b.p.dmg * 1.8, true, 'hero')
    }
    if (h === 4 || h === 5) hurt(b, e, b.p.dmg * (h === 5 && b.art === 2 ? 1.32 : 0.66), false, 'hero')
  }
}
function advance(b, e, dt) {
  if (e.dead) {
    e.dead += dt
    return
  }
  e.hit -= dt
  e.freeze -= dt
  e.chill -= dt
  e.stun -= dt
  e.burn -= dt
  e.venom -= dt
  e.dot -= dt
  if (e.dot <= 0 && (e.burn > 0 || e.venom > 0)) {
    e.dot = 0.42
    hurt(b, e, b.p.dmg * ((e.burn > 0 ? 0.28 * (b.c.burn || 1) : 0) + (e.venom > 0 ? 0.44 : 0)))
    if (e.dead) return
  }
  if (b.special > 0 && b.h === 5 && active(e)) {
    e.x += (180 - e.x) * dt * 2
    e.y += (206 - e.y) * dt * 2
    return
  }
  if (e.entering && e.y >= 86) e.entering = false
  if (
    !e.entering &&
    (b.frost > 0 || e.freeze > 0 || e.stun > 0 || (b.special > 0 && (b.h === 1 || b.h === 4)))
  )
    return
  if (mobs.update(b, e, dt, fx, strike, die)) return
  if (e.siege > 0 && (e.siege -= dt) <= 0) {
    e.cover = false
    b.siegeHits++
    const n = b.siegeDamage
    strike(b, n, 'siege')
    fx(b, 'arc', e, { endX: e.x, endY: 451 })
    fx(b, 'wall', { x: e.x, y: 451 }, { n })
  }
  if (e.boss && active(e)) {
    const style = e.style ?? b.chapter
    if (!e.enraged && e.hp <= e.max * 0.5) {
      e.enraged = true
      mobs.addPair(b, e)
      e.next = Math.min(e.next, b.time + 0.4)
      fx(b, 'rage', e)
    }
    if (!e.windup && b.time >= e.next) e.windup = e.enraged ? 1.3 : 1.9
    if (e.windup && (e.windup -= dt) <= 0) {
      e.windup = 0
      e.next = b.time + (e.enraged ? 2.1 : 3.1)
      if (style === 0) e.dash = 0.35
      if (style === 1) strike(b, e.enraged ? 156 : 96, 'boss')
      if (style === 2) e.armor = 1.8
      if (style === 3) e.hp = min(e.max, e.hp + 0.06 * e.max)
      if (style === 4) {
        e.speed += 9
        e.dash = 0.2
      }
      fx(b, 'boom', e, { r: 49 })
    }
  }
  e.dash = max(0, (e.dash || 0) - dt)
  e.armor = max(0, (e.armor || 0) - dt)
  const move = min(424 - e.y, dt * (e.speed + (e.dash ? 245 : 0)) * (e.chill > 0 ? 0.6 : 1))
  e.phase += move / (e.big ? 22 : 17)
  e.y += move
  e.x += (e.base + sin(e.phase * 0.78) * (e.kind === 'runner' ? 20 : 7) - e.x) * min(1, dt * 6)
  if (e.y >= 424 && (e.attack -= dt) <= 0) {
    const n = (e.boss ? 210 : e.big ? 112 : 55) + 5 * b.chapter
    strike(b, n, e.boss ? 'boss' : 'contact')
    if (b.thorns) hurt(b, e, b.p.dmg * 0.55 * b.thorns, false, 'wall')
    e.attack = 0.95
    fx(b, 'wall', { x: e.x, y: 451 }, { n })
  }
}
function target(b) {
  const pool = b.foes.filter(active)
  return pool.sort((a, z) => (b.aim ? distance(a, b.aim) - distance(z, b.aim) : z.y - a.y))[0]
}
function fire(b, x, y, a, damage, fragment = false) {
  if (b.shots.length >= 260) return null
  const speed = [460, 335, 510][b.w]
  const shot = {
    x,
    y,
    a,
    dx: sin(a) * speed,
    dy: -cos(a) * speed,
    age: 0,
    damage,
    fragment,
    hits: new Set(),
    remaining: (b.w === 0 ? 1 : b.w === 1 ? 4 : 6) + 2 * (b.c.pierce || 0),
    bounces: b.c.bounce || 0,
    back: false,
  }
  b.shots.push(shot)
  return shot
}
function volley(b) {
  const q = b.aim || target(b)
  if (!q) return
  b.volley++
  const flame = b.h === 0 && b.special > 0
  const n = b.p.count + (flame ? (b.art === 2 ? 4 : 2) : 0) + (b.h === 0 && b.volley % 5 === 0 ? 1 : 0)
  const origins = [180 + b.facing * 17]
  if (b.h === 3 && b.special > 0) origins.push(...(b.art === 2 ? [56, 118, 242, 304] : [97, 263]))
  for (const x of origins) {
    const a = Math.atan2(q.x - x, max(12, 447 - q.y))
    for (let i = 0; i < n; i++) {
      const offset = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (b.aim ? 0.063 : 0.15)
      fire(b, x, 447, a + offset, b.p.dmg * (x === origins[0] ? 1 : 0.7))
    }
  }
  if (b.evo.orbit && b.volley % 6 === 0) {
    for (let i = 0; i < 6; i++) {
      const shot = fire(b, 180, 430, (i * PI) / 3, b.p.dmg * 0.8, true)
      if (shot) shot.orbit = true
    }
  }
  if (b.c.nova && b.volley % 5 === 0) {
    for (let i = 0; i < 16; i++) fire(b, 180, 437, (i - 7.5) * 0.195, b.p.dmg)
  }
  fx(b, 'throw', { x: 180, y: 447 })
}
function impact(b, p, e) {
  const { c, h, w } = b
  p.hits.add(e.id)
  p.remaining--
  const frozen = b.frost > 0 || e.freeze > 0 || (h === 1 && b.special > 0)
  const crit = b.rng() < b.p.crit
  let dmg = p.damage * (crit ? b.p.burst : 1)
  if (frozen && h === 1 && b.special > 0 && b.art === 2) dmg *= 3
  else if (frozen) dmg *= (h === 1 && b.special > 0) || (crit && c.ice) ? 2 : 1
  if (h === 5) dmg *= 1 + 0.018 * min(b.kills, 50)
  if (!p.fragment && e.hp < e.max * 0.3) dmg *= 1 + b.p.execute
  // 金盾可被集火、冻结或绝技破除，故意留给主动操作一个窗口。
  if (e.cover) {
    if (frozen || b.special > 0 || b.rapid > 0 || (b.aim && distance(e, b.aim) < 52)) e.cover = false
    else dmg *= 0.35
  }
  if (e.armor > 0) dmg *= 0.5
  if (w === 1 && p.back && c.return) dmg *= 2
  hurt(b, e, dmg, crit, p.fragment ? 'effect' : 'weapon')
  if (c.ice || h === 1) e.chill = 2
  if (c.ice && b.rng() < 0.17 * c.ice) e.freeze = 1.3
  if (c.burn || (h === 0 && b.special > 0)) e.burn = 2
  if (h === 4) e.venom = 3
  if (w === 1) {
    e.y = max(15, e.y - (e.big ? 1 : 6))
    if (c.vortex) e.stun = 0.75
  }
  if (b.evo.fire) Evo.field(b, e, false)
  if (b.evo.ice) Evo.field(b, e, true)
  if (b.evo.storm && p.fragment) lightning(b, e, dmg * 0.4, 2)
  if (b.evo.shadow && crit && !p.fragment && b.nextShadow <= b.time) {
    b.nextShadow = b.time + 0.6
    const shot = fire(b, p.x, p.y, p.a, b.p.dmg, true)
    if (shot) shot.shadow = true
  }
  if (c.blast) splash(b, e, 43 + 7 * c.blast, dmg * 0.36)
  if (c.shock || (h === 2 && b.rng() < 0.3) || (w === 2 && c.vortex))
    lightning(b, e, dmg * 0.5, 1 + (c.shock || 1))
  if (c.split && !p.fragment)
    for (const side of [-1, 1]) {
      const child = fire(b, p.x, p.y, p.a + side * 0.52, p.damage * (0.36 + 0.14 * c.split), true)
      child?.hits.add(e.id)
    }
}
function travel(b, p, dt) {
  p.age += dt
  if (p.orbit && p.age < 0.65) {
    const a = p.a + p.age * 7
    p.x = 180 + 40 * cos(a)
    p.y = 422 + 33 * sin(a)
    return
  }
  if ((p.orbit || p.shadow) && !p.back) {
    const q = b.target
    if (q) {
      p.a = Math.atan2(q.x - p.x, p.y - q.y)
      p.dx = sin(p.a) * 480
      p.dy = -cos(p.a) * 480
      p.orbit = false
    } else if (p.orbit) return
  }
  p.x += p.dx * dt
  p.y += p.dy * dt
  const side = p.x <= 0 || p.x >= 360
  if (side && p.bounces > 0) {
    p.bounces--
    p.dx *= -1
    p.x = clamp(p.x, 1, 359)
    p.hits.clear()
  } else if (side || p.y < 5 || p.y > 467 || p.remaining <= 0) {
    if (p.back || !(b.w === 1 || b.c.return)) {
      p.used = true
      return
    }
    p.back = true
    p.hits.clear()
    p.remaining = 8
    p.x = clamp(p.x, 1, 359)
    p.y = clamp(p.y, 6, 445)
    p.a = Math.atan2(180 - p.x, p.y - 460)
    p.dx = sin(p.a) * 463
    p.dy = -cos(p.a) * 463
  }
  for (const e of b.foes) {
    if (!active(e) || p.hits.has(e.id) || distance(e, p) > (e.big ? 28 : 16) + [0, 8, 18][b.w]) continue
    impact(b, p, e)
    if (b.w === 0 && b.c.vortex) p.remaining = 1
    if (p.remaining <= 0) break
  }
}
function deployWave(b) {
  const wave = b.waves[0]
  if (wave && b.time >= wave.time) {
    b.waves.shift()
    if (b.event && b.local === 18 && b.spawned === b.baseCount - 2) {
      b.waves.length = 0
      spawn(b, 15)
      spawn(b, 15)
    } else if (wave.count === 1) spawn(b, -24)
    else {
      for (let i = 0; i < wave.count; i++) {
        const row = Math.floor(i / 5)
        const count = Math.min(5, wave.count - row * 5)
        const enemy = spawn(b, 113 - row * 57, 180 + ((i % 5) - (count - 1) / 2) * 66)
        if (i === 0 || (b.stage >= 5 && i === 4) || (b.tier === 2 && i === 2)) {
          enemy.siege = (b.local <= 3 ? 3.6 : 2.6) - 0.35 * b.tier
          const aid = b.mode ? 0 : b.relief
          enemy.siege += aid * 0.6
          const pressure = b.local <= 3 || aid ? 0 : [0, 0.16, 0.32, 0.5, 0.69][b.chapter]
          if (pressure && i === 0) enemy.cover = true
          enemy.hp = enemy.max = Math.round(enemy.max * (1.6 + pressure * 2))
          enemy.siege -= pressure * 0.45
        }
      }
    }
  }
}
function defend(b) {
  if (b.repair && b.time >= b.repairAt) {
    b.repairAt += 5
    if (b.life < b.p.hp) {
      b.life = min(b.p.hp, b.life + 22 * b.repair)
      fx(b, 'heal', { x: 180, y: 490 })
    }
  }
  if (b.turret && b.time >= b.fireAt) {
    const enemy = target(b)
    if (!enemy) return
    b.fireAt = b.time + 2
    const x = enemy.x < 180 ? 35 : 325
    fx(b, 'turret', { x, y: 450 }, { endX: enemy.x, endY: enemy.y })
    hurt(b, enemy, b.p.dmg * 0.8 * b.turret, false, 'wall')
  }
}
function step(b, dt) {
  if (b.state !== 'play') return
  b.time += dt
  deployWave(b)
  defend(b)
  Evo.ground(b, dt, hurt)
  skills(b, dt)
  for (const e of b.foes) {
    advance(b, e, dt)
    if (b.crystal) encounters.protect(b, e, fx)
  }
  b.foes = b.foes.filter((e) => e.dead < 0.44)
  b.target = target(b)
  const q = b.aim || b.target
  if (q || b.cast) {
    if (!b.cast && q) b.facing = q.x >= 180 ? 1 : -1
    const previous = b.cast
    b.cast += (dt / b.p.interval) * (b.rapid > 0 ? 2.4 : 1) * (b.h === 0 && b.special > 0 ? 2 : 1)
    if (previous < 0.375 && b.cast >= 0.375) volley(b)
    if (b.cast >= 1) {
      b.cast %= 1
      if (!q) b.cast = 0
      else b.facing = q.x >= 180 ? 1 : -1
    }
  }
  // 分裂弹从下一次物理步开始移动，避免同一次遍历连锁生成。
  const count = b.shots.length
  for (let i = 0; i < count; i++) travel(b, b.shots[i], dt)
  b.shots = b.shots.filter((p) => !p.used && p.age < 3)
  for (const f of b.fx) f.t += dt
  b.fx = b.fx.filter((f) => f.t < 0.44)
  if (!b.life || b.crystal === 0) b.state = 'lost'
  else if (b.survival) {
    if (b.time >= 60 - 1e-8) b.state = 'won'
  } else if (b.kills === b.limit && !b.foes.length) {
    if (b.mode === 'endless') require('./endless').next(b, spawn)
    else b.state = 'won'
  }
}
module.exports = { stats, stageInfo, battle, trigger, step }
