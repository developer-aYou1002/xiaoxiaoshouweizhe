// 统一的金边道具图标，保持小屏轮廓清晰。
const symbols = {
  work: '<path fill="#ad6035" d="M17 37 36 12l6 6-20 24q-8 2-5-5Z"/><path fill="#82cfef" d="m12 15 9-9 19 13-9 12Z"/><path fill="#fff7c6" d="M10 15 20 5l5 4-10 11Z"/><path fill="#ffbd40" d="m31 30 9-12 5 4-10 12Z"/>',
  guide:
    '<path fill="#9568e6" d="M5 12q10-5 19 1 9-6 19-1v26q-10-4-19 2-9-6-19-2Z"/><path fill="#fff2bb" d="M8 8q9-3 16 3 7-6 16-3v25q-9-3-16 3-7-6-16-3Z"/><path fill="none" d="M24 12v23M12 16l7 2m-7 4 7 2m10-7 7-2m-7 8 7-2"/><path fill="#ef5041" d="M29 8v24l4-5 3 2V7Z"/>',
  trials:
    '<path fill="#ed5041" d="M10 9q9-6 17 0t15 0l-4 10 4 11q-8 6-16 0t-16 0Z"/><path fill="#ffc13c" d="M7 6h5v37H7Zm14 12 5-6 5 8-5 5Z"/><circle cx="9.5" cy="6" r="4" fill="#fff4a8"/>',
  rewards:
    '<path fill="#de6631" d="M5 18Q5 8 14 8h20q9 0 9 10v19H5Z"/><path fill="#ffce45" d="M6 20h36v6H6zm4-11h5v28h-5zm23 0h5v28h-5Z"/><path fill="#ffed86" d="m17 24 7-7 7 7-7 9Z"/><path fill="#4ce8fa" d="m21 24 3-4 3 4-3 4Z"/>',
}
module.exports = (id) =>
  '<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#502035" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
  symbols[id] +
  '</svg>'
