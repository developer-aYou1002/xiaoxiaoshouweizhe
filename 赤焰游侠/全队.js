const costume = require('./守卫装扮')
const draw = require('./二维')
// 只为当前守卫按需绘制，切换时立即释放上一位的像素缓冲。
module.exports = function teamFrames() {
  let current, look, pose
  const cache = new Map()
  return (hero, frame, preview = false) => {
    // 营地和战场的动作互斥，试演页同时展示正背面时单独保留两组。
    const group = frame < 48 ? 'front' : 'back'
    if (hero !== current || (pose !== group && !preview)) {
      for (const canvas of cache.values()) canvas.width = 0
      cache.clear()
      current = hero
      look = costume(hero)
    }
    pose = group
    if (!cache.has(frame)) cache.set(frame, draw(7, look, frame))
    return cache.get(frame)
  }
}
