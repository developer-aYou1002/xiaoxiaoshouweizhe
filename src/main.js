const insignia = require('./insignia')
const lessons = require('./lessons')
const icon = require('./icons')
const Rewards = require('./rewards')
const Endless = require('./endless')
const Daily = require('./daily')
const Trials = require('./trials')
const W = require('./workshop')
const Evo = require('./evolution')
const report = require('./report').show
const R = require('./campaign'),
  B = require('./battle')
const $ = (q) => document.querySelector(q),
  canvas = $('canvas'),
  ui = $('article')
let s,
  view,
  b,
  paused = false,
  damagedStorage,
  storage
function warn(message) {
  $('aside').textContent = message
}
function save() {
  if (!storage) return
  try {
    R.save(s, storage)
  } catch (err) {
    warn('未保存 · ' + err.message)
    storage = null
  }
}
const meter = require('./performance')()
let phoneCheck, beforeCheck
const music = require('./audio')()
const heroes = [],
  arms = []
const img = (src) => '<img alt="" src="' + src + '">'
const btn = (action, body, cls = '', disabled = false) =>
  `<button data-do="${action}" class="${cls}" ${disabled ? 'disabled' : ''}>${body}</button>`
const sound = () => btn('sound', s.muted ? '音效关' : '音效开', 'small')
const coins = () => `<strong>◆ ${s.gold}</strong>`
const stats = (p = B.stats(s)) => {
  return `<div class="stats">攻击 ${p.dmg} × ${p.count}　每秒 ${(1 / p.interval).toFixed(1)} 轮　暴击 ${Math.round(Math.min(1, p.crit) * 100)}%<br>防线 ${p.hp}　暴伤 ${Math.round(p.burst * 100)}%${p.advanced ? '　武器已觉醒' : ''}</div>`
}
function panel(title, body, footer = btn('camp', '返回营地', 'main')) {
  ui.className = 'dim'
  ui.innerHTML = `<section><header>${title} ${coins()}</header><div class="list">${body}</div>${footer}</section>`
}
let idleRequest
function showGuard() {
  cancelAnimationFrame(idleRequest)
  view.lobby(s.hero)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const start = performance.now()
  let previous = 0
  function animate(now) {
    if (!ui.classList.contains('home')) return
    const k = Math.floor((Math.max(0, now - start) * 15) / 1000) % 48
    if (previous !== k) view.lobby(s.hero, k)
    previous = k
    idleRequest = requestAnimationFrame(animate)
  }
  idleRequest = requestAnimationFrame(animate)
}
function firstBattle() {
  return !RANGER_DEMO && s.learning && !s.cleared && s.round === 1
}
function camp() {
  music.scene(0)
  b = null
  paused = false
  view.terrain(R.chapter(s))
  if (s.pending) return reward()
  if (s.cleared === 100)
    return panel(
      '王庭已破',
      `<h2>第 ${s.round} 周目通关</h2><p>五章百关已全部守住。开启下一周目，敌人生命提高，保留金币、全部解锁和永久强化。</p>${stats()}`,
      btn('rewards', '领取成就') + btn('trials', '挑战大厅') + btn('next', '开启下一周目', 'main'),
    )
  const info = B.stageInfo(s.cleared + 1)
  ui.className = 'home'
  showGuard()
  const count = Object.values(s.cards).reduce((a, v) => a + v, 0)
  const ready = Object.keys(R.upgrades).some(
    (id) => R.level(s, id) < R.upgrades[id][2] && R.price(s, id) <= s.gold,
  )
  const tip = RANGER_DEMO
    ? '试装 · 回营自由换人换兵器，刷新重置'
    : info.chapter > 0 && info.local <= 3
      ? '换章缓冲 · 敌人生命 −' +
        [38, 24, 11][info.local - 1] +
        '% · ' +
        (s.locked ? '强化保留' : '出战锁定兵器')
      : s.locked
        ? '失败保留本章强化 · 回营可换人'
        : '首次出战后，本章武器锁定'
  const tools = [
    ['hero', img(heroes[s.hero]), R.heroes[s.hero][0]],
    ['weapon', img(arms[s.weapon]), R.weapons[s.weapon][0] + (R.weaponLocked(s) ? ' · 已定' : '')],
    ['upgrade', '<i class="boost">⇈</i>', '永久强化' + (ready ? '<sup>!</sup>' : '')],
    ['cards', '<i class="deck">✦</i>', '本章强化' + (count ? '<sup>' + count + '</sup>' : '')],
  ]
  ui.innerHTML = `<nav>${coins()}<span>第 ${s.round} 周目</span>${sound()}</nav>
  <h1>小小守卫者</h1>
  ${!RANGER_DEMO ? btn('lesson', '✦ ' + (s.learning && s.round === 1 ? '指引 · ' + lessons.current(s)[1] : '守卫手册') + ' ›', 'lesson') : ''}
  ${btn('work', icon('work') + '工坊', 'shortcut')}
  ${btn('guide-0', icon('guide') + '图鉴', 'shortcut guide')}
  ${btn('trials', icon('trials') + '挑战', 'shortcut trials')}
  ${btn('rewards', icon('rewards') + '奖励' + (Rewards.amount(s) || Rewards.badges.some((_, i) => Rewards.ready(s, i)) ? '<sup>!</sup>' : ''), 'shortcut rewards')}
  <div class="dock">
  ${btn('map', `<span>第 ${info.chapter + 1} 章 · ${info.title}</span><small>已过 ${info.local - 1}/20</small><b>地图 ›</b>`, 'map')}
  ${btn('start', `${s.locked ? '继续' : '挑战'}第 ${info.n} 关${info.boss ? ' · ' + info.boss : info.event ? ' · ' + info.event.name : '　▶'}`, 'main')}
  <small>${s.tier ? Trials.tier(s)[0] + ' · ' : ''}${info.event?.tip || tip}</small>
  <div class="tools">${tools.map(([key, icon, label]) => btn(key, icon + '<span>' + label + '</span>')).join('')}</div>
  </div>`
}
function map(index = R.chapter(s)) {
  const current = R.chapter(s)
  const start = index * 20,
    end = start + 20
  const done = Math.min(20, Math.max(0, s.cleared - start))
  const available = index === current
  const unlocks = [...R.heroes, ...R.weapons, ['全武器觉醒', 60]]
    .filter(([, n]) => s.round === 1 && n > Math.max(start, s.cleared) && n <= end)
    .sort((a, b) => a[1] - b[1])
  const next = unlocks[0]
  const reward = next ? `第 ${next[1]} 关解锁${next[0]}` : '章末可选永久专精'
  view.lobby()
  ui.className = 'world'
  ui.innerHTML = `<section>
   <header>${btn('camp', '‹ 营地', 'small')}<span>远征地图</span><small>已过 ${s.cleared} 关</small></header>
   ${R.chapters
     .map((name, i) => {
       const state = i === current ? '当前' : i < current ? '已通过' : '未解锁'
       return btn(
         'region-' + i,
         `<b>${i + 1}</b><span>${name}<small>${i * 20 + 1}–${i * 20 + 20} 关 · ${state}</small></span>`,
         'pin ' + (i === index ? 'chosen ' : '') + (i === current ? 'here' : ''),
       )
     })
     .join('')}
   <footer><div><b>${R.chapters[index]} · 已过 ${done}/20</b><small>${R.bosses[index]} · ${['冲锋', '震地', '寒甲', '再生', '狂暴'][index]}</small></div>
   <div class="track"><span style="width:${done * 5}%"></span></div>
   <div><small>${index > current ? `通过第 ${start} 关开放` : done === 20 ? '本章已通关' : reward}</small>${available ? btn('start', `挑战第 ${s.cleared + 1} 关`, 'main') : btn('region-' + current, '回到当前章节')}</div>
   </footer></section>`
}
function roster(type) {
  const hero = type === 'hero',
    items = hero ? R.heroes : R.weapons
  panel(
    hero ? '选择守卫' : '选择兵器',
    items
      .map(([name, n, desc, skill, effect], i) => {
        const active = i === s[type],
          locked = !R.unlocked(s, items, i)
        return btn(
          type + '-' + i,
          `${img((hero ? heroes : arms)[i])}<em>${active ? '出战中' : locked ? n + ' 关后' : !hero && R.weaponLocked(s) ? '下章可换' : '选择'}</em><b>${name}</b><small>${desc}</small>${hero ? `<small><b>${skill}</b> · ${effect}</small>` : ''}`,
          'row ' + (active ? 'selected' : ''),
          active || locked || (!hero && R.weaponLocked(s)),
        )
      })
      .join(''),
  )
}
function upgrades() {
  const top = ui.querySelector('.list')?.scrollTop || 0
  panel(
    '永久强化',
    stats() +
      '<p>' +
      R.heroes[s.hero][0] +
      '　/　' +
      R.weapons[s.weapon][0] +
      '</p>' +
      Object.entries(R.upgrades)
        .map(([id, [name, desc, max]]) => {
          const v = R.level(s, id),
            cost = R.price(s, id)
          return btn(
            'buy-' + id,
            `<em>${v === max ? '已满级' : '◆ ' + cost + ' ＋'}</em>${name}　${v}/${max}<small>${desc}</small>`,
            'row',
            v === max || s.gold < cost,
          )
        })
        .join(''),
  )
  ui.querySelector('.list').scrollTop = top
}
function rewards() {
  const top = ui.querySelector('.list')?.scrollTop || 0
  panel('奖励中心', Rewards.page(s, btn))
  ui.querySelector('.list').scrollTop = top
}
function trials() {
  if (firstBattle())
    return panel(
      '挑战大厅',
      '<h2>首胜后开放</h2><p>每日挑战、无尽守卫和难度选择将在通过第一关后开放。章节重玩需要先通关对应章节。</p>',
    )
  panel(
    '挑战大厅',
    Trials.page(s, btn) + Daily.menu(s, btn) + Endless.menu(s, btn) + Trials.replayMenu(s, btn),
  )
}
function workshop(tab = 'gear', scroll = 0) {
  if (firstBattle())
    return panel(
      '守卫工坊',
      '<h2>首胜后开放</h2><p>通过第一关后可以锻造装备、学习天赋、修筑城防和升级守卫绝技。</p>',
    )
  panel('守卫工坊', stats() + W.page(s, tab, btn))
  ui.classList.add('smith')
  ui.querySelector('.list').scrollTop = scroll
}
function cards() {
  panel(
    '强化一览',
    stats() +
      report(s.report) +
      '<p>永久专精</p>' +
      R.master.map((desc, i) => `<div>${desc} × ${s.master[i]}</div>`).join('') +
      '<p>武器进化 · 每组各选一张即可激活</p>' +
      Evo.target(s) +
      Evo.book(s) +
      '<p>本章武器强化</p>' +
      (Object.entries(s.cards)
        .map(
          ([id, n]) =>
            `<div class="row">${R.cards[id][s.weapon]} × ${n}<small>${R.cards[id][3]}</small></div>`,
        )
        .join('') || '通过下一关即可选择强化'),
  )
}
function reward() {
  const p = s.pending,
    end = s.cleared % 20 === 0
  const unlock =
    s.round === 1
      ? [...R.heroes, ...R.weapons, ['武器觉醒', 60]].filter((a) => a[1] === s.cleared).map((a) => a[0])
      : []
  if (s.learning && s.round === 1 && s.cleared === 1 && !RANGER_DEMO) unlock.push('守卫工坊', '挑战大厅')
  const portraits = [...heroes, ...arms]
  const art = [...R.heroes, ...R.weapons].findIndex((a) => unlock.includes(a[0]))
  const reveal = unlock.length
    ? '<div class="reveal">' +
      (art >= 0 ? img(portraits[art]) : '✦') +
      '<b>已解锁</b>' +
      unlock.join(' · ') +
      '</div>'
    : ''
  panel(
    '第 ' + s.cleared + ' 关胜利',
    reveal +
      report(s.report) +
      `<div class="loot"><span>获得 ◆ ${p.coins}</span></div>${s.learning && s.cleared === 1 ? '<small>选一项带入下一关，失守后强化仍保留。</small>' : ''}<h2>${end ? '永久专精' : R.weapons[s.weapon][0] + '强化'} · 三选一</h2>` +
      (end ? '' : Evo.target(s)) +
      p.options
        .map((id, i) => {
          const a = R.cards[id]
          return btn(
            'pick-' + i,
            insignia(end ? ['blade', 'speed', 'nova'][id] : id) +
              '<span class="option">' +
              (end
                ? R.master[id]
                : `<em>${['普通', '稀有', '史诗'][a[4]]} · Lv.${(s.cards[id] || 0) + 1}</em>${a[s.weapon]}<small>${a[3]}</small>${Evo.hint(s, id)}`) +
              '</span>',
            'row card grade' + (end ? 2 : a[4]),
          )
        })
        .join('') +
      (end ? '<p>本章完成，清空章内强化。永久专精跨章生效。</p>' : ''),
    end ? '' : btn('reroll', '刷新 · 剩余 ' + p.left + ' 次', '', !p.left),
  )
  ui.classList.add('settlement')
}
function hud() {
  ui.className = 'fight'
  ui.innerHTML =
    btn('pause', 'Ⅱ', 'pause') +
    btn('auto', s.auto ? '绝技自动' : '绝技手动', 'auto') +
    ['疾射', '冰封', '落雷', R.heroes[b.h][3]]
      .map((name, i) => btn('skill-' + i, name, 'skill s' + i))
      .join('')
}
let raf,
  last = 0,
  delta = 0
