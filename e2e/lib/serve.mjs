// 배포될 결과물(dist)을 Vercel 과 같은 규칙으로 내준다 — vercel.json 의 redirects → 실제 파일 → <주소>/index.html → rewrites → 404.html(상태 404), 그리고 headers.
//   node lib/serve.mjs [폴더=../dist] [포트=4580]
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm' }

export function serveDist(dir, port, host = '127.0.0.1') {
  const conf = JSON.parse(readFileSync(join(REPO, 'vercel.json'), 'utf8'))
  const re = (s) => new RegExp(`^${s}$`)
  const redirects = (conf.redirects ?? []).map((r) => [re(r.source), r.destination, r.permanent ? 308 : 307])
  const rewrites = (conf.rewrites ?? []).map((r) => [re(r.source), r.destination])
  const headers = (conf.headers ?? []).map((h) => [re(h.source), h.headers])
  const zipped = new Map()
  const server = createServer((req, res) => {
    const { pathname, search } = new URL(req.url, 'http://x')
    const path = decodeURIComponent(pathname)
    const moved = redirects.find(([r]) => r.test(path))
    if (moved) return res.writeHead(moved[2], { Location: moved[1] + search }).end()
    const h = { 'Cache-Control': 'public, max-age=0, must-revalidate' }
    for (const [r, list] of headers) if (r.test(path)) for (const { key, value } of list) h[key] = value
    let file = join(dir, normalize(path))
    const real = (f) => (existsSync(f) ? (statSync(f).isDirectory() ? real(join(f, 'index.html')) : f) : null)
    file = real(file) ?? rewrites.filter(([r]) => r.test(path)).map(([, d]) => real(join(dir, d))).find(Boolean)
    const status = file ? 200 : 404
    if (!file && (path.startsWith('/api/') || !(file = real(join(dir, '404.html'))))) return res.writeHead(404, { ...h, 'Content-Type': 'text/plain' }).end('404')
    const ext = extname(file)
    let body = readFileSync(file)
    h['Content-Type'] = MIME[ext] ?? 'application/octet-stream'
    const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '')
    if (range) {
      const [a, z] = [Number(range[1]), range[2] ? Number(range[2]) : body.length - 1]
      return res.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${z}/${body.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': z - a + 1 }).end(body.subarray(a, z + 1))
    }
    if (['.html', '.js', '.css', '.svg'].includes(ext)) {
      if (!zipped.has(file)) zipped.set(file, gzipSync(body))
      body = zipped.get(file)
      h['Content-Encoding'] = 'gzip'
    }
    res.writeHead(status, { ...h, 'Content-Length': body.length }).end(body)
  })
  return new Promise((done) => server.listen(port, host, () => done(server)))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [dir = join(REPO, 'dist'), port = '4580'] = process.argv.slice(2)
  await serveDist(resolve(dir), Number(port))
  console.log(`http://127.0.0.1:${port} ← ${dir}`)
}
