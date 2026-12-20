// 只由试装页的独立测试入口加载，复用实际战斗、选卡和结算。
// 不读取设备标识，不向服务器发送统计。
const R = require('./campaign')
const B = require('./battle')
const lineup = [
  [2, 1],
  [4, 2],
  [5, 0],
]
module.exports = function phoneCheck(meter, panel, btn) {
  const models = document.querySelector('#models')
  const results = []
  let playing = false,
    nextCast = 0,
    touches = 0
  function lock(on) {
    playing = on
    for (const button of models.querySelectorAll('button')) button.disabled = on
  }
  function intro() {
    panel(
      '三关性能测试',
      '<h2>约 2 分钟</h2><p>自动更换三名守卫和三件兵器，每 2.1 秒释放一次绝技。请保持页面在前台。</p>' +
        '<p>试着在战场上拖动瞄准、点击技能。暂停会停止计时，回营可退出。</p>' +
        '<small>只在本页显示结果，不上传数据，不影响正式进度。</small>',
      btn('camp', '自由试玩') + btn('benchmark', '开始三关测试', 'main'),
    )
  }
  function begin(s) {
    if (!playing) {
      results.length = 0
      touches = 0
      models.querySelector('[value="7"]').click()
      lock(true)
    }
    const [hero, weapon] = lineup[results.length]
    if (!R.select(s, hero, weapon)) throw Error('无法切换测试阵容')
    s.auto = false
    meter.reset()
    const fight = B.battle(s)
    B.trigger(fight, 0)
    nextCast = 0
    return fight
  }
  function step(fight) {
    if (playing && fight.time >= nextCast) {
      B.trigger(fight, 3)
      nextCast += 2.1
    }
  }
  function settle(s, fight) {
    const won = fight.state === 'won'
    results.push({
      title: R.heroes[fight.h][0] + ' · ' + R.weapons[fight.w][0],
      stats: meter.finish(),
      casts: fight.report.casts[3],
    })
    if (won) {
      R.choose(s, s.pending.options[0])
      if (results.length < lineup.length) return begin(s)
    }
    lock(false)
    const lines = results
      .map(
        ({ title, stats, casts }, i) =>
          '<div class="row sample"><em>' +
          casts +
          ' 次绝技</em>' +
          (i + 1) +
          ' · ' +
          title +
          '<small>' +
          stats +
          '</small></div>',
      )
      .join('')
    panel(
      won ? '三关测试完成' : '第 ' + fight.stage + ' 关失守',
      lines +
        '<p>手动触控 ' +
        touches +
        ' 次 · ' +
        innerWidth +
        ' × ' +
        innerHeight +
        '</p>' +
        '<small>请截图保留结果，附上手机型号、浏览器和操作感受。P95 表示 95% 的帧间隔不超过该值。</small>',
      btn('benchmark', '重新测试') + btn('camp', '自由试玩', 'main'),
    )
    return null
  }
  return {
    intro,
    begin,
    step,
    settle,
    get playing() {
      return playing
    },
    exit() {
      lock(false)
      meter.reset()
    },
    touch() {
      if (playing) touches++
    },
  }
}
