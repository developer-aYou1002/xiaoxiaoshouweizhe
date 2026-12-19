const R = require('../src/campaign'),
  B = require('../src/battle')
function simulate(seed) {
  const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32
  const s = R.fresh(),
    runs = []
  s.auto = true
  while (s.cleared < 100 && runs.length < 180) {
    const h = R.heroes.findLastIndex((_, i) => R.unlocked(s, R.heroes, i))
    const w = R.weapons.findLastIndex((_, i) => R.unlocked(s, R.weapons, i))
    R.select(s, h, w)
    for (const id of ['power', 'speed', 'weapon', 'hero', 'hp', 'crit', 'burst']) R.buy(s, id)
    const b = B.battle(s, rng)
    while (b.state === 'play' && b.time < 90) {
      if (b.foes.some((e) => !e.dead && e.y > 230)) for (let i = 0; i < 3; i++) B.trigger(b, i)
      B.step(b, 1 / 120)
    }
    if (b.state === 'play') throw Error('超时 ' + b.stage)
    R.settle(s, b, rng)
    runs.push([b.stage, b.state, Math.round(b.time), b.life, b.h, b.w])
    if (s.pending) R.choose(s, s.pending.options[0])
  }
  return runs
}
module.exports = simulate
if (require.main === module)
  console.log(
    simulate(42)
      .filter((a) => a[0] % 10 === 0 || a[1] === 'lost')
      .slice(-15),
  )
