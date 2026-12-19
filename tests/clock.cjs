module.exports = () => {
  let frameId = 0
  const queue = new Map()
  window.requestAnimationFrame = (f) => {
    queue.set(++frameId, f)
    return frameId
  }
  window.cancelAnimationFrame = (id) => queue.delete(id)
  let now = performance.now()
  window.advance = (n) => {
    now = Math.max(now, performance.now())
    while (n--) {
      now += 101
      const jobs = [...queue.values()]
      queue.clear()
      jobs.forEach((f) => f(now))
    }
  }
}