function pause() {
  meter?.finish()
  music.scene(-1)
  cancelAnimationFrame(raf)
  paused = true
  b.aim = null
  panel(
    '战斗暂停',
    `<h2>${b.mode === 'endless' ? '第 ' + b.wave + ' 波' : '第 ' + b.stage + ' 关'} · ${b.title}</h2>${stats(b.p)}<small>${R.weapons[b.w][0]} · ${
      Evo.paths
        .filter(([id]) => b.evo[id])
        .map((path) => path[3][b.w])
        .join('、') || '尚未进化'
    }</small><p>松手自动攻击，按住拖动瞄准。</p><p>疾射提高攻速，冰封阻止敌人行动，落雷轰击最多七名敌人。</p><p>${R.heroes[b.h][3]} · ${R.heroes[b.h][4]}。${RANGER_DEMO ? '试装绝技可连续点击，自动模式在效果结束后再次释放。' : '击杀或等待可充能，满能且冷却结束后可释放。'}</p>${sound()}`,
    (b.mode === 'endless' ? btn('retire', '撤离并结算') : btn('camp', '回营 · 放弃本场收益')) +
      btn('resume', '继续战斗', 'main'),
  )
}
// 只暂停画面，逻辑时钟和输入继续运行，避免连击改变伤害。
let freezeUntil = 0,
  lastHeavy = -1
