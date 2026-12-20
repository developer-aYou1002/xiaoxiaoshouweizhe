const { traits } = require('./monsters')
const R = require('./campaign')
module.exports = (c, [bg, sprites, maps, extra, atlas, idle]) => {
  const pi = Math.PI,
    gold = '#ffdc59',
    white = '#fff'
  let time = 0,
    rapid = 0
  const fxArt = require('./effects')(c)
  c.scale(2, 2)
  let ranger = null,
    monsters = null,
    team = null
  function hero(h, row, x, y, size, k, face = 1) {
    c.save()
    c.translate(x, y)
    c.scale(face, 1)
    sprite(h ? 8 + (h - 1) * 2 + row : row, k, 0, 0, size, 1, team?.(h, 48 + 24 * row + k))
    c.restore()
  }
  function rect(x, y, w, h, r, fill, line, width = 1) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = fill
    c.fill()
    if (line) {
      c.strokeStyle = line
      c.lineWidth = width
      c.stroke()
    }
  }
  function grad(y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function words(str, x, y, size = 14, fill = white, stroke = 3) {
    c.font = '900 ' + size + 'px "PingFang SC",system-ui,sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    c.strokeStyle = '#231720'
    c.lineWidth = stroke
    if (stroke) c.strokeText(str, x, y)
    c.fillStyle = fill
    c.fillText(str, x, y)
  }
  function line(points, col, w = 1) {
    c.beginPath()
    for (let p of points) c.lineTo(...p)
    c.lineWidth = w
    c.strokeStyle = col
    c.stroke()
  }
  function poly(points, col, edge, w) {
    c.beginPath()
    for (let p of points) c.lineTo(...p)
    c.closePath()
    c.fillStyle = col
    c.fill()
    if (edge) {
      c.lineWidth = w
      c.strokeStyle = edge
      c.stroke()
    }
  }
  function sprite(row, k, x, y, size, scale = 1, frame = null) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    const sh = c.createRadialGradient(0, 0, 0, 0, 0, size * 0.34)
    sh.addColorStop(0, '#381400bb')
    sh.addColorStop(0.56, '#421c0059')
    sh.addColorStop(1, '#48210000')
    c.save()
    c.translate(2, size * 0.262)
    c.scale(1, 0.37)
    rect(-size, -size, size * 2, size * 2, 0, sh)
    c.restore()
    if (frame) {
      c.drawImage(frame, -size / 2, -size / 2, size, size)
      c.restore()
      return
    }
    const model = row < 2 && ranger
    const z = model ? model.width / 24 : row >= 8 ? 160 : 192
    c.drawImage(
      model || (row >= 8 ? extra : sprites),
      z * k,
      z * (model ? row + 2 : row >= 8 ? row - 8 : row),
      z,
      z,
      -size / 2,
      -size / 2,
      size,
      size,
    )
    c.restore()
  }
  function mark(x, y, r) {
    c.save()
    c.translate(x, y)
    c.rotate(time * 0.65)
    for (let i = 0; i < 4; i++) {
      c.rotate(pi / 2)
      c.beginPath()
      c.arc(0, 0, r, -0.48, 0.48)
      c.strokeStyle = '#fc7912'
      c.lineWidth = 3.8
      c.stroke()
      c.strokeStyle = '#ffef83'
      c.lineWidth = 1.65
      c.stroke()
      poly(
        [
          [r - 3, 0],
          [r + 5, -3],
          [r + 5, 3],
        ],
        '#ffda43',
      )
    }
    c.restore()
  }
  function enemy(e, b) {
    const { target, aim, frost } = b
    let size = e.boss ? 119 : e.big ? 98 : e.kind === 'runner' ? 54 : e.kind === 'guard' ? 74 : 65,
      mode = e.dead ? 2 : e.y >= 424 ? 1 : 0
    if (e.child) size *= 0.74
    const recoil = Math.max(0, e.hit / 0.21)
    if (e.windup && !e.dead) mode = 1
    const k =
      e.windup && !e.dead
        ? 1 - e.windup / (e.enraged ? 1.3 : 1.9)
        : e.dead
          ? e.dead / 0.44
          : mode === 1
            ? Math.min(1, (0.95 - e.attack) / 0.43)
            : e.phase % 1
    c.save()
    if (e.dead) c.globalAlpha = 1 - k
    if (!aim && target === e && !e.dead) mark(e.x, e.y, size * 0.43)
    if (!e.dead) {
      if (e.kind === 'guard' || e.armor > 0) rect(e.x - 22, e.y - 22, 44, 44, 22, '#69bafa33', '#d0fbff', 1.6)
      if (e.burn > 0 || e.venom > 0 || e.chill > 0 || e.stun > 0 || (b.special > 0 && b.h === 4))
        rect(e.x - 19, e.y + 10, 38, 9, 5, e.burn > 0 ? '#ff6611' : e.chill > 0 ? '#3af' : '#7dff4c')
    }
    c.save()
    if (recoil && !fxArt.reduced.matches) {
      c.translate(e.x, e.y)
      const squash = 0.13 * Math.sin(recoil * pi)
      c.scale(1 + squash, 1 - squash)
      c.translate(-e.x, -e.y)
      if (e.hit > 0.15) c.filter = 'brightness(1.75)'
    }
    sprite(
      (e.big ? 5 : 2) + mode,
      Math.min(23, Math.floor(k * 24)),
      e.x,
      e.y - 3 * Math.sin(recoil * pi),
      size,
      e.dead ? 1 - 0.45 * k : 1,
      monsters && monsters(e, e.style ?? b.chapter, mode, k),
    )
    c.restore()
    if (!e.entering) fxArt.bind(e, b)
    fxArt.foe(e, b)
    if (e.bounty && !e.dead) words('◆', e.x + 17, e.y - 8, 16, gold)
    if (e.cover && !e.dead) {
      const x = e.x,
        y = e.y
      poly(
        [
          [x - 15, y + 5],
          [x, y],
          [x + 15, y + 5],
          [x + 12, y + 19],
          [x, y + 26],
          [x - 12, y + 19],
        ],
        '#ab6425',
        '#ffeb65',
        2,
      )
      words('盾', x, y + 13, 12, gold)
    }
    if (e.trait && !e.dead) {
      const [, , label, color] = traits[e.trait]
      const x = e.x + size * 0.28,
        y = e.y + size * 0.15
      rect(x - 10, y - 10, 20, 20, 10, color, '#ffe598', 1.4)
      words(e.fuse ? Math.ceil(e.fuse) : label, x, y, 13, white, 1)
      if (e.fuse) rect(e.x - 30, e.y + 25, (60 * e.fuse) / 1.45, 4, 2, '#ff382e')
    }
    if (!e.entering && (frost > 0 || e.freeze > 0 || (b.special > 0 && b.h === 1)) && !e.dead)
      poly(
        [
          [-17, 9],
          [-15, -12],
          [0, -23],
          [15, -9],
          [18, 10],
          [0, 18],
        ].map(([x, y]) => [x + e.x, y + e.y]),
        '#68dcff88',
        '#bbfaff',
        1,
      )
    if (e.y > 58 && !e.dead && (e.hp < e.max || e.big)) {
      let w = e.big ? 46 : 27,
        y = e.y - size * (monsters ? 0.47 : 0.401) - (monsters ? 4 : 0)
      rect(e.x - w / 2, y, w, 4.5, 2, '#300e12', '#ffeb95', 0.55)
      rect(
        e.x - w / 2 + 0.7,
        y + 0.65,
        ((w - 1.4) * e.hp) / e.max,
        3,
        1,
        grad(y, 4, '#ffbd72', '#ff312e', '#cd0e1a'),
      )
    }
    c.restore()
  }
  function knife(x, y, a, trail = true) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    if (trail) {
      const col = rapid > 0 ? '#ff991c' : '#16ebff'
      c.globalCompositeOperation = 'lighter'
      poly(
        [
          [-3, 1],
          [0, 55],
          [3, 1],
        ],
        grad(1, 55, col, '#ffffff00'),
      )
      poly(
        [
          [-1.3, 3],
          [0, 45],
          [1.3, 3],
        ],
        grad(3, 42, 'white', '#ffffff00'),
      )
      c.globalCompositeOperation = 'source-over'
    }
    rect(-1.6, 1, 3.2, 8, 1, '#493129', '#100f16')
    rect(-3.3, 1, 6.6, 2, 1, gold, '#552500', 0.6)
    poly(
      [
        [0, -14],
        [3.7, -2],
        [2, 1],
        [-2, 1],
        [-3.7, -2],
      ],
      '#eafcff',
      '#20334a',
      1,
    )
    poly(
      [
        [0, -13],
        [3.3, -2],
        [0, 1],
      ],
      '#506785',
    )
    rect(-2, 7, 4, 3, 1, gold, '#45220c', 0.6)
    c.restore()
  }
  function drawFx(f, b) {
    const { x, y, t } = f
    c.save()
    c.translate(x, y)
    c.globalAlpha = Math.max(0, 1 - t * 2)
    if (f.type === 'arc' || f.type === 'bolt') {
      let pts = Array.from({ length: 12 }, (_, i) => [
        Math.sin(i * 43 + x) * 7 + (i * ((f.endX ?? x) - x)) / 11,
        (i * ((f.endY ?? 0) - y)) / 11,
      ])
      line(pts, '#8276ff', 9)
      line(pts, 'white', 3)
    } else {
      if (t < 0.19)
        for (let i = 0; i < 8; i++) {
          c.rotate(pi / 4)
          poly(
            [
              [0, 0],
              [12 * t, -2],
              [i % 2 ? 17 : 8 + t * 90, 0],
              [2, 2],
            ],
            '#fffccd',
            '#ffad17',
            0.7,
          )
        }
      fxArt.impact(f, b)
      if (f.crit && !fxArt.reduced.matches) {
        const scale = 1 + 0.36 * Math.sin(Math.min(1, t * 6) * pi)
        c.scale(scale, scale)
      }
      words(
        f.crit ? '✦' + f.n : f.n,
        6,
        -13 - 56 * t,
        f.crit ? 19 : 14,
        f.crit ? gold : f.type === 'wall' ? '#ff7556' : white,
      )
    }
    c.restore()
  }
  function frame(x, y, w, h, r, fill) {
    rect(x - 1, y, w + 2, h + 3, r, '#562e16', '#49260f', 1)
    rect(x, y, w, h, r, grad(y, h, '#fff9bc', '#fcaa28', '#ffe68b', '#b56512'))
    rect(x + 2, y + 2, w - 4, h - 4, r - 2, fill, '#7c421e', 1)
  }
  function badge(i, b, names) {
    const cd = b.cd,
      skillTime = [9, 13, b.p.boltTime, b.p.cooldown]
    c.save()
    c.translate(57 + i * 82, 574)
    const cols = [
      ['#ff962e', '#bd2633', '#73182b'],
      ['#68f5ff', '#008ee7', '#10318a'],
      ['#dc94ff', '#9135e5', '#33106f'],
      ['#ffed7d', '#fa8e1a', '#821241'],
    ][i]
    frame(-28, -28, 56, 56, 12, grad(-26, 51, ...cols))
    poly(
      [
        [-23, -16],
        [-17, -24],
        [18, -24],
        [23, -16],
        [21, -10],
        [-21, -4],
      ],
      '#ffffff23',
    )
    c.save()
    c.shadowColor = 'white'
    c.shadowBlur = 8
    if (!i) {
      for (let j = -1; j <= 1; j++) {
        c.save()
        c.translate(j * 10, 1 + Math.abs(j) * 3)
        c.scale(1.35, 1.35)
        knife(0, 0, j * 0.44, false)
        c.restore()
      }
    }
    if (i === 1)
      for (let j = 0; j < 6; j++) {
        c.rotate(pi / 3)
        line(
          [
            [0, 0],
            [0, -19],
          ],
          'white',
          2.7,
        )
        line(
          [
            [-6, -15],
            [0, -10],
            [6, -15],
          ],
          '#eaffff',
          2,
        )
      }
    if (i === 2)
      poly(
        [
          [9, -21],
          [-14, 3],
          [-2, 3],
          [-10, 21],
          [15, -6],
          [3, -5],
        ],
        '#ffed8a',
        'white',
        2,
      )
    c.restore()
    if (i === 3) {
      hero(b.h, 0, 0, 0, 62, 1)
      if (b.charge < 100) words(Math.floor(b.charge) + '%', 0, 7, 15)
    }
    if (cd[i] > 0) {
      c.fillStyle = '#120f37b8'
      c.beginPath()
      c.moveTo(0, 0)
      c.arc(0, 0, 25, -pi / 2, -pi / 2 + (2 * pi * cd[i]) / skillTime[i])
      c.fill()
      words(Math.ceil(cd[i]), 0, 0, 21)
    }
    words(names[i], 0, 36, 12)
    c.restore()
  }
  function weapon(w, x, y, a, spin = 0) {
    if (!w) return knife(x, y, a)
    c.save()
    c.translate(x, y)
    c.rotate(a)
    poly(
      [
        [-6, 0],
        [0, 65],
        [6, 0],
      ],
      grad(0, 65, w === 1 ? '#ff9803' : '#9bfbff', '#ffffff00'),
    )
    if (w === 1) {
      c.rotate(spin)
      rect(-2, -10, 4, 24, 2, '#a6461c', '#46253b')
      for (let j of [-1, 1]) {
        c.save()
        c.scale(j, 1)
        poly(
          [
            [0, -9],
            [12, -15],
            [15, -7],
            [13, 3],
            [0, -3],
          ],
          '#afecff',
          '#362038',
          1.6,
        )
        poly(
          [
            [0, -9],
            [10, -12],
            [11, -2],
            [0, -4],
          ],
          '#406699',
          gold,
          1,
        )
        c.restore()
      }
      rect(-3, -10, 6, 7, 3, gold)
    } else {
      poly(
        [
          [-33, 8],
          [-20, -3],
          [0, -9],
          [20, -3],
          [33, 8],
          [15, 1],
          [0, -1],
          [-15, 1],
        ],
        '#28deff',
        white,
        1.4,
      )
      poly(
        [
          [0, -22],
          [4, 0],
          [0, 5],
          [-4, 0],
        ],
        white,
        '#235996',
        1,
      )
      rect(-1.5, 0, 3, 13, 1, '#39365b')
      rect(-8, 1, 16, 3, 1, gold, '#763716')
    }
    c.restore()
  }
  function terrain(ch) {
    if (!ch) return c.drawImage(bg, 0, 0, 360, 640)
    const w = maps.width / 2,
      h = maps.height / 2
    c.drawImage(maps, ((ch - 1) % 2) * w + 2, Math.floor((ch - 1) / 2) * h + 2, w - 4, h - 4, 0, 0, 360, 640)
  }
  function icon(h, w) {
    const tmp = document.createElement('canvas')
    tmp.width = tmp.height = 156
    const ctx = tmp.getContext('2d')
    if (h != null) {
      portrait(ctx, h, 0, -36, -23, 228)
    } else {
      c.save()
      c.translate(39, 39)
      c.scale(w === 2 ? 1 : 1.5, w === 2 ? 1 : 1.5)
      weapon(w, 0, 0, 0.65)
      c.restore()
      ctx.drawImage(c.canvas, 0, 0, 156, 156, 0, 0, 156, 156)
      c.clearRect(0, 0, 78, 78)
    }
    return tmp.toDataURL()
  }
  function draw(b) {
    time = b.time
    rapid = b.rapid
    terrain(b.chapter)
    c.save()
    fxArt.camera(b)
    fxArt.aura(b)
    if (b.frost > 0 || (b.special > 0 && b.h === 1)) rect(0, 0, 360, 490, 0, '#20cfff40')
    if (b.special > 0 && b.h === 5) {
      c.save()
      c.translate(180, 206)
      c.rotate(time * 4)
      for (let i = 0; i < 6; i++) {
        c.rotate(pi / 3)
        poly(
          [
            [0, 0],
            [34, -70],
            [85, -51],
            [41, -51],
          ],
          '#7629cb9a',
        )
      }
      rect(-30, -30, 60, 60, 30, '#160921', '#ffa6ff', 3)
      c.restore()
    }
    for (const p of b.pools) {
      const r = p.radius
      rect(
        p.x - r,
        p.y - r,
        r * 2,
        r * 2,
        r,
        p.ice ? '#48daff66' : '#ff581952',
        p.ice ? '#c8ffff' : '#ffbb43',
        2,
      )
      for (let i = -2; i <= 2; i++) {
        const x = p.x + i * 15,
          y = p.y + 8 * Math.sin(time * 8 + i)
        poly(
          [
            [x - 5, y + 8],
            [x + 3, y - (p.ice ? 28 : 14)],
            [x + 6, y + 7],
          ],
          p.ice ? '#dcffff' : '#ffda5c',
        )
      }
    }
    if (b.crystal) {
      poly(
        [
          [180, 353],
          [197, 375],
          [180, 398],
          [163, 375],
        ],
        '#51c9ed',
        '#fff',
        3,
      )
      poly(
        [
          [180, 353],
          [180, 398],
          [163, 375],
        ],
        '#b1ffff',
      )
      words('水晶 ' + b.crystal, 180, 402, 13)
    }
    for (const e of [...b.foes].sort((a, z) => a.y - z.y)) enemy(e, b)
    for (const p of b.shots) {
      fxArt.trail(p, b)
      c.save()
      c.translate(p.x, p.y)
      if (p.shadow || p.orbit) rect(-9, -9, 18, 18, 9, p.shadow ? '#7023abbb' : '#ffe052ac', '#fffaca')
      if (p.fragment) c.scale(0.65, 0.65)
      weapon(b.w, 0, 0, Math.atan2(p.dx, -p.dy), p.age * 15)
      c.restore()
    }
    const surge = b.fx.findLast((f) => f.type === 'skill' && f.i === 3)
    const k = Math.floor((b.cast || (time * 0.6) % 1) * 24)
    for (const x of b.special > 0 && b.h === 3
      ? b.art === 2
        ? [56, 118, 242, 304, 180]
        : [97, 263, 180]
      : [180]) {
      c.globalAlpha = x === 180 ? 1 : 0.65
      const wind = surge && !fxArt.reduced.matches ? Math.sin((pi * surge.t) / 0.44) : 0
      hero(
        b.h,
        b.cast || wind ? 0 : 1,
        x,
        455 - 9 * wind,
        84 + 10 * wind,
        wind ? Math.floor(surge.t * 52) : k,
        b.facing,
      )
    }
    if (b.aim) {
      line(
        [
          [180, 447],
          [b.aim.x, b.aim.y],
        ],
        '#fffc',
        1.5,
      )
      mark(b.aim.x, b.aim.y, 14)
    }
    const names = ['疾射', '冰封', '落雷', R.heroes[b.h][3]]
    for (const f of b.fx) {
      if (f.type === 'turret') {
        const q = Math.min(1, f.t * 7)
        const x = f.x + (f.endX - f.x) * q,
          y = f.y + (f.endY - f.y) * q
        line(
          [
            [x - (f.endX - f.x) * 0.12, y - (f.endY - f.y) * 0.12],
            [x, y],
          ],
          gold,
          3,
        )
        rect(x - 3, y - 3, 6, 6, 3, white)
      } else if (f.type === 'interrupt' || f.type === 'rage')
        words(f.type === 'rage' ? '狂怒 · 援军' : '施法打断', 180, 136 - f.t * 55, 18, gold)
      else if (f.type === 'heal') words('✚', f.x, f.y - f.t * 54, 22, '#68ff99')
      else if (f.type === 'skill') words(names[f.i], 180, 396 - f.t * 70, 21, gold)
      else if (f.type === 'boom') {
        const r = f.r * (0.4 + f.t * 1.4)
        rect(f.x - r, f.y - r, 2 * r, 2 * r, r, '#ff9b141a', '#ffdc6599', 3)
      } else if (f.type !== 'throw') drawFx(f, b)
    }
    c.restore()
    rect(0, 0, 360, 76, 0, grad(0, 76, '#0e183bd9', '#0e183b00'))
    words(
      b.mode === 'endless'
        ? '无尽 · 第 ' + b.wave + ' 波'
        : (b.mode === 'daily' ? '每日 ' : b.mode === 'replay' ? '重玩 ' : '') +
            '第 ' +
            b.stage +
            ' 关' +
            (b.event ? ' · ' + b.event.name : ''),
      180,
      17,
      16,
    )
    words('◆ ' + b.coins, 45, 24, 15, gold)
    frame(99, 30, 162, 14, 6, '#1c243d')
    rect(102, 33, 156 * (b.survival ? b.time / 60 : b.kills / b.limit), 8, 4, '#72dc58')
    words(b.survival ? '坚持 ' + Math.ceil(60 - b.time) + ' 秒' : b.kills + ' / ' + b.limit, 180, 37, 11)
    const leaders = b.foes.filter((e) => e.boss && !e.dead)
    const boss = leaders.find((e) => e.windup) || leaders[0]
    if (leaders.length === 2)
      leaders.forEach((v, i) => {
        const x = 94 + i * 172
        frame(x - 80, 53, 160, 18, 7, '#291c37')
        rect(x - 77, 56, (154 * v.hp) / v.max, 12, 5, i ? '#ce4a26' : '#c68b14')
        words(v.boss + ' ' + Math.ceil((100 * v.hp) / v.max) + '%', x, 62, 12)
      })
    else if (boss) {
      frame(90, 53, 180, 18, 7, '#291c37')
      rect(
        93,
        56,
        (174 * boss.hp) / boss.max,
        12,
        5,
        ['#da5226', '#d13b14', '#2789ca', '#238654', '#8c45c6'][b.chapter],
      )
      words(
        (boss.enraged ? 'Ⅱ ' : 'Ⅰ ') + boss.boss + '  ' + Math.ceil((100 * boss.hp) / boss.max) + '%',
        180,
        62,
        12,
      )
    }
    if (boss?.windup) {
      const move = ['冲锋', '震地', '寒甲', '再生', '狂暴'][boss.style ?? b.chapter]
      rect(76, 76, 208, 22, 10, '#85203c', '#ffb265')
      words(move + ' ' + boss.windup.toFixed(1) + ' 秒 · 落雷可打断', 180, 87, 13)
    }
    const wave = b.waves[0]
    if (wave && wave.count > 1 && wave.time - b.time <= 2) {
      frame(70, 51, 220, 22, 9, '#592030')
      words(
        '突袭 ' +
          Math.ceil(wave.time - b.time) +
          (b.chapter && b.local > 3 ? ' 秒 · 瞄准或冰封破盾' : ' 秒 · 集火红标，冰封延缓'),
        180,
        62,
        12,
        '#ffe6a4',
      )
    }
    for (const e of b.foes) {
      if (e.dead || !(e.siege > 0)) continue
      const y = e.y - (e.big ? 68 : 53)
      const x = Math.max(29, Math.min(331, e.x))
      const frozen = b.frost > 0 || e.freeze > 0 || e.stun > 0 || (b.special > 0 && [1, 4, 5].includes(b.h))
      const color = frozen ? '#15598e' : '#a51331'
      rect(x - 26, y - 9, 52, 18, 8, color, '#ffdf91', 1.4)
      poly(
        [
          [x - 5, y + 8],
          [x + 5, y + 8],
          [e.x, y + 14],
        ],
        color,
      )
      words((frozen ? '停 ' : '攻 ') + (Math.ceil(e.siege * 10) / 10).toFixed(1), x, y, 12, white, 2)
    }
    if (b.special > 0) words(names[3] + '  ' + Math.ceil(b.special) + ' 秒', 293, 477, 12, gold)
    rect(0, 486, 360, 154, 0, grad(486, 154, '#18193600', '#1d1a30e0', '#131427'))
    frame(59, 503, 242, 19, 8, '#341c2c')
    rect(62, 506, (236 * b.life) / b.p.hp, 13, 6, grad(506, 13, '#ffa979', '#ef3438', '#ae182c'))
    if (b.shield) words('盾 ' + b.shield, 180, 492, 12, '#91faff')
    if (b.turret)
      for (const x of [35, 325]) {
        rect(x - 12, 445, 24, 12, 4, '#422137', gold)
        line(
          [
            [x - 10, 451],
            [x, 440],
            [x + 10, 451],
          ],
          gold,
          3,
        )
        line(
          [
            [x, 451],
            [x, 432],
          ],
          white,
          3,
        )
      }
    words('防线  ' + b.life + ' / ' + b.p.hp, 180, 512, 12)
    for (let i = 0; i < 4; i++) badge(i, b, names)
    const tip = b.teaching ? require('./lessons').tip(b) : null
    if (tip) {
      rect(39, 315, 282, 31, 15, '#182548ed', '#ffe99e')
      words(tip, 180, 330, 13, gold)
    }
  }
  // 每人两行，每行 24 帧，头像与营地共用同一正面模型。
  function portrait(ctx, h, k, x, y, size) {
    if (team) return ctx.drawImage(team(h, k), x, y, size, size)
    const sheet = h === 0 && ranger ? ranger : idle
    const z = sheet.width / 24
    ctx.drawImage(sheet, (k % 24) * z, (2 * h + Math.floor(k / 24)) * z, z, z, x, y, size, size)
  }
  function lobby(h, k = 0) {
    const w = atlas.width / 2
    const world = h === undefined
    c.drawImage(atlas, world ? w + 2 : 0, 0, w - 3, atlas.height, 0, 0, 360, 640)
    if (world) return
    c.save()
    c.translate(180, 387)
    c.scale(1, 0.22)
    const sh = c.createRadialGradient(0, 0, 0, 0, 0, 64)
    sh.addColorStop(0, '#41210acf')
    sh.addColorStop(1, '#45241200')
    rect(-64, -64, 128, 128, 0, sh)
    c.restore()
    portrait(c, h, k, 80, 220, 200)
  }
  return {
    icon,
    terrain,
    draw,
    lobby,
    enemyIcon(id) {
      const boss = id.startsWith('boss')
      const big = id === 'elite' || boss
      const tmp = document.createElement('canvas')
      tmp.width = tmp.height = 140
      const ctx = tmp.getContext('2d')
      if (monsters) {
        const frame = monsters(
          {
            trait: Object.hasOwn(traits, id) ? id : null,
            kind: big ? 'elite' : ['guard', 'runner'].includes(id) ? id : 'normal',
            boss: boss ? id : null,
          },
          boss ? Number(id.slice(4)) : 0,
          0,
          0,
        )
        ctx.drawImage(frame, 0, 0, 140, 140)
      } else ctx.drawImage(sprites, 0, (big ? 5 : 2) * 192, 192, 192, 0, 0, 140, 140)
      return tmp.toDataURL()
    },
    preview(canvas, h) {
      const ctx = canvas.getContext('2d')
      const start = performance.now()
      let prev = -1
      function animate(now) {
        if (!canvas.isConnected) return
        const tick = Math.floor((now - start) * 0.024) % 96
        if (tick !== prev) {
          prev = tick
          ctx.clearRect(0, 0, 512, 256)
          ctx.drawImage(team(h, Math.floor(tick / 2), true), 0, 0)
          ctx.drawImage(team(h, 48 + ((tick + 24) % 48), true), 256, 0)
        }
        requestAnimationFrame(animate)
      }
      requestAnimationFrame(animate)
    },
    setRanger(sheet, enemies) {
      team = enemies ? require('../赤焰游侠/全队')() : null
      monsters = enemies
      ranger = sheet
    },
  }
}
