window.dress = (i, { head: h, part, loft, pipe, gold, bone, cone, root }) => {
  const tint = [0, 0x248ee5, 0x40516e, 0x642399, 0x2a9745, 0x291a43][i]
  const trim = [0, 0x8bffff, gold, 0xff72dd, 0xd8ff46, 0xff292a][i]
  h.children.forEach((m, k) => m.material.color.set(k ? trim : tint))
  if (i === 1) {
    part(h, 0x2878cf, [0, 0.1, 0], [0.98, 0.093, 0.97])
    loft(h, tint, [
      [0.08, 0.81, 0.81],
      [0.3, 0.56, 0.57],
      [0.73, 0.32, 0.33, 0, 0.06],
      [1, 0.11, 0.13, 0, 0.25],
      [0.95, 0, 0, 0, 0.56],
    ])
    part(h, bone, [0.53, 0.91, 0], [0.112, 0.13, 0.11])
  }
  if (i === 2) part(h, 0xed3419, [0, 0.66, 0], [0.16, 0.35, 0.73])
  for (const side of [-1, 1]) {
    const horn = (x, y, a, w, l, color) =>
      (part(h, color, [x * side, y, -0.17], [w, l, w], cone).rotation.z = -side * a)
    if (i === 2) for (let k = 0; k < 3; k++) horn(0.74, 0.11 + k * 0.12, 1.3 - k * 0.35, 0.14, 0.34, bone)
    if (i === 3) horn(0.48, 0.48, 0.28, 0.33, 0.48, tint)
    if (i === 4) {
      horn(0.72, 0.08, 1.13, 0.2, 0.48, bone)
      for (let k = 0; k < 3; k++)
        part(
          h,
          k % 2 ? tint : trim,
          [side * (0.36 + 0.17 * k), 0.64 - 0.14 * k, -0.32],
          [0.13, 0.36, 0.087],
        ).rotation.z = -side * (0.32 + 0.32 * k)
    }
    if (i === 5)
      loft(h, 0xac3926, [
        [-0.21, 0.16, 0.2, 0, side * 0.62],
        [0.19, 0.27, 0.28, 0, side * 0.76],
        [0.56, 0.16, 0.18, 0, side * 0.94],
        [0.99, 0, 0, 0, side * 0.83],
      ])
  }
  part(h, gold, [0, -0.04, -0.68], [0.18, 0.235, 0.07])
  part(h, trim, [0, -0.04, -0.744], [0.12, 0.174, 0.055])
}
