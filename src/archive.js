// 本地文件仅传递游戏进度，导入时沿用本机修订号，旧进度留在自动备份中。
const R = require('./campaign')
const format = 'little-guards/local-1'
function encode(s) {
  if (!R.validate(s)) throw Error('当前进度异常')
  return JSON.stringify({ format, data: s })
}
function decode(raw) {
  if (raw.length > 262144) throw Error('文件过大')
  const doc = JSON.parse(raw)
  if (/[<>&]/.test(JSON.stringify(doc))) throw Error('存档包含无效字符')
  if (doc?.format !== format || !R.validate(doc.data)) throw Error('存档内容无效')
  const state = doc.data
  delete state.awaySince
  return state
}
function apply(state, old, storage) {
  if (!storage || R.trialMode) throw Error('本次无法写入存档')
  const next = { ...state, rev: old.rev }
  R.restore(next, storage)
  return next
}
function summary(s) {
  return (
    '第 ' + s.round + ' 周目 · 已过 ' + s.cleared + ' 关 · ◆ ' + s.gold + (s.pending ? ' · 待选强化' : '')
  )
}
function show(s, storage, panel, btn, done) {
  const back = btn('camp', '返回营地', 'main')
  panel(
    '本机存档',
    '<p>' +
      summary(s) +
      '</p><p>导出文件可换机恢复。导入前会显示进度，确认后才替换当前存档。</p><button id="exportSave" class="row">导出进度文件</button><label class="row">选择备份文件<input type="file" id="importSave" accept=".json,application/json"></label><p id="archiveResult" role="status"></p>',
    back,
  )
  const input = document.querySelector('#importSave')
  const result = document.querySelector('#archiveResult')
  document.querySelector('#exportSave').onclick = () => {
    try {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([encode(s)], { type: 'application/json' }))
      a.download = '小小守卫者-' + s.cleared + '关-' + Date.now() + '.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    } catch {
      result.textContent = '无法导出，请检查浏览器文件权限。'
    }
  }
  input.disabled = !storage
  if (!storage) result.textContent = '本次进度只能导出，恢复前请启用本机存储并刷新。'
  input.onchange = async () => {
    const file = input.files[0]
    if (!file) return
    input.disabled = true
    try {
      if (file.size > 262144) throw Error()
      const next = decode(await file.text())
      if (!input.isConnected) return
      panel(
        '确认替换进度',
        '<p>当前 · ' +
          summary(s) +
          '</p><p>文件 · ' +
          summary(next) +
          '</p><p>替换后请以导入的进度继续，建议先导出原进度。</p><button id="restoreSave" class="row">确认替换本机存档</button><p role="status" id="restoreError"></p>',
        btn('camp', '取消', 'main'),
      )
      document.querySelector('#restoreSave').onclick = () => {
        let restored
        try {
          restored = apply(next, s, storage)
        } catch {
          document.querySelector('#restoreError').textContent =
            '未替换。请检查可用空间及其他窗口的进度后刷新。'
          return
        }
        done(restored)
      }
    } catch {
      result.textContent = '无法读取此备份，原进度未变。'
      input.value = ''
      input.disabled = false
    }
  }
}
module.exports = { show, encode, decode, apply }
