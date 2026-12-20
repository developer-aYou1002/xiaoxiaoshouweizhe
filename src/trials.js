const tiers = [
  ['标准', 1, 1],
  ['困难', 1.35, 1.25],
  ['大师', 1.8, 1.55],
]
function tier(s) {
  return tiers[s.tier ?? 0]
}
function chooseTier(s, i) {
  if (!Number.isInteger(i) || !tiers[i] || s.pending) return false
  s.tier = i
  return true
}
function page(s, btn) {
  const nav = tiers.map(([name], i) => btn('tier-' + i, name, (s.tier ?? 0) === i ? 'selected' : '')).join('')
  const [, scale, reward] = tier(s)
  return (
    '<h2>出战难度</h2><div class="strip">' +
    nav +
    '</div><p>敌人生命 ×' +
    scale +
    '　胜利金币 ×' +
    reward +
    '</p><small>' +
    [
      '基础攻城节奏',
      ['移速 +8%', '攻城提前 0.35 秒'].join(' · '),
      '移速 +16% · 攻城提前 0.7 秒，突袭多一名红标敌人',
    ][s.tier ?? 0] +
    '<br>标准主线连败两次后援军延缓攻城，过关后撤离。</small>'
  )
}
module.exports = { tier, tiers, page, chooseTier, replay, settle, pick, valid, replayMenu }
function canReplay(s, i) {
  return Number.isInteger(i) && i >= 0 && i < 5 && !s.pending && (s.round > 1 || s.cleared >= 20 * (i + 1))
}
function replayMenu(s, btn) {
  const R = require('./campaign')
  return (
    '<h2>章节重玩</h2><small>独立选卡，每章首战锁定当前兵器。胜利获得 30% 金币，保留主线进度。</small>' +
    R.chapters
      .map((name, i) => {
        const r = s.replays?.[i],
          ready = canReplay(s, i)
        return btn(
          'replay-' + i,
          '<em>' +
            (ready ? '进入 ›' : '未通关') +
            '</em>' +
            name +
            '<small>已过 ' +
            (r?.cleared ?? 0) +
            '/20 · ' +
            R.weapons[r?.weapon ?? s.weapon][0] +
            '</small>',
          'row',
          !ready,
        )
      })
      .join('')
  )
}
function replay(s, i, rng = Math.random) {
  if (!canReplay(s, i)) return null
  s.replays ??= {}
  const r = (s.replays[i] ??= { cleared: 0, weapon: s.weapon, cards: {}, pending: null })
  if (r.pending) return null
  const b = require('./battle').battle(
    { ...s, cleared: i * 20 + r.cleared, weapon: r.weapon, cards: r.cards },
    rng,
    { progress: s.cleared },
  )
  b.mode = 'replay'
  b.title = '重玩 · ' + b.title
  return b
}
function settle(s, b, rng = Math.random) {
  if (b?.mode === 'endless') return require('./endless').finish(s, b)
  if (!b || b.paid || !['won', 'lost'].includes(b.state) || !b.mode) return false
  if (b.mode === 'daily') return require('./daily').finish(s, b)
  const won = b.state === 'won'
  const i = b.chapter,
    r = s.replays?.[i]
  if (!r || b.stage !== 20 * i + r.cleared + 1 || r.pending) return false
  b.paid = true
  require('./guide').remember(s, b)
  const coins = won ? Math.round((b.coins + 80 + b.stage) * 0.3 * b.bonus) : 0
  s.gold += coins
  if (won) {
    r.cleared++
    if (r.cleared === 20) delete s.replays[i]
    else r.pending = require('./campaign').draw({ ...s, cards: r.cards }, rng)
  }
  return coins
}
function pick(s, i, j) {
  const r = s.replays?.[i],
    id = r?.pending?.[j]
  if (!id) return false
  r.cards[id] = (r.cards[id] || 0) + 1
  r.pending = null
  const progress = { ...s, cards: r.cards, weapon: r.weapon }
  require('./guide').remember(progress)
  s.found = progress.found
  return true
}
function valid(s) {
  const { cards } = require('./campaign')
  if (s.bestWave !== undefined && (!Number.isSafeInteger(s.bestWave) || s.bestWave < 0)) return false
  if (s.daily !== undefined && (!Number.isInteger(s.daily) || s.daily < 0)) return false
  if (s.replays === undefined) return true
  return (
    !!s.replays &&
    typeof s.replays === 'object' &&
    !Array.isArray(s.replays) &&
    Object.entries(s.replays).every(
      ([key, r]) =>
        /^[0-4]$/.test(key) &&
        r &&
        Number.isInteger(r.cleared) &&
        r.cleared >= 0 &&
        r.cleared < 20 &&
        [0, 1, 2].includes(r.weapon) &&
        r.cards &&
        typeof r.cards === 'object' &&
        Object.entries(r.cards).every(
          ([id, n]) => Object.hasOwn(cards, id) && Number.isInteger(n) && n >= 1 && n <= cards[id][5],
        ) &&
        (r.pending === null ||
          (Array.isArray(r.pending) &&
            r.pending.length === 3 &&
            r.pending.every((id) => Object.hasOwn(cards, id)))),
    )
  )
}
