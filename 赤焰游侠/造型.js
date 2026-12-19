// 三套头模共用游戏的身体、武器挂点、肩肘动作和披风模拟。
window.rangerModel = (
  v,
  { head: h, body, arms, legs, blade, cape, part, group, loft, pipe, gold, root, lobby },
) => {
  const fox = v === 2,
    dragon = v === 3
  const { sin, cos, PI } = Math
  const red = fox ? 0xf33b15 : dragon ? 0xb81027 : 0xe81416
  const trim = fox ? 0xffe5aa : dragon ? 0xf9a329 : 0xff5410
  const hair = fox ? 0xffc77b : dragon ? 0x362036 : 0x65241a
  const umber = 0x36152a
  const ivory = 0xfff3cc
  const iris = fox ? 0x28b29e : dragon ? 0xe43b19 : 0xc05810
  const jewel = (g, col, p, s) => part(g, col, p, s, new T.OctahedronGeometry())
  const size = fox ? 1.06 : dragon ? 1.04 : 1
  h.scale.setScalar(size)
  h.position.y = fox ? 1.105 : 1.15
  // 软帽的侧面与背面收成弧面，帽尖向后倾斜。
  loft(h, red, [
    [-0.69, 0, 0],
    [-0.63, 0.66, 0.58],
    [-0.5, 0.9, 0.75],
    [-0.27, 1, 0.823],
    [0.06, 0.967, 0.815],
    [0.35, 0.854, 0.76],
    [0.55, 0.69, 0.62, -0.04],
    [0.72, 0.48, 0.47, -0.1],
    [0.83, 0.3, 0.3, -0.17],
    [fox ? 0.87 : 1, 0.08, 0.12, -0.27],
    [fox ? 0.9 : 1.05, 0, 0, -0.33],
  ])
  const face = group(h, [0, -0.103, 0.604])
  part(face, trim, [0, 0.012, -0.04], [0.923, 0.749, 0.406])
  part(face, 0x721823, [0, 0, 0.033], [0.857, 0.679, 0.38])
  part(face, hair, [0, 0.004, 0.12], [0.813, 0.64, 0.354])
  part(face, fox ? 0xffdfb4 : 0xffc394, [0, -0.105, 0.229], [0.749, 0.523, 0.336])
  const eyes = [],
    ears = [],
    wings = []
  for (let side of [-1, 1]) {
    const x = side
    // 圆润的眼窝、虹膜、眼线和双高光。
    const eye = group(face, [x * 0.304, -0.129, 0.539])
    eye.rotation.y = x * 0.18
    eyes.push(eye)
    const ew = dragon ? 0.133 : 0.144
    part(eye, 0xffeedb, [0, 0, -0.026], [ew + 0.043, 0.21, 0.044])
    part(eye, 0x35121a, [0, 0.012, 0], [ew, 0.197, 0.049])
    part(eye, iris, [0, -0.042, 0.024], [ew - 0.014, 0.142, 0.034])
    part(eye, 0x2b1422, [0, 0.046, 0.038], [ew - 0.029, 0.137, 0.034])
    part(eye, 0xffdb80, [0.016, -0.127, 0.054], [0.06, 0.025, 0.009])
    part(eye, 0xffffff, [-0.042, 0.088, 0.07], [0.046, 0.051, 0.018])
    part(eye, 0xfff7dc, [0.052, -0.032, 0.07], [0.021, 0.022, 0.011])
    part(face, umber, [x * 0.316, 0.106, 0.52], [0.157, 0.033, 0.034]).rotation.z =
      x * (fox ? 0.02 : dragon ? 0.42 : 0.27)
    part(face, 0xff7a69, [x * 0.49, -0.295, 0.46], [0.085, 0.039, 0.017]).rotation.y = x * 0.39
    part(face, hair, [x * 0.656, 0.049, 0.316], [0.108, 0.268, 0.121]).rotation.z = x * 0.25
    part(body, gold, [x * 0.29, 0.45, 0.431], [0.095, 0.099, 0.062])
    part(body, trim, [x * 0.29, 0.45, 0.483], [0.06, 0.063, 0.025])
    legs[x > 0 ? 1 : 0].rotation.y = x * 0.25
    if (fox) {
      const ear = group(h, [x * 0.64, 0.43, 0])
      ears.push(ear)
      ear.scale.x = x
      loft(ear, red, [
        [-0.22, 0.36, 0.29],
        [0.07, 0.348, 0.24],
        [0.34, 0.24, 0.166, 0, 0.088],
        [0.61, 0.11, 0.09, 0, 0.195],
        [0.74, 0, 0, 0, 0.206],
      ])
      loft(ear, ivory, [
        [0, 0.232, 0.053, 0.241],
        [0.23, 0.163, 0.057, 0.186, 0.076],
        [0.52, 0, 0, 0.098, 0.174],
      ])
      part(ear, 0xf68971, [0.08, 0.198, 0.235], [0.081, 0.147, 0.026]).rotation.z = -0.35
      for (let k = 0; k < 3; k++)
        part(h, ivory, [x * (0.92 - 0.05 * k), -0.22 - 0.113 * k, 0.29], [0.216, 0.106, 0.132]).rotation.z =
          x * (0.46 - k * 0.36)
      for (let i = 0; i < 2; i++)
        part(
          h,
          ivory,
          [x * (0.55 + i * 0.13), 0.21 - i * 0.023, -0.675 + i * 0.092],
          [0.048, 0.21, 0.054],
        ).rotation.z = -x * 0.48
    } else if (dragon) {
      const horn = group(h, [x * 0.7, 0.385, 0.022])
      horn.scale.x = x
      loft(horn, 0xffc452, [
        [-0.14, 0.235, 0.22],
        [0.155, 0.232, 0.185, 0, 0.09],
        [0.38, 0.155, 0.136, -0.045, 0.242],
        [0.61, 0.085, 0.079, -0.114, 0.32],
        [0.82, 0, 0, -0.18, 0.265],
      ])
      part(horn, 0x592038, [0, -0.04, 0], [0.268, 0.129, 0.273]).rotation.z = -0.55
      const wing = group(body, [x * 0.4, 0.36, -0.46])
      wing.scale.x = x
      wings.push(wing)
      const shape = new T.Shape()
      shape.moveTo(0, 0)
      shape.quadraticCurveTo(0.38, 0.62, 1.03, 0.62)
      shape.quadraticCurveTo(0.81, 0.34, 1.02, 0.04)
      shape.quadraticCurveTo(0.68, 0.18, 0.62, -0.19)
      shape.quadraticCurveTo(0.37, 0, 0.23, -0.31)
      shape.lineTo(0, 0)
      part(
        wing,
        0x97223d,
        [0, 0, 0],
        [1, 1, 1],
        new T.ExtrudeGeometry(shape, {
          depth: 0.064,
          bevelSegments: 3,
          bevelThickness: 0.032,
          bevelSize: 0.035,
        }),
      )
      pipe(
        wing,
        0x44203f,
        [
          [0, 0, 0],
          [0.38, 0.4, 0],
          [1.03, 0.62, 0],
        ],
        0.072,
      )
      pipe(
        wing,
        trim,
        [
          [0.21, 0.2, -0.05],
          [0.5, 0.12, -0.05],
          [0.615, -0.15, -0.05],
        ],
        0.035,
      )
    } else {
      pipe(
        h,
        0xff8120,
        [
          [x * 0.88, -0.42, -0.29],
          [x * 0.67, -0.36, -0.632],
          [x * 0.35, -0.27, -0.79],
          [0, -0.105, -0.85],
        ],
        0.042,
      )
    }
  }
  for (let i = -1; i < 2; i++) {
    const m = part(
      face,
      hair,
      [i * 0.334, 0.311 - Math.abs(i) * 0.018, 0.393 - 0.078 * Math.abs(i)],
      [0.283, 0.153, 0.12],
    )
    m.rotation.z = i === 1 ? -0.34 : 0.4
  }
  part(face, hair, [-0.164, 0.337, 0.467], [0.312, 0.13, 0.108]).rotation.z = 0.34
  pipe(
    face,
    umber,
    [
      [-0.125, -0.32, 0.535],
      [-0.045, -0.371, 0.516],
      [0.045, -0.371, 0.516],
      [0.125, -0.32, 0.535],
    ],
    0.024,
  )
  jewel(h, gold, [0, 0.541, 0.782], [0.152, 0.145, 0.085])
  jewel(h, dragon ? 0x2af9df : 0xff7311, [0, 0.543, 0.851], [0.103, 0.109, 0.04])
  if (dragon) {
    for (let i = 0; i < 4; i++)
      jewel(h, 0xff8023, [0, 0.89 - i * 0.246, -0.4 - 0.176 * i], [0.119, 0.254, 0.224])
  } else if (!fox) {
    jewel(h, gold, [0, -0.083, -0.853], [0.191, 0.234, 0.094])
    jewel(h, 0xff4203, [0, -0.08, -0.93], [0.114, 0.155, 0.046])
  }
  // 尾巴、帽耳与翼根单独跟随躯干。
  const tail = group(body, [0, 0.022, -0.39])
  tail.visible = fox
  if (fox) {
    part(tail, red, [0.48, 0.162, -0.28], [0.595, 0.262, 0.265]).rotation.z = 0.257
    part(tail, ivory, [0.933, 0.36, -0.28], [0.354, 0.22, 0.239]).rotation.z = 0.55
  }
  const flame = group(blade, [0, 0.515, 0])
  loft(flame, 0xff6211, [
    [0, 0.02, 0.025],
    [0.127, 0.103, 0.065, 0, 0.05],
    [0.258, 0.064, 0.046, 0, 0.033],
    [0.409, 0, 0, 0, -0.068],
  ])
  part(flame, 0xffd52a, [0.031, 0.143, 0.04], [0.044, 0.113, 0.047])
  function swing(w, strike, prep) {
    ears.forEach(
      (e, j) => (e.rotation.z = (j ? 1 : -1) * (-0.13 + 0.06 * sin(w) + 0.3 * strike - 0.17 * prep)),
    )
    wings.forEach((e) => (e.rotation.x = 0.19 + 0.23 * cos(w) - 0.5 * strike))
    tail.rotation.z = 0.19 * sin(w)
    flame.scale.y = 0.86 + 0.14 * cos(3 * w)
  }
  function idle(t) {
    const w = 2 * PI * t
    const beat = sin(2 * w)
    const blink = Math.exp(-(((t - 0.625) / 0.025) ** 2))
    eyes.forEach((e) => (e.scale.y = 1 - 0.955 * blink))
    body.position.set(0.044 * sin(w), 0.698 + 0.041 * beat, 0)
    body.rotation.set(0, 0.082 * sin(w), -0.024 * sin(w))
    h.rotation.set(-0.11 + 0.028 * sin(2 * w - 0.6), -0.13 * sin(w), 0.079 * sin(w - 0.25))
    arms[1].upper.rotation.set(-0.21, 0, 0.49 + 0.056 * beat)
    arms[1].elbow.rotation.set(-0.76, 0, -0.59)
    const { upper, elbow, hand } = arms[0]
    upper.rotation.set(-0.41, 0, -1.14 - 0.067 * beat)
    elbow.rotation.set(-0.76, 0, -1.17)
    hand.quaternion.copy(body.quaternion).multiply(upper.quaternion).multiply(elbow.quaternion).invert()
    blade.position.set(-0.05, 0.08, 0.072)
    blade.scale.setScalar(1.16)
    blade.rotation.z = 0.51 + 0.056 * cos(2 * w)
    cape(2 * w, body.position.y, 0, 0)
    swing(w, 0, 0)
  }
  return { idle, swing }
}
