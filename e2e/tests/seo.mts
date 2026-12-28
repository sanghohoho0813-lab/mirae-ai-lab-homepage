// 링크 미리보기 · 검색용 HTML — 실제로 빌드해서 주소마다 제목 · 설명 · 주소가 맞게 나왔는지 본다(브라우저 없이 몇 초).
// 카카오톡 · 검색 로봇은 자바스크립트를 실행하지 않으므로 HTML 파일 그대로를 검사한다.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_META, ROUTE_METAS } from '../../src/data/routeMeta.ts'
import { SAMPLES_META } from '../../src/data/samplesMeta.ts'

const REPO = dirname(dirname(dirname(fileURLToPath(import.meta.url))))
let pass = 0, fail = 0
const ok = (n: string, c: boolean, x = '') => { if (c) pass++; else fail++; console.log(`  ${c ? '✓' : '✗'} ${n}${x && !c ? ' — ' + x : ''}`) }
const un = (t: string) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&')
const pick = (h: string, re: RegExp) => un(h.match(re)?.[1] ?? '')
const read = (h: string) => ({
  title: pick(h, /<title>([^<]*)/),
  desc: pick(h, /<meta\s+name="description"\s+content="([^"]*)"/),
  ogTitle: pick(h, /<meta\s+property="og:title"\s+content="([^"]*)"/),
  ogDesc: pick(h, /<meta\s+property="og:description"\s+content="([^"]*)"/),
  ogUrl: pick(h, /<meta\s+property="og:url"\s+content="([^"]*)"/),
  canonical: pick(h, /<link rel="canonical" href="([^"]*)"/),
  scripts: (h.match(/<script type="module"/g) ?? []).length,
})

console.log('\n■ 주소마다 다른 제목 · 설명(카톡 미리보기 · 검색)')
const out = mkdtempSync(join(tmpdir(), 'seo-build-'))
try {
  execFileSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: REPO, stdio: ['ignore', 'ignore', 'inherit'] })
  const base = read(readFileSync(join(out, 'index.html'), 'utf8'))
  ok('기본 HTML = DEFAULT_META(화면을 떠날 때 되돌리는 값과 같음)', base.title === DEFAULT_META.title && base.desc === DEFAULT_META.desc && base.ogTitle === DEFAULT_META.title, JSON.stringify(base))
  ok('기본 HTML 에는 대표 주소(canonical)를 박지 않음 — 목록에 없는 주소도 이 파일을 쓴다', base.canonical === '' && base.ogUrl === '')
  // 글꼴은 우리 사이트에서 — 바깥 CDN 이 막히면 글꼴이 빠지고, 통글꼴(2MB)로 돌아가면 폰에서 느려진다
  const html = readFileSync(join(out, 'index.html'), 'utf8')
  const css = html.match(/href="(\/fonts\/[^"]+\.css)"/)?.[1] ?? ''
  const cssText = css && existsSync(join(out, css)) ? readFileSync(join(out, css), 'utf8') : ''
  const files = [...cssText.matchAll(/url\(\.\/([^)]+)\)/g)].map((m) => join(out, dirname(css), m[1]))
  ok('글꼴: 바깥 CDN 없이 우리 사이트에서 · 나눠진 파일이 모두 있고 하나가 200KB 이하', !html.includes('jsdelivr') && files.length > 50 && files.every((f) => existsSync(f) && statSync(f).size < 200_000), `${css} ${files.length}`)
  const all = [...ROUTE_METAS, SAMPLES_META]
  const sitemap = readFileSync(join(REPO, 'public/sitemap.xml'), 'utf8')
  for (const m of all) {
    const f = join(out, m.path, 'index.html')
    if (!existsSync(f)) { ok(`${m.path}: 파일 있음`, false); continue }
    const r = read(readFileSync(f, 'utf8'))
    const url = `https://miraeailab.com${m.path}`
    ok(`${m.path}: 제목 · 설명 · 주소 · 앱 스크립트`, r.title === m.title && r.ogTitle === m.title && r.desc === m.desc && r.ogDesc === m.desc && r.ogUrl === url && r.canonical === url && r.scripts === 1, JSON.stringify(r))
    ok(`${m.path}: 사이트맵에 있음`, sitemap.includes(`<loc>${url}</loc>`))
    ok(`${m.path}: 금지 표현 없음`, !/무조건|벤처인증|소급|업계 최초|유일|전무|특허 등록|100%/.test(m.title + m.desc))
  }
  ok('제목이 서로 다름(홈 포함)', new Set([DEFAULT_META.title, ...all.map((m) => m.title)]).size === all.length + 1)
} finally {
  rmSync(out, { recursive: true, force: true })
}
console.log(`\n통과 ${pass} · 실패 ${fail}`)
if (fail) process.exitCode = 1
