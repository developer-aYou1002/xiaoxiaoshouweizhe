// 每种敌人的亮面、主色和阴影。首领按章节使用独立的冠饰与配色。
const colors = {
  normal: ['#baff95', '#4ad1a6', '#238596'],
  runner: ['#ffdc76', '#ff8940', '#d4433b'],
  guard: ['#9cefff', '#499dec', '#4b4bab'],
  elite: ['#edafff', '#a071ef', '#60358e'],
}
const kings = [
  ['#ffdd8b', '#e99448', '#a64940'],
  ['#ffab42', '#ec4941', '#901e46'],
  ['#e6ffff', '#62d6fc', '#467ac5'],
  ['#e5ff79', '#7eca49', '#287d66'],
  ['#f596ff', '#885ade', '#47236f'],
]

// 按实际出现的姿态逐帧缓存，切换试装时随绘制器一起释放。
module.exports = function monsterFrames() {
  const cache = new Map()
  return (e, chapter, mode, t) => {
    const hurt = !e.dead && e.hit > 0
    const step = Math.min(23, Math.floor(t * 24))
    const key = [e.boss ? chapter : e.kind, e.trait, mode, step, hurt].join('/')
    // 192 帧约占 18.75 MiB。优先复用最久没画过的画布，避免大量短命像素缓冲。
    let frame = cache.get(key)
    if (frame) cache.delete(key)
    else {
      if (cache.size >= 192) {
        const oldest = cache.keys().next().value
        frame = cache.get(oldest)
        cache.delete(oldest)
      } else {
        frame = document.createElement('canvas')
        frame.height = 160
      }
      frame.width = 160
      draw(frame.getContext('2d'), e.kind, e.boss ? chapter : -1, mode, step / 24, hurt, e.trait)
    }
    cache.set(key, frame)
    return frame
  }
}
function draw(c, kind, king, mode, t, hurt, trait) {
  const boss = king >= 0,
    heavy = kind === 'elite',
    fast = kind === 'runner',
    shield = kind === 'guard'
  const [shine, base, shade] = boss ? kings[king] : colors[kind]
  const ink = '#371c39',
    navy = '#343052',
    gold = '#ffbb36',
    cream = '#fff5d7'
  const { sin, cos, PI } = Math
  c.translate(80, 80)
  c.lineCap = c.lineJoin = 'round'
  function paint(p, fill, edge = ink, width = 4) {
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (edge) {
      c.lineWidth = width
      c.strokeStyle = edge
      c.stroke(p)
    }
  }
  const path = (d, ...args) => paint(new Path2D(d), ...args)
  function dot(x, y, a, b, ...args) {
    const p = new Path2D()
    p.ellipse(x, y, a, b, 0, 0, PI * 2)
    paint(p, ...args)
  }
  function part(x, y, r, mirror, fn) {
    c.save()
    c.translate(x, y)
    c.rotate(r)
    c.scale(mirror, 1)
    fn()
    c.restore()
  }
  const dead = mode === 2,
    walk = mode === 0
  const step = walk ? sin(t * 2 * PI) : 0
  const lift = walk ? cos(t * 2 * PI) : 0
  const strike = mode === 1 ? sin(PI * t) * sin(PI * t) : 0
  const bounce = fast ? 7 : heavy ? 3 : 5
  const bob = -Math.abs(step) * bounce + strike * 9
  const sides = [-1, 1]
  if (dead) {
    c.translate(0, 9 * t - 10 * sin(PI * t))
    c.rotate(t * 0.6)
    c.scale(1 - 0.28 * t, 1 - 0.54 * t)
  }
  // 各王的肩甲轮廓同时表现蓄力与挥击。
  if (boss)
    for (const s of sides)
      part(s * 30, 8 + bob, s * (step * 0.08 + strike * 0.44), s, () => {
        const armor = [
          'M-6 1L24 -16L34 1L27 26L6 29Z',
          'M-7 3Q22 1 18 -36L27 -21L34 -28Q39 15 18 29L5 24Z',
          'M-8 4L14 -25L16 -11L36 -24L28 11L36 7L22 29Z',
          'M-6 2Q17 -6 15 -34Q39 -23 24 5L35 -3Q33 29 4 27Z',
          'M-6 10Q16 -20 30 -32L25 -5L35 14L20 8L10 23Z',
        ]
        path(armor[king], shade)
        path('M1 7L21 -4L14 15Z', shine, ink, 2)
        dot(8, 11, 5, 5, gold, ink, 2)
      })
  // 错开脚步与摆臂，脚掌落地时身体压低。
  for (const s of sides)
    part(s * (16 + 4 * step), 43 - 10 * Math.max(0, s * lift) + 4 * s * step, 0.18 * step, s, () => {
      dot(0, -4, 10, 14, navy)
      path('M-11 -3Q-1 -10 10 -5Q23 0 16 9Q6 14 -10 10Z', shade)
      path('M-6 0Q3 -4 10 0', null, shine, 3)
    })
  c.translate(step * 3, bob)
  for (const s of sides)
    part(24 * s, 23 + 7 * step * s, -s * (0.4 + strike * 1.45), s, () => {
      dot(1, 5, 10, 15, navy)
      dot(3, 13, 11, 11, base)
      dot(6, 10, 4, 3, shine, null)
    })
  dot(0, 24, 26, 20, navy)
  path('M-23 23Q0 30 23 23V33Q0 39 -23 33Z', '#964238', ink, 3)
  path('M-10 26H10V36H-10Z', gold, ink, 3)
  path('M-24 9L-38 18L-22 18L-28 26L-8 16Z', '#ed3c3c')
  part(0, -9 + (hurt ? -4 : 0), hurt ? -0.14 : step * 0.085, 1, () => {
    for (const s of sides)
      part(33 * s, -7, s * (lift * 0.09 + strike * 0.22), s, () => {
        if (fast) {
          path('M-6 3Q-1 -23 26 -37L19 -15L31 -20Q27 9 2 19Z', base)
          path('M3 3L19 -20L14 0L22 -5Q15 8 5 11Z', shade, null)
        } else {
          path('M-6 -7Q14 -6 30 -17Q30 7 7 17L-5 12Z', base)
          path('M4 2L22 -7Q18 4 6 9Z', '#ff8b89', null)
        }
      })
    dot(0, -2, 45, 35, shade)
    dot(-1, -6, 42, 30, base, null)
    path('M-37 -13Q-21 -41 18 -30Q-10 -31 -18 -20L-15 -26Z', shine, null)
    dot(-23, -20, 5, 3, cream, null)
    if (shield || heavy) {
      path('M-43 -1Q-45 -42 0 -41Q46 -42 43 -1L32 -12L0 -6L-32 -12Z', navy)
      path('M-38 -18Q-20 -44 13 -36L-12 -30L-8 -26Z', shade, null)
      for (const s of sides)
        part(s * 29, -27, 0, s, () => {
          path('M-10 2Q9 -2 14 -20Q26 2 5 13Z', cream)
          path('M-6 2L13 -9L3 8Z', gold, null)
        })
      path('M-37 -12L0 -5L37 -12', null, gold, 4)
    } else if (!fast) {
      path('M-15 -30L-18 -45L-5 -38L4 -49L8 -39L22 -43L15 -29', base)
      path('M-13 -39L-5 -33L3 -43', null, shine, 3)
    }
    if (boss) {
      const crest = [
        'M-19 -18L-25 -42L-8 -34L0 -49L8 -34L25 -42L19 -18Z',
        'M-16 -17Q-26 -29 -16 -42L-8 -31L0 -50Q25 -28 14 -17Z',
        'M-17 -16L-23 -39L-10 -33L0 -51L10 -33L23 -39L17 -16Z',
        'M-8 -18Q-27 -20 -25 -41L-9 -34L0 -50L9 -34L25 -41Q27 -20 8 -18Z',
        'M-11 -16Q-29 -19 -16 -47Q0 -29 16 -47Q29 -19 11 -16Z',
      ]
      path(crest[king], king === 2 ? cream : gold)
    }
    if (trait === 'medic') {
      path('M-31 -17L-24 -43Q0 -53 24 -43L31 -17Q0 -25 -31 -17Z', cream)
      path('M-4 -43H4V-37H11V-30H4V-23H-4V-30H-11V-37H-4Z', '#129473', null)
    }
    if (trait === 'split')
      for (const s of sides)
        part(20 * s, -33 + s * step * 4, 0, s, () => {
          dot(0, 0, 16, 13, '#cd8cff', ink, 3)
          dot(3, 0, 6, 8, cream, ink, 2)
          dot(4, 1, 3, 5, ink, null)
        })
    if (trait === 'bomb') {
      dot(0, -29, 19, 17, navy)
      path('M-8 -43H6L5 -49H-7Z', gold, ink, 2)
      path('M4 -46Q12 -56 21 -47', null, cream, 3)
      dot(22, -46, 6 + 2 * lift, 6 + 2 * lift, '#ff6922', gold, 2)
      path('M-7 -35L7 -22M7 -35L-7 -22', null, '#ff7952', 5)
    }
    if (trait === 'caller') {
      path('M-32 -21Q-12 -29 -6 -51Q15 -48 31 -20Z', '#713ca5')
      dot(0, -20, 36, 6, '#9a57c5', ink, 3)
      path('M0 -39L4 -31L12 -28L0 -21L-11 -28L-4 -31Z', gold, ink, 2)
    }
    if (!trait && (heavy || shield)) path('M0 -30L10 -18L0 -7L-10 -18Z', boss ? base : gold, ink, 3)
    for (const s of sides)
      part(17 * s, 3, 0, s, () => {
        if (dead) path('M-6 -6L6 6M6 -6L-6 6', null, ink, 5)
        else if (hurt) path('M6 -7L-7 0L6 5', null, ink, 5)
        else {
          dot(0, 0, 9, 11, cream, ink, 3)
          dot(-2, 1, 6, 9, ink, null)
          dot(-4, -3, 2.7, 3, 'white', null)
          path('M-10 -5L10 -13', null, ink, 5)
        }
        dot(12, 9, 6, 3, '#ff9182', null)
      })
    if (dead || hurt || strike > 0.35) dot(0, 14, 8, 7, '#f45160', ink, 3)
    else path('M-10 12Q0 18 10 12', null, ink, 3)
    if (!dead && !hurt)
      for (const s of sides)
        part(s * 10, 14, 0, s, () => {
          path('M-4 -1L1 6L5 -4Z', cream, ink, 2)
        })
  })
  if (shield)
    part(17, 25 - 9 * strike, 0.13 * step, 1, () => {
      path('M-20 -10L0 -18L20 -10Q21 11 0 20Q-21 11 -20 -10Z', gold)
      path('M-14 -6L0 -12L14 -6Q15 7 0 14Q-15 7 -14 -6Z', navy, null)
      path('M0 -8L7 0L0 9L-7 0Z', shine, null)
    })
  if (boss)
    part(-39 + 9 * strike, 20 + 8 * strike, 0.2 * step - 1.05 * strike, 1, () => {
      path('M0 20V-20', null, ink, 9)
      path('M0 18V-19', null, gold, 4)
      const head = [
        'M-19 -27H17V-4H-19Z',
        'M-16 -4L-10 -33L1 -23L13 -29L19 -5Z',
        'M0 -40L15 -18L0 -3L-14 -18Z',
        'M-15 -11Q-24 -31 0 -36Q24 -31 16 -11L0 -4Z',
        'M-17 -31L-7 -23L0 -39L8 -23L17 -31L12 -9L0 -4L-12 -9Z',
      ]
      path(head[king], base, ink, 3)
      dot(0, -17, 6, 7, shine, cream, 2)
    })
  if (hurt) path('M40 -34L44 -46L49 -36L61 -37L54 -28L60 -18L48 -21L39 -14L40 -26L30 -31Z', gold, ink, 3)
}
