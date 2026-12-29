// 링크 미리보기 · 검색용 HTML — 실제로 빌드해서 주소마다 제목 · 설명 · 주소 · 본문 · 구조화 데이터가 맞게 나왔는지 본다(브라우저 없이 몇 초).
// 카카오톡 · 검색 로봇은 자바스크립트를 실행하지 않으므로 HTML 파일 그대로를 검사한다.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { businessPackages } from '../../src/data/businessPackages.ts'
import { PREVIEW_METAS } from '../../src/data/previewMetas.ts'
import { PROOFS } from '../../src/data/clientStories.ts'
import { DEFAULT_META } from '../../src/data/routeMeta.ts'
import { smallImage } from '../../src/lib/smallImage.ts'
import { fingerprint } from '../../scripts/update-sitemap.mjs'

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
  image: pick(h, /<meta property="og:image" content="([^"]*)"/),
  alt: pick(h, /<meta property="og:image:alt" content="([^"]*)"/),
  canonical: pick(h, /<link rel="canonical" href="([^"]*)"/),
  scripts: (h.match(/<script type="module"/g) ?? []).length,
})

/** 어디에도 쓰지 않기로 한 표현 — 상품 이름 '벤처인증 패키지'(대표님 결정 대기)만 예외 */
const BANNED = /무조건 승인|벤처인증(?! 패키지)|소급|업계 최초|업계 유일|전무(?!이사)|특허 등록|성공률 100%|최소 1억원 보장|비원미래|BEONEMIRAE|KPJK/i

/** JPG 머리에서 가로 · 세로를 읽는다 */
const jpegSize = (b: Buffer) => {
  for (let i = 2; i < b.length - 9; ) {
    const [mark, len] = [b[i + 1], b.readUInt16BE(i + 2)]
    if (mark >= 0xc0 && mark <= 0xc3) return `${b.readUInt16BE(i + 7)}x${b.readUInt16BE(i + 5)}`
    i += 2 + len
  }
  return ''
}

