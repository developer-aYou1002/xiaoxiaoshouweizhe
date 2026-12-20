// 使用战役的原始画布和事件循环，全场模式同时替换守卫和怪物。
module.exports = async function selectModel(urls, change) {
  const sheets = await Promise.all(
    urls.map(async (src) => {
      const image = new Image()
      image.src = src
      await image.decode()
      return image
    }),
  )
  const bar = document.querySelector('#models')
  // 只保留一张二维图集，切换到其他版本时允许浏览器回收。
  let active, vectorSheet
  function choose(value) {
    if (active === value) return
    active = value
    bar.querySelectorAll('button').forEach((el, i) => el.setAttribute('aria-pressed', String(i === value)))
    const previous = vectorSheet
    vectorSheet = value >= 4 && value !== 7 ? require('./二维')(value) : null
    change(vectorSheet || sheets[value - 1] || null, value === 7 ? require('./怪物')() : null)
    if (previous) previous.width = 0
  }
  bar.onclick = (e) => {
    const el = e.target.closest('button')
    if (el) choose(Number(el.value))
  }
  const requested = Number(location.hash.slice(1))
  choose(location.hash && Number.isInteger(requested) && requested >= 0 && requested <= 7 ? requested : 4)
}
