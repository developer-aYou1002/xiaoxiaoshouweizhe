// 使用战役的原始画布和事件循环，只替换赤焰游侠的渲染资源。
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
  function choose(value) {
    bar.querySelectorAll('button').forEach((el, i) => el.setAttribute('aria-pressed', String(i === value)))
    change(sheets[value - 1] || null)
  }
  bar.onclick = (e) => {
    const el = e.target.closest('button')
    if (el) choose(Number(el.value))
  }
  choose(1)
}
