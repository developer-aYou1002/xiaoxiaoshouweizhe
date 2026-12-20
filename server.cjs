const http = require('node:http')
const fs = require('node:fs')
function serve(port = 4173) {
  const html = fs.readFileSync(__dirname + '/index.html')
  return http
    .createServer((req, res) => {
      const path = req.url.split('?')[0]
      if (!['/', '/index.html', '/ranger.html'].includes(path)) {
        res.writeHead(404)
        res.end()
        return
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
      res.end(path === '/ranger.html' ? fs.readFileSync(__dirname + '/ranger.html') : html)
    })
    .listen(port, '127.0.0.1')
}
if (require.main === module) {
  const server = serve(Number(process.env.PORT || 4173))
  server.on('listening', () => console.log('http://127.0.0.1:' + server.address().port))
}
module.exports = serve
