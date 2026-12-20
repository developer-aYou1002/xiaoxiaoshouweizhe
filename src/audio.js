const { beat, sound, castNames } = require('./music')
module.exports = function audio() {
  let ctx,
    bus,
    timer,
    track = 0,
    step = 0,
    next = 0,
    enabled = false
  let lastHit = 0,
    lastVolley = 0
  const played = new WeakSet()
  function pump() {
    if (!enabled || document.hidden || track < 0 || ctx.state !== 'running') return
    next = Math.max(next, ctx.currentTime)
    while (next < ctx.currentTime + 0.12) {
      next += beat(ctx, bus, track, step, next)
      step = (step + 1) % 128
    }
  }
  function enable(on) {
    if (!on) {
      enabled = false
      clearInterval(timer)
      if (bus) {
        bus.disconnect()
        bus = null
      }
      return
    }
    if (!window.AudioContext || document.hidden) return
    if (!ctx) {
      try {
        ctx = new AudioContext()
      } catch {
        return
      }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    if (enabled) return
    enabled = true
    bus = ctx.createGain()
    bus.gain.value = 0.72
    bus.connect(ctx.destination)
    next = ctx.currentTime
    timer = setInterval(pump, 70)
    pump()
  }
  function scene(id) {
    if (track === id) return
    track = id
    step = 0
    next = ctx?.currentTime || 0
    pump()
  }
  function cue(name) {
    if (enabled && !document.hidden) sound(ctx, bus, name, ctx.currentTime)
  }
  function combat(b, kills) {
    if (!enabled) return
    scene(b.foes.some((e) => e.boss && !e.dead) ? 6 : b.chapter + 1)
    for (const f of b.fx) {
      if (played.has(f)) continue
      played.add(f)
      if (f.type === 'skill') cue(castNames[f.i === 3 ? 3 + b.h : f.i])
      if (f.type === 'throw' && ctx.currentTime >= lastVolley) {
        cue(['knife', 'axe', 'sword'][b.w])
        lastVolley = ctx.currentTime + 0.12
      }
      if ((f.type === 'wall' || f.type === 'hit') && ctx.currentTime >= lastHit) {
        cue(kills < b.kills ? 'down' : 'hit')
        lastHit = ctx.currentTime + 0.12
      }
    }
  }
  return { enable, scene, cue, combat }
}