function frame(now) {
  if (!b || paused) return
  delta += Math.min(0.1, (now - last) / 1000)
  last = now
  const kills = b.kills
  phoneCheck?.step(b)
  while (delta >= 1 / 120) {
    B.step(b, 1 / 120)
    delta -= 1 / 120
  }
  if (now >= freezeUntil || b.state !== 'play') {
    meter?.frame(now)
    view.draw(b)
    if (
      now - lastHeavy > 320 &&
      b.fx.some((f) => f.t < 0.04 && (f.type === 'wall' || (b.w === 1 && f.crit))) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      lastHeavy = now
      freezeUntil = now + 42
    }
  }
  music.combat(b, kills)
  if (b.state === 'play') return (raf = requestAnimationFrame(frame))
  meter?.finish()
  music.scene(0)
  music.cue(b.state === 'won' ? 'win' : 'loss')
  if (b.mode) return trialResult()
  const n = R.settle(s, b)
  if (phoneCheck?.playing) {
    b = phoneCheck.settle(s, b)
    if (b) resume()
    return
  }
  save()
  if (s.pending) {
    if ([...R.heroes, ...R.weapons].some((item) => item[1] === s.cleared)) music.cue('unlock')
    camp()
  } else {
    panel(
      b.crystal === 0 ? '水晶破碎' : '防线失守',
      report(b.report) +
        `<h2>第 ${b.stage} 关</h2><p>击败 ${b.kills} 名敌人 · 获得 ◆ ${n}</p><p>本章强化已保留。${!s.tier && s.setbacks >= 2 ? '援军已抵达，原关突袭取消金盾并延缓攻城。' : ''}${b.siegeHits ? `红标敌人攻城 ${b.siegeHits} 次。按住瞄准红标，冰封可暂停倒计时。` : '回营后可提升永久属性，继续挑战这一关。'}</p>`,
      btn('camp', '返回营地') + btn('upgrade', '永久强化') + btn('start', '原关重试', 'main'),
    )
    b = null
  }
}
function replayPage(i, summary = '') {
  const r = s.replays?.[i]
  if (r?.pending) {
    return panel(
      '重玩强化',
      summary +
        Evo.target({ ...s, weapon: r.weapon, cards: r.cards }) +
        r.pending
          .map((id, j) =>
            btn(
              'draft-' + i + '-' + j,
              R.cards[id][r.weapon] +
                '<small>' +
                R.cards[id][3] +
                '</small>' +
                Evo.hint({ ...s, weapon: r.weapon, cards: r.cards }, id),
              'row card',
            ),
          )
          .join(''),
      btn('trials', '稍后选择'),
    )
  }
  panel(
    '章节重玩',
    summary,
    btn('trials', '挑战大厅') + btn('replay-' + i, r ? '原关重试' : '再次挑战', 'main'),
  )
}
function trialResult() {
  const fight = b,
    coins = Trials.settle(s, fight)
  b = null
  save()
  const text =
    '<h2>第 ' +
    fight.stage +
    ' 关 · ' +
    (fight.state === 'won' ? '胜利' : '失守') +
    '</h2><p>获得 ◆ ' +
    coins +
    '</p>' +
    report(fight.report)
  if (fight.mode === 'endless')
    return panel(
      '无尽守卫',
      '<h2>守住 ' +
        (fight.wave - 1) +
        ' 波 · 击败 ' +
        (fight.totalKills + fight.kills) +
        '</h2><p>最佳 ' +
        s.bestWave +
        ' 波 · 获得 ◆ ' +
        coins +
        '</p>' +
        report(fight.report),
      btn('trials', '挑战大厅') + btn('endless', '再战', 'main'),
    )
  if (fight.mode === 'daily')
    return panel('每日挑战', text, btn('trials', '挑战大厅') + btn('daily', '再战', 'main'))
  return replayPage(fight.chapter, text)
}
function resume() {
  meter?.start()
  music.scene(b.chapter + 1)
  paused = false
  freezeUntil = 0
  last = performance.now()
  delta = 0
  hud()
  raf = requestAnimationFrame(frame)
}
ui.onclick = (e) => {
  const button = e.target.closest('button')
  if (!button) return
  const [cmd, key] = button.dataset.do.split('-'),
    i = Number(key)
  if (cmd === 'sound') {
    s.muted = !s.muted
    save()
    button.textContent = s.muted ? '音效关' : '音效开'
    music.enable(!s.muted)
    music.cue('click')
    return
  }
  music.enable(!s.muted)
  if (cmd !== 'skill') music.cue(['buy', 'forge', 'pick'].includes(cmd) ? 'pick' : 'click')
  switch (cmd) {
    case 'archive':
      if (RANGER_DEMO) return
      return require('./archive').show(s, storage || damagedStorage, panel, btn, (next) => {
        storage ??= damagedStorage
        damagedStorage = null
        warn('')
        s = next
        music.enable(!s.muted)
        camp()
      })
    case 'lesson':
    case 'teaching':
      if (cmd === 'teaching') {
        s.learning = !s.learning
        save()
      }
      return panel(
        '守卫手册',
        btn('archive', '本机存档 · 导出与恢复', 'small') + lessons.page(s, btn),
        btn('teaching', s.learning ? '跳过引导' : '开启引导', 'small') + btn('camp', '返回营地', 'main'),
      )
    case 'benchmark':
      if (!phoneCheck || phoneCheck.playing) return
      beforeCheck ??= s
      s = R.fresh()
      s.muted = beforeCheck.muted
      b = phoneCheck.begin(s)
      return resume()
    case 'camp':
      if (beforeCheck) {
        phoneCheck.exit()
        s = beforeCheck
        beforeCheck = null
        music.enable(!s.muted)
      }
      return camp()
    case 'region':
      return map(i)
    case 'map':
      return map()
    case 'upgrade':
      return upgrades()
    case 'retire':
      if (b?.mode === 'endless' && paused) {
        b.state = 'retired'
        trialResult()
      }
      return
    case 'endless':
      b = Endless.enter(s)
      return resume()
    case 'daily':
      b = Daily.enter(s)
      return resume()
    case 'draft': {
      const chapter = Number(key)
      if (Trials.pick(s, chapter, Number(button.dataset.do.split('-')[2]))) save()
      return trials()
    }
    case 'replay':
      if (s.replays?.[i]?.pending) return replayPage(i)
      b = Trials.replay(s, i)
      if (!b) return trials()
      save()
      return resume()
    case 'tier':
      if (Trials.chooseTier(s, i)) save()
      return trials()
    case 'badge':
      if (Rewards.unlock(s, i)) save()
      return rewards()
    case 'collect':
      if (Rewards.claim(s)) save()
      return rewards()
    case 'rewards':
      return rewards()
    case 'trials':
      return trials()
    case 'preview': {
      if (RANGER_DEMO) return
      const [name, n, , skill, effect] = R.heroes[i]
      const total = R.heroes.length
      panel(
        name,
        '<canvas class="guard-preview" width="512" height="256"></canvas>' +
          '<div class="strip">' +
          btn('preview-' + ((i + total - 1) % total), '上一位') +
          '<span>' +
          (i + 1) +
          ' / ' +
          total +
          '</span>' +
          btn('preview-' + ((i + 1) % total), '下一位') +
          '</div>' +
          '<p>' +
          skill +
          ' · ' +
          effect +
          '</p><small>' +
          (R.unlocked(s, R.heroes, i) ? '已解锁' : '通过第 ' + n + ' 关解锁') +
          '</small>',
        btn('guide-0', '返回图鉴', 'main'),
      )
      return view.preview($('.guard-preview'), i)
    }
    case 'guide':
      return panel(
        '远征图鉴',
        require('./guide').page(s, i, btn, img, heroes, arms, view.enemyIcon, !RANGER_DEMO),
      )
    case 'work':
      return workshop(key)
    case 'forge':
      if (W.buy(s, key)) save()
      workshop(W.items[key][0], ui.querySelector('.list').scrollTop)
      ui.querySelector('[data-do="forge-' + key + '"]')?.classList.add('crafted')
      return
    case 'track': {
      const top = ui.querySelector('.list').scrollTop
      if (Evo.track(s, i)) save()
      cards()
      ui.querySelector('.list').scrollTop = top
      return
    }
    case 'cards':
      return cards()
    case 'hero':
    case 'weapon':
      if (!key) return roster(cmd)
      if (R.select(s, cmd === 'hero' ? i : s.hero, cmd === 'weapon' ? i : s.weapon)) save()
      return camp()
    case 'buy':
      if (R.buy(s, key)) save()
      return upgrades()
    case 'start':
      b = B.battle(s)
      b.teaching = s.learning && s.round === 1 && !RANGER_DEMO
      save()
      return resume()
    case 'pause':
      return pause()
    case 'resume':
      return resume()
    case 'skill':
      if (e.isTrusted) phoneCheck?.touch()
      B.trigger(b, i)
      return
    case 'auto':
      s.auto = b.auto = !s.auto
      save()
      return hud()
    case 'reroll':
      if (R.reroll(s)) save()
      return reward()
    case 'pick':
      if (R.choose(s, s.pending.options[i])) save()
      return camp()
    case 'next':
      if (R.nextRound(s)) save()
      return camp()
  }
}
function aim(e) {
  if (!b || paused || !canvas.hasPointerCapture(e.pointerId)) return
  const r = canvas.getBoundingClientRect()
  b.aim = {
    x: Math.max(0, Math.min(360, ((e.clientX - r.left) * 360) / r.width)),
    y: Math.max(0, Math.min(446, ((e.clientY - r.top) * 640) / r.height)),
  }
}
canvas.onpointerdown = (e) => {
  if (b && !paused && e.isTrusted) phoneCheck?.touch()
  canvas.setPointerCapture(e.pointerId)
  aim(e)
}
canvas.onpointermove = aim
canvas.onlostpointercapture = () => {
  if (b) b.aim = null
}
const awayKey = 'little-guards-away'
function leave() {
  if (!s || s.awaySince) return
  Rewards.leave(s)
  try {
    if (storage && R.load(storage).rev === s.rev)
      storage.setItem(awayKey, JSON.stringify([s.rev, s.awaySince]))
  } catch {
    warn('无法记录离线时间')
  }
}
function back() {
  if (!s) return
  try {
    if (storage) {
      const stamp = JSON.parse(storage.getItem(awayKey))
      if (!Array.isArray(stamp) || stamp[0] !== s.rev) return
      if (Number.isSafeInteger(stamp[1]) && stamp[1] > 0) s.awaySince = stamp[1]
      storage.removeItem(awayKey)
    }
  } catch {
    warn('离线记录不可用')
  }
  const prior = s.away || 0
  if (!Rewards.back(s) || prior === s.away) return
  save()
  if (ui.classList.contains('home')) camp()
  else if (ui.querySelector('[data-do=collect]')) rewards()
}
window.addEventListener('pagehide', () => {
  music.enable(false)
  leave()
})
window.addEventListener('pageshow', () => {
  if (!document.hidden) back()
})
document.onvisibilitychange = () => {
  if (s) music.enable(!document.hidden && !s.muted)
  if (document.hidden) leave()
  else back()
  if (document.hidden && b && !paused) pause()
}
async function init() {
  try {
    storage = RANGER_DEMO ? null : localStorage
    if (RANGER_DEMO) s = R.fresh()
    else {
      const loaded = R.inspect(storage)
      s = loaded.state
      if (loaded.recovered) warn('主存档不可读，已恢复上一次备份')
      if (loaded.damaged) {
        damagedStorage = storage
        storage = null
        warn('存档异常，未覆盖原数据，本次进度仅在此页有效')
      }
    }
  } catch {
    warn('存储不可用 · 仅本次有效')
    s = R.fresh()
  }
  if (!document.hidden) back()
  const images = await Promise.all(
    assets.map(async (url) => {
      if (!url) return null
      const i = new Image()
      i.src = url
      await i.decode()
      return i
    }),
  )
  view = require('./render')(canvas.getContext('2d'), images)
  if (!RANGER_DEMO) view.setRanger(null, require('../赤焰游侠/怪物')())
  R.heroes.forEach((_, i) => heroes.push(view.icon(i)))
  R.weapons.forEach((_, i) => arms.push(view.icon(null, i)))
  if (RANGER_DEMO) {
    await require('../赤焰游侠/切换')(outfits, (sheet, monsters) => {
      view.setRanger(sheet, monsters)
      R.heroes.forEach((_, i) => (heroes[i] = view.icon(i)))
      if (ui.classList.contains('home')) camp()
      else if (b) view.draw(b)
      else if (ui.querySelector('[data-do="hero-0"]')) roster('hero')
    })
  }
  camp()
  if (RANGER_DEMO && meter && new URLSearchParams(location.search).get('run') === '3') {
    phoneCheck = require('./phone-check')(meter, panel, btn)
    phoneCheck.intro()
  }
}
init()
document.addEventListener('keydown', (e) => {
  if (e.repeat || !b || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === 'Escape') return paused ? resume() : pause()
  if (!paused && /^[1-4]$/.test(e.key))
    ui.querySelector('[data-do="skill-' + (Number(e.key) - 1) + '"]').click()
})
