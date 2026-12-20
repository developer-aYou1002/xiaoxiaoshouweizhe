// 手绘路径均使用战场逻辑坐标。以战斗时钟采样，不消耗战斗随机数。
const { sin, cos, PI } = Math
const colors = ['#ff6321', '#58ddff', '#ffe135', '#c37dff', '#7ada42', '#ed50be']
module.exports = function effects(c) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function at(x, y, r, fn) {
    c.save()
    c.translate(x, y)
    c.rotate(r)
    fn()
    c.restore()
  }
  const paths = new Map()
  function shape(d, color, edge, width = 1.5) {
    if (!paths.has(d)) paths.set(d, new Path2D(d))
    const p = paths.get(d)
    if (color) {
      c.fillStyle = color
      c.fill(p)
    }
    if (edge) {
      c.strokeStyle = edge
      c.lineWidth = width
      c.stroke(p)
    }
  }
  function ring(x, y, r, color, width = 2) {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * PI)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function trail(p, b) {
    const fiery = b.h === 0 && b.special > 0
    at(p.x, p.y, Math.atan2(p.dx, -p.dy), () => {
      if (p.fragment) c.scale(0.55, 0.55)
      c.globalAlpha = p.fragment ? 0.45 : 0.85
      if (b.w === 1) {
        c.rotate(p.age * 15)
        shape('M-18 -6 A19 19 0 1 1 6 18 Q30 -4 4 -14 Q-6 -18 -18 -6', '#ffaf26ae', '#ffeb97')
      } else if (b.w === 2) {
        shape('M-31 8 Q0 -24 31 8 Q0 -6 -31 8', '#54dafaac', '#f0ffff', 2)
        shape('M-21 12 Q0 -2 21 12 Q0 4 -21 12', '#90fdff')
      } else shape('M-4 0 L0 29 L4 0', fiery ? '#ff742b' : '#8adbff9e', '#fff6be', 0.8)
      if (fiery) shape('M-6 3Q-9 14 -3 17L-5 12Q5 23 0 36Q12 22 6 2', '#ff5419dc', '#ffd747')
    })
  }
  function aura(b) {
    const t = b.time,
      h = b.h,
      color = colors[h]
    const cast = b.fx.findLast((f) => f.type === 'skill' && f.i === 3)
    if (b.special <= 0) return
    if (cast) {
      const u = cast.t / 0.44
      at(180, 449, 0, () => {
        c.globalAlpha = 1 - u
        c.scale(1, 0.41)
        ring(0, 0, 26 + u * 156, color, 7)
        ring(0, 0, 18 + u * 150, '#fff8da', 2)
      })
    }
    if (h === 2) {
      for (let i = 0; i < 5; i++)
        at(40 + i * 70, 75 + 6 * sin(t * 3 + i), 0, () => {
          shape('M-46 9 Q-49 -10 -25 -8 Q-11 -34 9 -12 Q39 -17 44 8Z', '#30265cc7', '#b3aeff')
          if (b.pulse > 0.35) shape('M-6 1 L-15 18 L-4 14 L-9 29 L13 7 L2 9 L7 0', '#fff959')
        })
    }
    if (h === 3)
      for (const x of [97, 263, ...(b.art === 2 ? [56, 304] : [])])
        at(x, 462, 0, () => {
          for (let i = 0; i < 6; i++) {
            const u = (t * 1.6 + i / 6) % 1
            c.globalAlpha = 0.74 * (1 - u)
            ring(15 * sin(i * 7 + t * 3), -u * 54, 4 + u * 17, '#8843dd', 7)
          }
        })
    if (h === 5)
      at(180, 206, t * 2, () => {
        c.scale(1, 0.72)
        ring(0, 0, 38 + sin(t * 8) * 3, '#ff97e4', 4)
        for (let i = 0; i < 4; i++) {
          c.rotate(PI / 2)
          shape('M0 -36Q103 -51 121 35Q89 -32 0 -29', '#b456ffac', '#ffbcfb')
        }
      })
    for (let i = 0; i < 22; i++) {
      const phase = (i * 0.618 + t * 0.75) % 1
      const a = i * 2.4 + t
      if (h === 0)
        at(180 + sin(a) * (30 + phase * 55), 467 - phase * 85, 0.35 * sin(a), () => {
          c.globalAlpha = 1 - phase
          shape('M0 -28 Q17 1 0 6 Q-12 3 -6 -15 L-4 -7Z', '#ff5423', '#ffbd31')
          shape('M0 -13Q7 4 0 5Q-6 3 0 -13', '#fff485')
        })
      if (h === 1 || h === 4)
        at((i * 83 + sin(a) * 16 + 360) % 360, 78 + phase * 360, a, () => {
          if (h === 1) shape('M-5 0H5M0 -5V5M-3 -3L3 3M-3 3L3 -3', null, '#efffff')
          else shape('M0 5Q-8 -2 0 -7Q8 -1 0 5', '#ffbdd6', '#fff4c6')
        })
      if (h === 5)
        at(180 + cos(a) * (31 + (1 - phase) * 128), 206 + sin(a) * (31 + (1 - phase) * 128), a, () =>
          shape('M-6 0L7 -3L3 2Z', '#ffb5ff'),
        )
    }
  }
  function bind(e, b) {
    if (e.dead) {
      const u = e.dead / 0.44
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3 + e.id
        at(e.x + cos(a) * u * 32, e.y + sin(a) * u * 32 - 14 * sin(PI * u), a + u * 4, () => {
          c.globalAlpha = 1 - u
          shape('M-4 0L0 -6L4 0L0 6Z', i % 2 ? '#fff8e6' : '#ffb332', '#ffdf69')
        })
      }
      return
    }
    if ((b.special > 0 && b.h === 1) || e.freeze > 0)
      at(e.x, e.y, 0, () => {
        shape('M-25 14L-21 -11L-10 6L0 -5L8 4L23 -15L25 15L3 23Z', '#6cf3ff97', '#ebffff')
        shape('M-20 -7L-10 7L-17 15M20 -8L8 7L6 18', null, '#fff')
      })
    if (b.special > 0 && b.h === 4)
      at(e.x, e.y, 0, () => {
        const d = 'M-21 20Q29 17 17 3Q12 -3 -8 1L-1 -6M21 21Q-28 12 -18 -3'
        shape(d, null, '#175337', 6)
        shape(d, null, '#a1ef43', 3)
        shape('M-16 5Q-34 3 -29 -8Q-18 -8 -16 5M17 7Q29 -8 30 0Q28 10 17 7', '#9bed31', '#244836')
      })
  }
  function impact(f, b) {
    if (f.type !== 'hit') return
    if (b.w === 1 && f.crit) shape('M-22 11L-7 6L-13 1L2 3L9 -9M1 3L12 6L25 -3', null, '#753429', 3)
    if (b.w === 2) shape('M-24 16L-3 -3L26 -15L2 2Z', '#c5fcff', '#fff')
    if (f.crit)
      for (let i = 0; i < 6; i++)
        at(cos((i * PI) / 3) * f.t * 96, sin((i * PI) / 3) * f.t * 96, i, () =>
          shape('M-4 0L0 -2L4 0L0 2Z', '#fff091'),
        )
  }
  function camera(b) {
    if (reduced.matches) return
    const hit = b.fx.findLast((f) => f.t < 0.105 && (f.type === 'wall' || (f.crit && b.w === 1)))
    if (hit) c.translate(2 * sin(hit.t * 128), 2 * cos(hit.t * 96))
  }
  function foe(e, b) {
    if (!e.boss && !e.trait) return
    const ink = e.boss ? ['#ffe59f', '#ff6849', '#b8fbff', '#bfff6a', '#df91ff'][b.chapter] : '#ffe188'
    if (e.windup || e.fuse) {
      const progress = e.windup ? 1 - e.windup / (e.enraged ? 1.3 : 1.9) : 1 - e.fuse / 1.45
      at(e.x, e.y + 21, 0, () => {
        c.scale(1, 0.37)
        ring(0, 0, 64 - progress * 27, ink, 4)
        c.rotate(b.time * 3)
        for (let i = 0; i < 6; i++) {
          c.rotate(PI / 3)
          shape('M41 -5L32 0L41 5Z', ink)
        }
      })
    }
    if (e.dead)
      at(e.x, e.y - 30 * e.dead, 0, () => {
        const u = e.dead / 0.44
        c.globalAlpha = 1 - u
        ring(0, 0, u * (e.boss ? 92 : 38), ink, 4)
        if (e.boss)
          for (let i = 0; i < 9; i++) {
            c.rotate((2 * PI) / 9)
            at(0, -u * 74, u * 6, () => shape('M-4 0L0 -15L5 1L0 8Z', ink, '#fff'))
          }
      })
  }
  return { foe, aura, trail, impact, bind, camera, reduced }
}
