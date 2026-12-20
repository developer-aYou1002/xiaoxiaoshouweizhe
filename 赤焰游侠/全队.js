const costume = require('./守卫装扮')
const draw = require('./二维')
// 只为当前守卫按需绘制，切换时立即释放上一位的像素缓冲。
module.exports = function teamFrames() {
  let current, look
  const cache = new Map()
  return (hero, frame) => {
    if (hero !== current) {
      for (const canvas of cache.values()) canvas.width = 0
      cache.clear()
      current = hero
      look = costume(hero)
    }
    if (!cache.has(frame)) cache.set(frame, draw(7, look, frame))
    return cache.get(frame)
  }
}
