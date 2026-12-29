// 회귀 테스트 실행기 — 배포될 결과물을 빌드해 띄우고(이미 4580 에 뭔가 떠 있으면 그대로 사용) 테스트를 나란히 돌린 뒤 합계를 보여 준다.
//   npm test                  → 전부 — 약 6분
//   npm test -- pages films   → 고른 것만
//   BASE=https://miraeailab.com npm test -- pages   → 운영 사이트를 그대로 점검(서버를 띄우지 않음)
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { cpus } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { serveDist } from './lib/serve.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = dirname(HERE)
const OUT = join(HERE, '.out')
const ALL = ['menu', 'films', 'pages', 'hydrate', 'a11y', 'consult', 'auth', 'seo', 'api'] // 오래 걸리는 것부터 — 나란히 돌릴 때 빨리 끝난다
const TS = ['api', 'seo'] // 브라우저 없이 도는 것(tsx)
const SPLIT = ['menu', 'films', 'pages', 'a11y'] // 오래 걸려 폰 · PC 를 나눠 나란히 돌리는 것
const SELF = [...TS, 'hydrate', 'auth'] // 스스로 빌드하거나 서버가 필요 없는 것
const pick = process.argv.slice(2).filter((a) => !a.startsWith('-'))
const tests = pick.length ? ALL.filter((t) => pick.includes(t)) : ALL
const BASE = process.env.BASE || 'http://127.0.0.1:4580'
mkdirSync(OUT, { recursive: true })

const run = (cmd, args, opt = {}) => new Promise((resolve) => {
  let buf = ''
  const c = spawn(cmd, args, { cwd: HERE, ...opt })
  c.stdout.on('data', (d) => (buf += d))
  c.stderr.on('data', (d) => (buf += d))
  c.on('close', (code) => resolve({ code, buf }))
})
const up = async () => { try { return (await fetch(BASE + '/', { signal: AbortSignal.timeout(3000) })).ok } catch { return false } }
let server = null
if (tests.some((t) => !SELF.includes(t)) && !(await up())) {
  if (process.env.BASE) { console.error(`✗ ${BASE} 에 연결할 수 없습니다`); process.exit(1) }
  console.log('배포될 결과물을 빌드해 띄웁니다(127.0.0.1:4580)…')
  const dist = join(OUT, 'dist')
  const { code, buf } = await run('npx', ['vite', 'build', '--outDir', dist, '--emptyOutDir', '--logLevel', 'error'], { cwd: REPO })
  if (code || !existsSync(join(dist, 'app.html'))) { console.error(`✗ 빌드 실패\n${buf}`); process.exit(1) }
  server = await serveDist(dist, 4580)
}

const results = []
const queue = tests.flatMap((t) => (SPLIT.includes(t) ? [[t, 390], [t, 1280]] : [[t]]))
const started = Date.now()
await Promise.all(Array.from({ length: Math.max(1, Math.min(4, cpus().length)) }, async () => {
  for (let job; (job = queue.shift()); ) {
    const [t, W] = job
    const name = W ? `${t}-${W}` : t
    const file = join(HERE, `tests/${t}.${TS.includes(t) ? 'mts' : 'mjs'}`)
    const { code, buf } = await run(TS.includes(t) ? 'npx' : 'node', TS.includes(t) ? ['tsx', file] : [file], { env: { ...process.env, BASE, ...(W && { W: String(W) }) } })
    writeFileSync(join(OUT, `${name}.log`), buf)
    const m = buf.match(/통과 (\d+) · 실패 (\d+)/g)?.pop()?.match(/(\d+)/g) || ['0', '1']
    const r = { pass: +m[0], fail: +m[1] || (code ? 1 : 0) }
    results.push(r)
    // 실패한 줄은 어느 구간인지와 함께, 자세한 것은 .out/<이름>.log 에
    let head = ''
    const bad = buf.split('\n').flatMap((l) => { if (l.startsWith('■')) head = l; return /^\s*✗/.test(l) ? [`    ${head} ${l.trim().slice(0, 500)}`] : [] })
    console.log(`${r.fail ? '✗' : '✓'} ${name.padEnd(10)} 통과 ${r.pass} · 실패 ${r.fail} · ${Math.round((Date.now() - started) / 1000)}초${bad.length ? '\n' + bad.join('\n') : r.fail ? '\n' + buf.slice(-1500) : ''}`)
  }
}))
server?.close()
if (server) rmSync(join(OUT, 'dist'), { recursive: true, force: true })

const sum = (k) => results.reduce((a, r) => a + r[k], 0)
console.log(`\n합계: 통과 ${sum('pass')} · 실패 ${sum('fail')} (${results.length}개 · ${Math.round((Date.now() - started) / 1000)}초)`)
process.exit(results.some((r) => r.fail) ? 1 : 0)
