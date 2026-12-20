// 原创八小节循环。每拍分两格，音高以 MIDI 半音计，null 表示休止。
const tracks = [
  [
    '风铃营地',
    90,
    60,
    [0, -5, -3, -7],
    [4, 7, 12, null, 9, 7, 4, null, 2, 4, 7, 9, 7, null, 2, null],
    'sine',
  ],
  ['青风行军', 112, 62, [0, 5, 7, 0], [0, 7, 4, 7, 9, null, 7, 4, 0, 2, 4, 7, 4, 2, 0, null], 'triangle'],
  [
    '峡谷追逐',
    126,
    57,
    [0, -2, -5, -7],
    [0, 3, 7, 0, 10, 7, 3, 7, 12, null, 10, 7, 5, 3, 2, null],
    'triangle',
  ],
  [
    '冰湖星光',
    104,
    65,
    [0, -3, -5, -7],
    [12, null, 7, 9, 4, null, 2, 7, 9, null, 12, 14, 16, 14, 12, null],
    'sine',
  ],
  [
    '林间跃步',
    118,
    59,
    [0, 3, 5, -2],
    [0, null, 7, 10, 12, 10, 7, null, 3, 5, 7, null, 10, 7, 5, 3],
    'triangle',
  ],
  [
    '永夜巡礼',
    128,
    55,
    [0, -4, -2, -5],
    [12, 7, 3, 0, 7, 3, 10, 7, 12, 14, 15, null, 14, 10, 7, null],
    'triangle',
  ],
  ['王座决战', 146, 55, [0, 1, 3, -2], [0, 0, 7, 0, 12, 7, 6, 3, 0, 0, 10, 7, 13, 12, 7, 6], 'sawtooth'],
]
const cues = {
  click: [0.045, 'sine', 610, 830],
  pick: [0.09, 'triangle', 523, 659, 784],
  unlock: [0.12, 'sine', 392, 523, 659, 784, 1047],
  win: [0.13, 'triangle', 523, 659, 784, 1047, 988, 1175, 1047],
  loss: [0.18, 'triangle', 392, 349, 311, 196],
  hit: [0.054, 'triangle', 186, 92],
  down: [0.06, 'sine', 470, 310, 185],
  knife: [0.045, 'sine', 1440, 860],
  axe: [0.076, 'triangle', 185, 76, 104],
  sword: [0.06, 'triangle', 990, 1480, 1980],
  rapid: [0.06, 'triangle', 440, 660, 880],
  freeze: [0.1, 'sine', 1200, 1600, 1800],
  bolt: [0.08, 'sawtooth', 180, 80, 64],
  flame: [0.065, 'triangle', 147, 220, 294, 440, 588],
  snow: [0.12, 'sine', 1046, 1568, 2093, 1975, 1568],
  storm: [0.066, 'sawtooth', 92, 196, 98, 392, 65],
  shade: [0.075, 'triangle', 784, 587, 392, 587, 784],
  thorn: [0.1, 'sine', 523, 659, 784, 988, 1175],
  void: [0.15, 'triangle', 330, 247, 165, 110, 55],
}
const castNames = ['rapid', 'freeze', 'bolt', 'flame', 'snow', 'storm', 'shade', 'thorn', 'void']
function note(ctx, bus, type, hz, when, length, volume, end = hz) {
  const osc = ctx.createOscillator(),
    env = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(hz, when)
  osc.frequency.exponentialRampToValueAtTime(end, when + length)
  const gain = volume * (type === 'sawtooth' ? 0.3 : 1)
  env.gain.setValueAtTime(0.0001, when)
  env.gain.linearRampToValueAtTime(gain, when + 0.009)
  env.gain.exponentialRampToValueAtTime(0.0001, when + length)
  osc.connect(env)
  env.connect(bus)
  osc.start(when)
  osc.stop(when + length + 0.01)
}
function beat(ctx, out, id, i, when) {
  const [, bpm, key, bass, melody, type] = tracks[id],
    tick = 30 / bpm
  const root = key + bass[Math.floor(i / 16) % 4]
  const freq = (n) => 440 * 2 ** ((n - 69) / 12)
  const n = melody[i % 16]
  if (n !== null)
    note(ctx, out, type, freq(root + n + (i >= 64 && i % 4 === 0 ? 12 : 0)), when, tick * 2.2, 0.047)
  if (i % 4 === 0) note(ctx, out, 'triangle', freq(root - 12), when, tick * 4, 0.07)
  if (i % 4 === 2) note(ctx, out, 'sine', freq(root + 7), when, tick * 2, 0.032)
  if (id && i % 4 === 0) note(ctx, out, 'sine', 130, when, 0.16, 0.095, 46)
  if (id && i % 4 === 2) note(ctx, out, 'triangle', 1400, when, 0.046, 0.022, 370)
  return tick
}
function sound(ctx, out, name, when) {
  const [len, type, ...tones] = cues[name]
  tones.forEach((hz, i) =>
    note(
      ctx,
      out,
      type,
      hz,
      when + i * len,
      len * 1.95,
      0.086,
      name === 'axe' || name === 'hit' ? hz * 0.45 : hz,
    ),
  )
}
module.exports = { tracks, cues, beat, sound, castNames }
