// 与战役的角色编号一致。焰心使用原有配色，其余五人共享动作和脸部比例。
const looks = [
  null,
  ['#19335d', '#238fea', '#374ab1', '#76eaff', '#b6edff', '#ffffff', '#1766af', '#48f6ff', '#254278'],
  ['#402339', '#5977a3', '#28385f', '#bde6ff', '#ed841d', '#ffd063', '#aa4418', '#ffcd32', '#283357'],
  ['#31173f', '#8447cb', '#452477', '#db8efa', '#372249', '#653775', '#782471', '#fc70cb', '#242040'],
  ['#203d39', '#54b445', '#187155', '#c4f35b', '#862f25', '#d76630', '#0c7256', '#89ed7c', '#1e5550'],
  ['#33172f', '#54355c', '#2c1c3b', '#b36cab', '#d7adee', '#ffeafa', '#a80c40', '#ff5475', '#371e44'],
]
module.exports = function costume(id) {
  if (!id) return null
  const [line, red, dark, light, hair, shade, iris, gleam, navy] = looks[id]
  const { sin, PI } = Math,
    gold = '#ffc03b',
    white = '#fff6df',
    ruby = '#ef2841'
  function decorate({ path, mark, oval, at, gem, flower }) {
    const sides = (fn) => {
      for (const s of [-1, 1]) at(0, 0, 0, () => fn(s), s, 1)
    }
    function snow() {
      for (let i = 0; i < 6; i++)
        at(0, 0, (i * PI) / 3, () => mark('M0 0V-23M-6 -18L0 -12L6 -18', white, 3.7))
      oval(0, 0, 5, 5, light, white, 2)
    }
    function leaf(x, y, r, size = 1) {
      at(
        x,
        y,
        r,
        () => {
          path('M0 3Q-24 -8 0 -39Q24 -8 0 3Z', light, line, 2.7)
          path('M0 1L0 -36Q18 -9 0 1', red, null)
          mark('M0 1V-25M0 -10L-6 -17', white, 1.8)
        },
        size,
        size,
      )
    }
    function sigil() {
      if (id === 1) snow()
      if (id === 2) path('M2 -23L-20 4H-5L-13 25L20 -6H5L16 -23Z', gold, line, 3)
      if (id === 3) {
        path('M9 -21A23 23 0 1 0 24 9Q-9 15 9 -21Z', gold, line, 2.6)
        gem(13, -8, 0.86)
      }
      if (id === 4) {
        leaf(0, 22, 0.22, 1.18)
        flower(-14, 10, 0.1)
      }
      if (id === 5) {
        path('M-28 -14L-8 -8L0 -23L8 -8L28 -14L16 9L0 23L-16 9Z', ruby, line, 3)
        path('M0 -11L9 0L0 15L-9 0Z', gold, null)
        oval(0, 1, 3, 9, line)
      }
    }
    function behind(w, flick) {
      if (id === 4)
        sides((s) => {
          at(62, 6, sin(w + s) * 0.05, () => {
            path('M-8 -14L33 -32Q25 -2 3 10Z', '#ffdfb7')
            path('M2 -10L21 -21L8 -6Z', '#f19379', null)
            gem(12, 3, 0.62)
          })
        })
      if (id === 5)
        sides(() => {
          path('M44 3Q112 -23 75 -77Q76 -49 43 -41Z', ruby, line, 4)
          path('M57 -9Q83 -23 84 -44Q97 -21 51 2Z', '#9d1439', null)
          mark('M60 -26Q82 -39 78 -59', '#ff8266', 4)
          path('M47 -42L70 -18L61 -9L42 -29Z', gold)
        })
      if (id === 3)
        sides((s) => {
          at(46, -36, s * (0.08 * sin(2 * w + s) + 0.06 * flick), () => {
            path('M-26 1Q-18 -27 17 -44Q25 -19 19 18Z', red)
            path('M-12 -5L12 -31L15 8Z', '#fa81b2', line, 2.5)
            mark('M0 -8L10 -22', white, 2)
          })
        })
      if (id === 2)
        sides(() => {
          path('M48 -19L90 -51L82 -29L96 -34L78 -12L88 -13Q74 4 53 5Z', white)
          path('M51 -7L83 -27L64 -6L78 -10L62 1Z', gold, null)
        })
    }
    function crown(w, back, flick) {
      if (id === 1) {
        // 帽檐、帽尖和绒球独立摆动。
        at(0, -31, 0.045 * sin(w) + 0.07 * flick, () => {
          path('M-66 0Q-40 -32 -13 -49Q7 -67 57 -34L39 -27Q30 -37 24 -33L65 0Z', red)
          path('M-48 -12Q-4 -79 42 -39Q14 -46 2 -36L-13 -14Z', light, null)
          path('M0 -5Q8 -17 22 -34L63 1Z', dark, null)
          path('M-59 -6Q0 -22 60 -7L70 4H-71Z', gold)
          path('M-91 3Q-79 -4 -51 -3Q-1 -8 59 -3Q91 -2 92 4Q90 14 0 10Q-95 17 -91 3Z', light)
          mark('M-75 3Q-24 -2 18 2', white, 3)
          oval(53, -31 + 4 * sin(w), 11, 11, white, line, 3)
          oval(50, -35 + 4 * sin(w), 4, 3, 'white')
          at(0, 0, 0, snow, 0.59, 0.59)
        })
      }
      if (id === 2) {
        at(0, -49, 0.23 * sin(w) + 0.36 * flick, () => {
          path('M-10 2Q-19 -40 16 -37Q38 -36 40 -13L30 -19L31 -8Q17 -27 10 1Z', ruby)
          mark('M-5 -12Q0 -34 21 -30', '#ff8960', 4)
        })
        path('M-65 -10Q-51 -62 0 -60Q52 -62 66 -10L42 -24L0 -13L-45 -25Z', red)
        path('M-54 -28Q-34 -59 0 -56L-21 -31Z', light, null)
        path('M-63 -12Q-6 -38 63 -13L55 -23L12 -34L7 -57H-7L-11 -34L-54 -23Z', gold, line, 2.5)
        gem(0, -30, 1.1)
        sides(() => {
          oval(62, 4, 15, 19, gold, line, 3)
          oval(63, 5, 9, 12, navy)
          mark('M60 -1L67 4L61 10', light, 3)
        })
      }
      if (id === 3) {
        path('M-63 -22Q-16 -55 64 -23L56 -12Q2 -36 -56 -12Z', dark)
        mark('M-52 -24Q0 -45 55 -23', light, 3)
        gem(0, -31, 1)
        for (let i = 0; i < 2; i++) oval(65, 14 + i * 9, 4, 5, gold, line, 1.6)
        if (!back) {
          path('M-48 17Q-2 40 48 17L36 36Q-2 59 -39 34Z', navy, line, 2.7)
          mark('M-25 30Q-7 40 18 31', light, 2.6)
        }
      }
      if (id === 4) {
        sides((s) => {
          leaf(33, -34, 0.84 + 0.1 * sin(w + s), 1.08)
          leaf(12, -42, 0.42 + 0.12 * sin(w + s), 1.04)
        })
        leaf(0, -44, 0.12 * sin(w) + 0.16 * flick, 1.03)
        path('M-56 -20Q0 -48 56 -20L41 -32Q0 -55 -42 -32Z', gold, line, 2.4)
        flower(-42, -27, 0.23 * sin(w))
        flower(41, -28, 0.35)
        gem(0, -37, 0.87)
      }
      if (id === 5) {
        path('M-55 -27L-39 -51L-18 -43L0 -78L17 -43L40 -51L56 -27L0 -16Z', dark)
        path('M-55 -24L-44 -46L-17 -33L0 -57L17 -33L44 -46L55 -24L0 -15Z', gold, line, 2.4)
        path('M0 -47L12 -30L0 -13L-12 -30Z', ruby)
        mark('M0 -40L-5 -32', white, 3)
      }
      if (back) at(0, 6, 0.07 * sin(w), sigil, 0.98, 0.98)
    }
    return { behind, crown, sigil }
  }
  return { line, red, dark, light, hair, shade, iris, gleam, navy, decorate, id }
}
