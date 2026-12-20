// 仅在用户以 ?perf=1 打开时启用，不上传数据。按实际战斗帧采样，暂停时间排除。
module.exports = function meter() {
  if (new URLSearchParams(location.search).get('perf') !== '1') return null
  const out = document.createElement('output')
  out.className = 'perf'
  document.querySelector('main').append(out)
  let frames = 0,
    elapsed = 0,
    next = 1000,
    previous = 0,
    slow = 0
  const samples = new Uint32Array(501)
  function paint() {
    let rank = Math.ceil(frames * 0.95),
      p95 = 0
    while (p95 < 500 && (rank -= samples[p95]) > 0) p95++
    out.textContent = frames
      ? Math.round(elapsed / 1000) +
        's · ' +
        Math.round((1000 * frames) / elapsed) +
        ' FPS · P95 ' +
        p95 +
        'ms · >50ms ' +
        slow
      : '性能检测 · 进入战斗开始'
    return out.textContent
  }
  paint()
  return {
    reset() {
      frames = elapsed = previous = slow = 0
      next = 1000
      samples.fill(0)
      paint()
    },
    start() {
      previous = 0
    },
    frame(now) {
      if (previous && now > previous) {
        const gap = now - previous
        elapsed += gap
        frames++
        samples[Math.min(500, Math.round(gap))]++
        if (gap > 50) slow++
        if (elapsed >= next) {
          paint()
          next = elapsed + 1000
        }
      }
      previous = now
    },
    finish: paint,
  }
}