console.log('\n■ 주소마다 다른 제목 · 설명(카톡 미리보기 · 검색)')
const out = mkdtempSync(join(tmpdir(), 'seo-build-'))
try {
  execFileSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: REPO, stdio: ['ignore', 'ignore', 'inherit'] })
  const shell = readFileSync(join(out, 'app.html'), 'utf8')
  const base = read(shell)
  ok('기본 HTML = DEFAULT_META(화면을 떠날 때 되돌리는 값과 같음)', base.title === DEFAULT_META.title && base.desc === DEFAULT_META.desc && base.ogTitle === DEFAULT_META.title, JSON.stringify(base))
  ok('기본 HTML 에는 대표 주소(canonical)를 박지 않음 — 목록에 없는 주소도 이 파일을 쓴다', base.canonical === '' && base.ogUrl === '')
  // 글꼴은 우리 사이트에서 — 바깥 CDN 이 막히면 글꼴이 빠지고, 통글꼴(2MB)로 돌아가면 폰에서 느려진다
  const html = shell
  const css = html.match(/href="(\/fonts\/[^"]+\.css)"/)?.[1] ?? ''
  const cssText = css && existsSync(join(out, css)) ? readFileSync(join(out, css), 'utf8') : ''
  const files = [...cssText.matchAll(/url\(\.\/([^)]+)\)/g)].map((m) => join(out, dirname(css), m[1]))
  ok('글꼴: 바깥 CDN 없이 우리 사이트에서 · 나눠진 파일이 모두 있고 하나가 200KB 이하', !html.includes('jsdelivr') && files.length > 50 && files.every((f) => existsSync(f) && statSync(f).size < 200_000), `${css} ${files.length}`)
  // 사이트에 쓰인 글자만 담은 글꼴(scripts/make-site-fonts.py) — 글이 바뀌어 빠진 글자가 많아지면 다시 만들어야 가볍다
  const font = JSON.parse(readFileSync(join(REPO, 'src/data/siteFonts.json'), 'utf8')) as { files: Record<string, string>; hangul: string }
  const mainCss = readFileSync(join(out, shell.match(/href="(\/assets\/index-[^"]+\.css)"/)?.[1] ?? 'none'), 'utf8')
  ok('글꼴: 사이트 글꼴 4개가 있고(하나 100KB 이하) 화면 모양 파일이 그것을 가리킴', Object.keys(font.files).length === 4 && Object.values(font.files).every((f) => mainCss.includes(f) && existsSync(join(out, f)) && statSync(join(out, f)).size < 100_000))
  ok('글꼴: 묶음판은 화면을 막지 않고 나중에 받음 · 구글 글꼴 서버를 쓰지 않음', /dynamic-subset\.css" media="print"/.test(shell) && !/googleapis|gstatic/.test(shell))
  ok('빈 껍데기(app.html): 본문 없음', shell.includes('<div id="root"></div>'))
  const lost = readFileSync(join(out, '404.html'), 'utf8')
  ok('없는 주소(404.html): 검색에 올리지 않음 · 앱은 뜸', lost.includes('content="noindex"') && lost.includes('찾을 수 없어요') && read(lost).scripts === 1)
  // 화면이 있는 주소는 모두 미리 그렸거나 vercel.json 이 app.html 로 보낸다 — 빠지면 서버가 404 로 답한다
  const conf = JSON.parse(readFileSync(join(REPO, 'vercel.json'), 'utf8')) as { rewrites: { source: string; destination: string }[]; redirects: { source: string }[] }
  const known = [...conf.rewrites, ...conf.redirects].map((r) => new RegExp(`^${r.source}$`))
  const routes = [...readFileSync(join(REPO, 'src/AppRoutes.tsx'), 'utf8').matchAll(/<Route\s+path="([^"]+)"/g)].map((x) => x[1]).filter((x) => x !== '*')
  const drawn = new Set(PREVIEW_METAS.map((m) => m.path))
  const missed = routes.filter((r) => !drawn.has(r) && !/^\/(business-services|ax-industries)\/:slug$/.test(r) && !known.some((k) => k.test(r.replace(/:\w+/g, 'x'))))
  ok('모든 화면 주소가 서버 규칙에 있음', routes.length > 35 && missed.length === 0 && conf.rewrites.every((r) => r.destination === '/app.html'), `${routes.length} ${missed.join(' ')}`)
  const all = PREVIEW_METAS
  const letters = new Set<string>()
  const noSmall = [...businessPackages.map((p) => p.imageSrc), ...PROOFS.map((p) => p.src)].filter((s) => s && !existsSync(join(out, smallImage(s))))
  ok('작게 보이는 그림의 작은 파일(-sm)이 모두 있음', noSmall.length === 0, noSmall.join(' '))
  const sitemap = readFileSync(join(REPO, 'public/sitemap.xml'), 'utf8')
  const dated = JSON.parse(readFileSync(join(REPO, 'scripts/sitemap-pages.json'), 'utf8')) as Record<string, string>
  const stale = all.filter((m) => dated[m.path] !== fingerprint(readFileSync(join(out, m.path, 'index.html'), 'utf8'))).map((m) => m.path)
  ok('본문을 고친 페이지는 사이트맵의 수정일도 고침(npm run sitemap)', stale.length === 0, stale.join(' '))
  for (const m of all) {
    const f = join(out, m.path, 'index.html')
    if (!existsSync(f)) { ok(`${m.path}: 파일 있음`, false); continue }
    const page = readFileSync(f, 'utf8')
    const r = read(page)
    const url = `https://miraeailab.com${m.path}`
    ok(`${m.path}: 제목 · 설명 · 주소 · 앱 스크립트`, r.title === m.title && r.ogTitle === m.title && r.desc === m.desc && r.ogDesc === m.desc && r.ogUrl === url && r.canonical === url && r.scripts === 1, JSON.stringify(r))
    // 그림: 정한 그림(1200×630 JPG · 300KB 이하)이 실제로 있고 주소에 내용 표시(?v=)가 붙는다. 정하지 않은 주소는 기본 그림
    const file = m.image ? join(out, m.image) : ''
    const buf = file && existsSync(file) ? readFileSync(file) : null
    ok(`${m.path}: 미리보기 그림`, m.image ? !!buf && buf.length < 300_000 && jpegSize(buf) === '1200x630' && r.image.startsWith(`https://miraeailab.com${m.image}?v=`) && r.alt === m.alt : r.image === base.image, `${r.image} ${buf?.length} ${buf && jpegSize(buf)}`)
    ok(`${m.path}: 사이트맵에 있음`, sitemap.includes(`<loc>${url}</loc>`))
    // 본문: 자바스크립트 없이도 읽힌다
    const body = un(page.slice(page.indexOf('<div id="root"')).replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
    ok(`${m.path}: 본문이 HTML 에 있음(제목 1개)`, page.includes(`data-page="${m.path}"`) && (page.match(/<h1[\s>]/g) ?? []).length === 1 && body.length > 250 && !body.includes('불러오는 중'), `${body.length}자`)
    for (const c of body) if (c >= '가' && c <= '힣') letters.add(c)
    const [face] = [...page.matchAll(/rel="preload" as="font"[^>]*href="([^"]+)"/g)].map((x) => x[1])
    ok(`${m.path}: 첫 글꼴 파일을 미리 받음`, face === font.files[page.includes('Noto_Sans_KR') ? 'noto-a' : 'pretendard-a'], face)
    const preload = [...page.matchAll(/rel="modulepreload" crossorigin href="([^"]+)"/g)].map((x) => x[1])
    ok(`${m.path}: 미리 받는 파일이 실제로 있음`, preload.length > 0 && preload.every((x) => existsSync(join(out, x))))
    // 구조화 데이터: 읽히는 JSON · 홈은 회사 정보, 나머지는 현재 위치 · 질문은 화면에 있는 그대로
    const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '{"@graph":[]}')['@graph'] as Record<string, never>[]
    const types = ld.map((g) => g['@type'] as string)
    const qs = ((ld.find((g) => g['@type'] === 'FAQPage') as { mainEntity?: { name: string }[] } | undefined)?.mainEntity ?? []).map((q) => q.name)
    ok(`${m.path}: 구조화 데이터`, (m.path === '/' ? types.join() === 'ProfessionalService,WebSite' : types[0] === 'BreadcrumbList') && qs.every((q) => body.includes(q.replace(/\s+/g, ' '))), `${types} ${qs.filter((q) => !body.includes(q)).join(' / ')}`)
    const bad = (m.title + m.desc + (m.alt ?? '') + body + JSON.stringify(ld)).match(BANNED)
    ok(`${m.path}: 금지 표현 없음(본문까지)`, !bad, bad ? body.slice(Math.max(0, body.indexOf(bad[0]) - 40), body.indexOf(bad[0]) + 40) : '')
  }
  const lack = [...letters].filter((c) => !font.hangul.includes(c))
  ok('글꼴: 화면에 쓰인 한글이 사이트 글꼴에 거의 다 있음(빠진 글자 15개 이하) — 많아지면 python3 scripts/make-site-fonts.py', letters.size > 500 && lack.length <= 15, lack.join(''))
  const given = all.map((m) => m.image).filter(Boolean)
  ok('그림이 서로 다르고, 업종 15 · 주요 8 · 상품 16장이 모두 있음', given.length === 39 && new Set(given).size === 39, String(given.length))
  // 인증 · 확인은 기관 심사 사항 — '보장하나요?'에 '네'로 답하지 않는다
  const promise = businessPackages.flatMap((p) => p.faqs.filter((f) => /보장/.test(f.q) && !f.a.startsWith('아니요')).map((f) => `${p.slug}: ${f.a}`))
  ok("상품 안내: '보장하나요?' 질문에 모두 '아니요'로 답함", promise.length === 0, promise.join(' / '))
  const faqPages = all.filter((m) => readFileSync(join(out, m.path, 'index.html'), 'utf8').includes('"FAQPage"')).map((m) => m.path)
  ok('자주 묻는 질문이 든 페이지: AX · 기술사업 · 상품', faqPages.includes('/business-services/ax-start') && faqPages.includes('/business-services/venture-mvp') && faqPages.length >= 15, String(faqPages.length))
  ok('제목이 서로 다름', new Set(all.map((m) => m.title)).size === all.length)
  // 업데이트를 안 한 아이폰(iOS 15 · 16)에서 화면이 멈추는 문법 — 크롬에서는 멀쩡해서 화면 테스트로는 안 잡힌다
  const NEWER = /\(\?<[!=]|\.(?:toSorted|toReversed|toSpliced|findLast(?:Index)?)\(|(?:Object|Map)\.groupBy\(|Promise\.withResolvers|AbortSignal\.(?:any|timeout)\(|Array\.fromAsync/
  const old = readdirSync(join(out, 'assets')).filter((f) => f.endsWith('.js')).flatMap((f) => { const m = readFileSync(join(out, 'assets', f), 'utf8').match(NEWER); return m ? [`${f}: ${m[0]}`] : [] })
  ok('옛 아이폰에서 멈추는 문법이 없음', old.length === 0, old.join(' / '))
} finally {
  rmSync(out, { recursive: true, force: true })
}
console.log(`\n통과 ${pass} · 실패 ${fail}`)
if (fail) process.exitCode = 1
