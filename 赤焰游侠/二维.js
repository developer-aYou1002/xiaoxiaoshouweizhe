// 原生 Canvas 路径动画。各帧在相同的脚底坐标绘制，独立于 Three.js 模型。
module.exports = function makeSheet(style, look = null, frame = null) {
  const canvas = document.createElement('canvas')
  canvas.width = frame === null ? 24 * 256 : 256
  canvas.height = frame === null ? 4 * 256 : 256
  const c = canvas.getContext('2d')
  c.lineJoin = c.lineCap = 'round'
  const swift = style === 7,
    bunny = style === 5,
    ink = style === 6
  const line = look?.line ?? (bunny ? '#713840' : ink ? '#201929' : '#401329')
  const red = look?.red ?? (bunny ? '#ff6270' : ink ? '#c73331' : '#f23124')
  const dark = look?.dark ?? (bunny ? '#de364b' : ink ? '#741b2a' : '#b00e2a')
  const light = look?.light ?? (bunny ? '#ffa292' : ink ? '#f56038' : '#ff7223')
  const gold = '#ffbd38',
    cream = '#fff0cf',
    navy = look?.navy ?? (ink ? '#213942' : bunny ? '#455177' : '#273259')
  const hair = look?.hair ?? (ink ? '#242035' : bunny ? '#984333' : '#652032')
  const shade = look?.shade ?? (ink ? '#473345' : bunny ? '#d4703e' : '#a53b27')
  const { sin, cos, PI } = Math
  function paint(shape, fill, stroke, width) {
    if (fill) {
      c.fillStyle = fill
      c.fill(shape)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke(shape)
    }
  }
  function path(d, fill, stroke = line, width = 3.4) {
    paint(new Path2D(d), fill, stroke, width)
  }
  function mark(d, col, width = 2) {
    path(d, null, col, width)
  }
  function oval(x, y, w, h, fill, stroke = null, width = 2.6) {
    const p = new Path2D()
    p.ellipse(x, y, w, h, 0, 0, 2 * PI)
    paint(p, fill, stroke, width)
  }
  function at(x, y, r, fn, sx = 1, sy = 1) {
    c.save()
    c.translate(x, y)
    c.rotate(r)
    c.scale(sx, sy)
    fn()
    c.restore()
  }
  function gem(x, y, size) {
    at(
      x,
      y,
      0,
      () => {
        path('M0 -10L10 0 0 10 -10 0Z', gold, line, 1.9)
        path('M0 -8L1 1 -8 0Z', '#fff8ae', null)
        path('M8 0L0 8 -1 1Z', '#e97118', null)
      },
      size,
      size,
    )
  }
  function flower(x, y, r) {
    at(x, y, r, () => {
      for (let j = 0; j < 5; j++) at(0, 0, (2 * j * PI) / 5, () => oval(0, -6, 4.6, 6, cream, '#872437', 1))
      oval(0, 0, 3.5, 3.5, gold)
    })
  }
  function fire(w) {
    const sway = sin(3 * w) * 4
    path(
      `M-6 1 Q-16 -7 -8 -18 L-6 -10 Q${sway - 5} -21 ${sway + 5} -29 Q${sway} -19 6 -15 Q13 -8 5 1Z`,
      light,
      dark,
      1.6,
    )
    path('M-4 1Q-10 -5 -4 -11L-2 -6 2 -17Q2 -10 6 -7L4 1Z', '#ffec64', null)
    oval(sway + 10, -20, 1.8, 3, gold)
  }
  function scarf(w, thrust, back) {
    for (const k of [1, 0]) {
      const y = sin(w - k) * 9 - 10 * thrust
      const d = `M9 7 Q53 ${24 + y} 77 ${y - 1} Q94 ${y - 13} 110 ${y - 8} Q99 ${y - 6} 95 ${y + 3} L104 ${y + 1} Q79 ${y + 40} 13 20Z`
      at(
        0,
        k * 4,
        k * 0.22,
        () => {
          path(d, k ? dark : red)
          mark(`M50 ${y + 14} Q78 ${y + 10} 88 ${y - 1}`, k ? red : light, 3.5)
          if (ink || swift) mark(`M40 21 Q67 ${y + 31} 90 ${y + 10}`, gold, 1.7)
        },
        (back ? -1 : 1) * (k ? 0.84 : 1),
        bunny ? 0.78 : 1,
      )
    }
  }
  function knife(w) {
    if (look && [1, 4, 5].includes(look.id)) {
      mark('M0 -5V-43', line, 10)
      mark('M0 -5V-43', gold, 5)
      oval(0, -42, 16, 16, dark, line, 2)
      at(0, -42, 0.08 * sin(w), outfitArt.sigil, 0.59, 0.59)
      return
    }
    path('M-4 -6V-22H4V-6Z', navy)
    path('M-2 -20L-9 -30 0 -53 9 -30 2 -20Z', '#ecffff', line, 2.8)
    path('M0 -50V-22L7 -30Z', '#70abda', null)
    path('M-11 -17Q0 -22 11 -17L9 -11H-9Z', gold, line, 2.3)
    at(0, -49, 0, () => fire(w), 0.7, 0.67)
  }
  function hand(x, y, a, w, armed) {
    at(x, y, a, () => {
      if (armed) knife(w)
      oval(0, 2, 13, 12, bunny ? cream : '#80372d', line, 3)
      oval(-3, 7, 9, 5, bunny ? '#ffceaa' : '#572036')
      oval(8, 1, 5.4, 6, bunny ? cream : '#ac5636', line, 2)
      mark('M-7 -3L-4 -6', bunny ? '#fff' : '#e68745', 2)
    })
  }
  function arm(side, x, y, a, w, armed) {
    const sx = side * 33
    const elbow = (sx + x) * 0.5 + side * 6
    const d = `M${sx} 50 Q${elbow} ${y + 12} ${x} ${y}`
    mark(d, line, 26)
    mark(d, navy, 20)
    oval(sx, 52, 14, 10, gold, line)
    oval(sx - 3, 50, 8, 4, cream)
    oval(x * 0.89, y + 7, 13, 10, gold, line)
    hand(x, y, a, w, armed)
  }
  function outfit(back) {
    path('M-29 43 Q-36 67 -45 86 Q0 103 45 86 L30 43Z', navy)
    path('M-40 82Q0 95 41 82L42 86Q0 100 -42 86Z', ink ? '#8fe4ca' : gold, null)
    if (ink) path('M-31 48L16 88L26 84L-14 49Z', cream, null)
    path('M-37 67Q0 75 37 67L39 80Q0 89 -39 80Z', '#753831', line, 2.5)
    if (back) {
      if (bunny) oval(0, 81, 13, 12, cream, line)
      else {
        path('M-25 75L-3 73V91L-25 92Z', '#b15b32', line, 2.4)
        gem(-14, 81, 0.52)
      }
    } else {
      oval(0, 78, 15, 10, gold, line, 2.5)
      oval(0, 78, 8, 5, line)
    }
  }
  function eyes(blink) {
    for (const side of [-1, 1]) {
      at(
        side * 26,
        11,
        0,
        () => {
          const iris = look?.iris ?? (bunny ? '#a5444f' : ink ? '#12485a' : '#742634')
          const gleam = look?.gleam ?? (bunny ? '#ff9273' : ink ? '#55dcc4' : '#ffac22')
          if (blink > 0.84) mark('M-10 2 Q0 -5 11 1', line, 3.4)
          else
            at(
              0,
              1,
              0,
              () => {
                oval(0, 0, 12.5, 14, '#fff9e9')
                oval(-1, 0, 10.7, 14, line)
                oval(-1, 2, 9, 11, iris)
                oval(-1, 7, 8, 6, gleam)
                oval(-1, -3, 7, 10, line)
                path('M-14 -5Q-8 -18 13 -16L17 -20Q16 -12 10 -10Q0 -17 -14 -5', line, null)
                oval(-side * 4, -6, 4, 4.4, 'white')
                oval(side * 4, 4, 1.9, 2.2, cream)
                mark('M-4 10L-2 11', '#fff5ae', 1.7)
              },
              bunny ? 1.08 : 1,
              (1 - blink * 0.96) * (ink ? 0.84 : 1),
            )
          path(
            bunny ? 'M-8 -21 Q3 -26 10 -20 Q2 -22 -8 -18Z' : 'M-13 -16Q-2 -17 12 -25Q10 -18 -10 -12Z',
            hair,
            null,
          )
          oval(10, 15, 9.5, 4.6, bunny ? '#ff8798' : '#ff9780')
          for (let j = 0; j < 3; j++) mark(`M${j * 4 + 4} 16l2 -3`, '#ed645d', 1.2)
        },
        side,
        1,
      )
    }
    if (bunny) mark('M-8 23 Q-4 29 0 23 Q5 29 8 23', line, 2.4)
    else if (ink || swift) mark('M-6 23Q1 27 8 21', line, 2.3)
    else {
      path('M-9 22Q0 25 10 20Q6 34 -3 30Z', '#842031', line, 2)
      oval(2, 27, 4, 1.7, '#ff958a')
    }
  }
  function face(blink) {
    oval(0, 4, 55, 42, '#f4aa79', line, 3)
    oval(0, 10, 52, 35, bunny ? '#ffedce' : '#ffdbad')
    eyes(blink)
    path(
      'M-52 14Q-67 -15 -41 -36Q-3 -63 42 -37Q68 -16 51 12L44 -6L40 0L34 -15Q15 -8 4 -17Q-7 -5 -32 -9L-23 -17Q-38 -11 -43 -4L-45 -13Z',
      hair,
      line,
      2.6,
    )
    path(
      'M-45 -17Q-31 -39 -11 -32Q-15 -23 -45 -17M-23 -13Q-1 -26 0 -37Q15 -21 -23 -13M13 -29Q37 -34 41 -17Z',
      shade,
      null,
    )
    mark('M-32 -24L-25 -27M-17 -29L-14 -30', ink ? '#957791' : '#ffab5d', 2.6)
  }
  function ears(w) {
    for (const side of [-1, 1]) {
      at(
        40 * side,
        -34,
        side * (0.32 + 0.12 * sin(2 * w + side)),
        () => {
          path('M-14 2C-26 -42 -3 -70 14 -53C29 -39 20 -14 8 7Z', cream)
          path('M-5 -2Q-10 -44 5 -45Q19 -40 4 -2Z', '#ff9e9b', null)
          mark('M-7 -39L-4 -45', 'white', 3)
        },
        side,
        side === 1 ? 0.72 : 0.855,
      )
    }
  }
  function pony(w) {
    at(10, -48, 0.11 * sin(w), () => {
      path(
        'M-16 -4Q-20 -38 12 -39Q44 -41 56 -23Q71 -5 89 -15Q83 0 69 2L78 5Q55 12 37 -5Q54 12 70 13Q39 23 20 1Z',
        hair,
      )
      path('M-9 -19Q16 -47 50 -23Q30 -31 23 -24L32 -17Q6 -28 -9 -19', shade, null)
      mark('M-4 -25Q14 -40 38 -28', '#91626a', 2)
      path(`M-7 -11Q37 -15 73 ${7 + 9 * sin(2 * w)}L55 9L63 21Q24 -1 -7 3Z`, red, line, 2.5)
      oval(0, -5, 17, 11, gold, line)
    })
  }
  const outfitArt = look?.decorate({ path, mark, oval, at, gem, flower })
  function head(w, blink, back, flick) {
    if (look) {
      outfitArt.behind(w, flick)
      oval(0, -4, 71, 57, red, line, 4)
      oval(-4, -10, 64, 50, light)
      oval(0, 0, 66, 49, red)
      path('M-62 18Q0 61 66 1Q65 51 1 51Q-49 50 -62 18Z', dark, null)
      if (!back) {
        oval(0, 4, 62, 48, light, line, 2.6)
        face(blink)
      }
      outfitArt.crown(w, back, flick)
      return
    }
    // 侠影发带的二次摆动移到帽尖，头部加速后飘带延迟回弹。
    if (swift)
      at(2, -72, 0.11 * sin(w) + 0.23 * flick, () => {
        path(`M0 0Q25 -14 52 3Q73 16 95 4L84 19L95 22Q71 33 46 18Q20 4 0 14Z`, dark)
        path(`M0 0Q27 -14 54 3Q72 12 92 5Q73 21 52 13Q25 0 0 8Z`, red, null)
        mark('M19 -3Q36 -4 54 7', gold, 2.7)
      })
    if (bunny) ears(w)
    if (ink) pony(w)
    if (ink) {
      path(
        'M-52 37Q-80 36 -83 50L-79 26L-90 32Q-68 10 -65 -14Q-58 -62 0 -62Q66 -66 67 -3Q69 28 84 38L73 36L78 47Q58 34 48 40Z',
        hair,
        line,
        3.8,
      )
      path('M-57 -19Q-46 -59 7 -57Q-13 -51 -22 -32L-20 -45Z', shade, null)
      path('M-66 -12Q-6 -46 67 -15L64 1Q8 -22 -67 5Z', red, line)
      mark('M-63 -8Q-6 -41 64 -12', light, 3)
    } else if (bunny) {
      oval(0, -2, 73, 60, red, line, 4)
      oval(-3, -8, 67, 53, light)
      oval(0, 2, 68, 50, red)
      mark('M-31 -48Q-17 -56 -7 -55', cream, 4)
    } else {
      path(
        'M-64 37Q-86 16 -63 -26Q-51 -53 -9 -76L5 -87Q18 -68 35 -60Q78 -32 71 15L60 37Q0 63 -64 37Z',
        red,
        line,
        4,
      )
      path('M-64 33Q-80 6 -53 -31L-59 -11Q-35 -44 4 -78L-1 -54Q26 -63 55 -23Q-7 -47 -64 33Z', light, null)
      path('M-63 35Q-4 29 34 4L20 26Q51 14 65 -20Q83 24 54 40Q-14 58 -63 35', dark, null)
      mark('M-46 -41Q-34 -56 -12 -68', '#ffca54', 3)
    }
    if (!back) {
      if (!ink) oval(0, 4, 62, 48, bunny ? cream : light, line, 2.6)
      face(blink)
      if (ink) {
        path('M-66 -11Q0 -40 65 -11L60 -20Q1 -56 -63 -24Z', red, line, 2.4)
        flower(54, -11, 0.24)
        mark('M58 -2Q60 9 56 22', gold, 2)
        oval(56, 21, 3, 5, '#50c5b9', line, 1.2)
      } else if (bunny) flower(-52, -23, 0.4)
      gem(0, ink ? -22 : -40, 0.9)
    } else if (ink) {
      path('M-51 -8Q-23 30 28 29L15 35Q42 40 59 19Q49 53 -46 38Z', shade, null)
      flower(0, -18, 0)
      at(0, -10, 0.26 * sin(w - 0.45), () => {
        mark('M0 0V36', gold, 2)
        path('M0 28L7 47L-3 43L-5 47Z', red, line, 1.6)
        gem(0, 30, 0.75)
      })
    } else if (bunny) {
      path('M0 10C-52 -25 -21 -44 0 -25C25 -44 47 -18 0 10Z', cream, line, 2.6)
      gem(0, -14, 1)
      c.save()
      c.setLineDash([5, 5])
      mark('M-55 5Q-5 56 54 6', cream, 3)
      c.restore()
    } else {
      path('M2 28Q-35 18 -19 -12Q-18 2 -12 3Q-2 -12 -10 -36Q14 -25 16 -3L24 -14Q32 17 2 28Z', gold, dark, 2.3)
      path('M0 24Q-17 16 -2 -5L3 9L10 1Q18 17 0 24', cream, null)
      mark('M-61 19L-43 30L-48 19L-25 31M61 19L43 30L48 19L25 31', gold, 3)
    }
  }
  function draw(k) {
    const back = k >= 48,
      throwing = back && k < 72
    const t = back ? (k % 24) / 24 : k / 48,
      w = t * 2 * PI
    const pulse = (center, width) => Math.exp(-(((t - center) / width) ** 2))
    const wind = throwing ? pulse(0.21, 0.112) : 0,
      release = throwing ? pulse(0.406, 0.082) : 0
    const follow = throwing ? pulse(0.55, 0.145) : 0
    const blink = back ? 0 : pulse(0.65, 0.025)
    const flick = swift ? follow - wind + 0.26 * sin(2 * w - 0.5) : 0
    const lean = (-7 * wind + 6 * release + 2 * follow) * (swift ? 1.32 : 1)
    const rise = 3 * sin(2 * w) + 6 * wind - 5 * release
    for (const side of [-1, 1]) {
      at(
        128 + side * 22,
        202,
        side * 0.065,
        () => {
          oval(0, 0, 15, 13, line)
          path('M-13 -11H12L14 0Q25 12 13 14H-12Q-19 12 -13 -11Z', '#854037')
          path('M-15 -11H14L15 -4H-15Z', gold, line, 2)
          mark('M-10 10H14', line, 3)
          mark('M9 2L13 4', '#e6894c', 2)
        },
        side,
        1,
      )
    }
    at(128 + lean, 101 + rise + (look ? 3 * release : 0), -0.065 * wind + 0.06 * release, () => {
      if (!back) at(0, 35, 0, () => scarf(w, 0, false))
      outfit(back)
      const hx = back ? 56 + 18 * wind - 21 * release - 10 * follow : -74
      const hy = back ? 68 - 35 * wind - 82 * release - 20 * follow : 41 + 4 * sin(2 * w + 0.6)
      if (back) {
        arm(-1, -51 - 12 * release, 70 - 11 * wind, 0, w, false)
        arm(1, hx, hy, 0.32 + wind * 0.59, w, false)
      } else arm(1, 46, 71 + sin(w) * 2, 0, w, false)
      if (back) at(0, 36, 0, () => scarf(w - 0.65 * flick, release + 0.95 * flick, true))
      path('M-49 32 Q-3 52 48 32L44 51Q-3 68 -46 49Z', red)
      mark('M-32 44Q-11 56 19 48', light, 4)
      at(lean * 0.6, bunny ? 3 : -1, 0.052 * sin(w) - 0.11 * wind + 0.088 * release, () =>
        head(w, blink, back, flick),
      )
      if (!back) arm(-1, hx, hy, -0.45 + 0.09 * cos(w), w, true)
      // 第 9 帧释放飞刀，与战斗内核的 0.375 出手时刻一致。
      if (back && throwing && t < 0.375) hand(hx, hy, 0.26 + wind * 0.48, w, true)
      if (throwing && t >= 0.333 && t < 0.54) {
        c.globalAlpha = sin(((t - 0.333) * PI) / 0.207)
        path('M88 43Q97 7 53 -41Q109 8 88 43', '#ffed78', null)
        path('M95 42Q107 12 76 -23Q111 6 95 42', cream, null)
      }
    })
  }
  if (frame !== null) {
    draw(frame)
    return canvas
  }
  for (let k = 0; k < 96; k++) {
    c.save()
    c.translate((k % 24) * 256, Math.floor(k / 24) * 256)
    draw(k)
    c.restore()
  }
  return canvas
}
