// 刻在强化与工坊徽章上的两层图形。48 单位方框内留出圆角和高光。
const shapes = {
  multi: [
    '#75dcff',
    'M5 17L12 9L19 17L15 34H9ZM17 12L24 4L31 12L27 30H21ZM29 17L36 9L43 17L39 34H33Z',
    'M24 10V24M12 16V27M36 16V27',
  ],
  speed: ['#77efcb', 'M6 16L23 6L41 16V25L23 15L6 25ZM6 30L23 20L41 30V40L23 30L6 40Z', 'M11 18L23 11L35 18'],
  power: ['#ffd567', 'M6 25L14 11L26 6L41 16L38 32L21 42L8 35Z', 'M14 20L24 14M20 26L32 18M18 33L31 26'],
  pierce: ['#a1d7ff', 'M8 10H30V36H8ZM13 29L29 16L25 12L43 7L38 25L34 21L18 36Z', 'M21 26L34 14'],
  split: [
    '#e4a5ff',
    'M20 42V26L11 17L6 22V6H22L16 12L24 20L32 12L27 6H43V22L37 17L28 26V42Z',
    'M24 35V25L13 13',
  ],
  burn: [
    '#ff702c',
    'M22 4Q47 19 38 34Q29 46 16 40Q2 32 12 16L17 22Q25 14 22 4Z',
    'M19 34Q18 29 26 22Q33 33 26 37',
  ],
  ice: [
    '#6df9ff',
    'M24 4L30 14L42 14L36 24L42 34L30 34L24 44L18 34H6L12 24L6 14H18Z',
    'M24 11V37M12 17L36 31M12 31L36 17',
  ],
  shock: ['#ffdb59', 'M26 4L6 28H20L15 44L42 17H28L36 4Z', 'M26 10L17 21'],
  blast: [
    '#ff9238',
    'M6 30L16 24L7 9L22 15L28 4L31 16L43 14L36 25L42 37L27 33L19 43L17 32Z',
    'M23 19L19 25L27 27',
  ],
  return: [
    '#74f7cf',
    'M4 18L19 4V12Q45 8 41 29Q39 44 17 40V31Q34 35 32 25Q31 19 19 21V30Z',
    'M14 17Q30 12 35 20',
  ],
  bounce: ['#fe82bf', 'M5 7H13V24L29 12L24 7H42V25L36 20L13 39H5Z', 'M10 32L35 12'],
  nova: ['#fff28b', 'M23 3L29 17L44 19L32 29L36 44L23 36L10 44L14 29L3 19L18 17Z', 'M23 15L20 22L14 23'],
  vortex: ['#bc8cff', 'M39 9Q9 4 7 28Q18 20 24 23Q17 29 8 33Q29 47 40 21L31 23Z', 'M27 14L16 20'],
  blade: [
    '#9fe8ff',
    'M8 36L17 26L12 21L17 16L21 20L34 6L43 5L41 15L27 26L32 31L27 36L22 31L13 42Z',
    'M24 23L37 10',
  ],
  armor: ['#7ebaff', 'M5 16L15 6L24 12L33 6L43 16L36 22V35L24 43L12 35V22Z', 'M13 15L24 22L35 15M24 23V35'],
  charm: ['#ff94d9', 'M6 18L15 8H33L42 18L24 41Z', 'M11 18H36M24 11L19 18L24 34L29 18Z'],
}
const aliases = {
  fury: 'speed',
  execute: 'blade',
  fort: 'armor',
  bunker: 'armor',
  spark: 'burn',
  thunder: 'shock',
  turret: 'multi',
  thorns: 'pierce',
  ward: 'charm',
  repair: 'power',
}
module.exports = function insignia(id) {
  const [color, d, shine] = shapes[aliases[id] || id] || shapes.nova
  return (
    '<svg class="insignia" viewBox="0 0 48 48" aria-hidden="true"><path d="' +
    d +
    '" fill="' +
    color +
    '" stroke="#192039" stroke-width="3" stroke-linejoin="round"/><path d="' +
    shine +
    '" stroke="#fffdeb" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
  )
}
