// 营地独立骨骼姿态，正面沿 +Z。头部局部坐标中的表情随头骨一起运动。
window.idlePose = (style, { head, body, arms, legs, blade, cape, part, group, pipe, gold }) => {
  const { sin, cos, PI } = Math
  const hair = [0x682910, 0xb7eaff, 0xe28a1b, 0x432055, 0x914226, 0xd1bbef][style]
  const accent = [0xff5423, 0x53dbff, 0xffb319, 0xdd73fa, 0x99dc39, 0xff3132][style]
  const color = [0x914013, 0x2079ae, 0x2259a2, 0x9641c3, 0x188552, 0xb62147][style]
  const face = group(head, [0, -0.137, 0.58])
  const eyes = []
  blade.visible = false
  head.scale.setScalar(1.13)
  part(face, accent, [0, 0, -0.065], [0.712, 0.552, 0.3])
  part(face, hair, [0, 0, 0], [0.651, 0.491, 0.268])
  part(face, 0xffc694, [0, -0.058, 0.069], [0.6, 0.401, 0.26])
  for (const side of [-1, 1]) {
    const eye = group(face, [side * 0.251, -0.092, 0.312])
    eye.rotation.y = side * 0.195
    eyes.push(eye)
    part(eye, 0x291525, [0, 0, 0], [0.092, 0.131, 0.04])
    part(eye, color, [0, -0.053, 0.02], [0.076, 0.069, 0.023])
    part(eye, 0x1a1123, [0, 0.015, 0.026], [0.066, 0.093, 0.021])
    part(eye, 0xffffff, [-0.026, 0.057, 0.046], [0.031, 0.034, 0.012])
    part(eye, 0xfff3ca, [0.035, -0.047, 0.044], [0.013, 0.014, 0.006])
    part(face, 0xff866e, [side * 0.385, -0.206, 0.237], [0.079, 0.039, 0.018]).rotation.y = side * 0.38
    part(face, hair, [side * 0.246, 0.08, 0.305], [0.118, 0.024, 0.023]).rotation.z = side * 0.14
    part(face, hair, [side * 0.519, 0.04, 0.183], [0.079, 0.196, 0.074]).rotation.z = side * 0.21
    part(body, gold, [side * 0.336, 0.38, 0.337], [0.065, 0.063, 0.054])
  }
  for (let i = -1; i <= 1; i++) {
    part(
      face,
      hair,
      [i * 0.263, 0.25 - Math.abs(i) * 0.04, 0.224 - Math.abs(i) * 0.022],
      [0.189, 0.13, 0.085],
    ).rotation.z = 0.47
  }
  pipe(
    face,
    0x7d3228,
    [
      [-0.09, -0.231, 0.31],
      [0, -0.27, 0.303],
      [0.09, -0.231, 0.31],
    ],
    0.018,
  )
  part(head, gold, [0, 0.405, 0.63], [0.116, 0.139, 0.053], new T.OctahedronGeometry())
  part(head, accent, [0, 0.405, 0.68], [0.069, 0.09, 0.034], new T.OctahedronGeometry())
  return (t) => {
    const w = t * 2 * PI
    const breath = sin(2 * w),
      tilt = sin(w)
    const blink = Math.exp(-(((t - 0.625) / 0.025) ** 2))
    for (const eye of eyes) eye.scale.y = 1 - 0.94 * blink
    body.position.set(0.047 * tilt, 0.705 + 0.044 * breath, 0)
    body.rotation.set(0.018 * cos(w * 2), 0.095 * tilt, -0.026 * tilt)
    head.rotation.set(
      -0.12 + 0.038 * sin(2 * w - 0.65),
      -0.16 * tilt + 0.052 * sin(2 * w),
      0.076 * sin(w - 0.34),
    )
    arms.forEach(({ upper, elbow }, j) => {
      const sign = j * 2 - 1
      upper.rotation.set(-0.12 + sign * 0.105 * cos(w), 0, sign * (0.36 + 0.058 * sin(2 * w - 0.84)))
      elbow.rotation.x = -0.39 - 0.087 * cos(2 * w)
      legs[j].rotation.y = sign * 0.23
    })
    cape(2 * w, body.position.y, 0, tilt * 0.25)
  }
}
