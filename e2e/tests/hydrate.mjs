// 미리 그린 페이지(빌드 때 만든 HTML)를 브라우저가 그대로 이어받는지 — 개발용으로 빌드해 따로 띄운다(어긋난 곳을 React 가 글로 알려 준다).
//  1) 모든 공개 페이지 × 폰·PC: 어긋남 경고 0 · 다시 그리기 0(제목 요소가 그대로) · 버튼이 살아 있음
//  2) 자바스크립트를 끈 화면(검색 로봇 · 코드가 오기 전)에도 제목과 본문이 보임
//  3) 찜 · 진단 기록이 있는 사람, 움직임 줄이기, 꼬리표(utm)가 붙은 주소, 값이 붙은 주소(?tab=)
//  4) 코드가 다 오기 전에 누른 버튼은 이어받은 뒤 한 번만 눌린다
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { launch, ok, h, done, ROOT } from '../lib/qa.mjs'
import { serveDist } from '../lib/serve.mjs'

const out = mkdtempSync(join(tmpdir(), 'hydrate-build-'))
// 로그인 서버 주소는 가짜 값(로그인 상태 확인 화면까지 그려 보려고) — 실제로 연결하지 않는다
execFileSync('npx', ['vite', 'build', '--mode', 'development', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], {
  cwd: dirname(ROOT), stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, NODE_ENV: 'development', VITE_SUPABASE_URL: 'https://example.supabase.co', VITE_SUPABASE_ANON_KEY: 'dummy' },
})
const server = await serveDist(out, 0)
const BASE = `http://127.0.0.1:${server.address().port}`
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name === 'index.html' ? ['/' + relative(out, d)] : []))
const PAGES = walk(out).sort()
const b = await launch()

const WATCH = () => {
  // 이어받기 전의 제목 요소를 기억해 둔다 — 이어받은 뒤에도 같은 요소여야 다시 그리지 않은 것
  document.addEventListener('readystatechange', () => { window.__h1 ??= document.querySelector('#root h1') }, { once: true })
}
const alive = () => { const e = document.querySelector('#root h1'); return !!e && Object.keys(e).some((k) => k.startsWith('__reactFiber')) }

async function open(path, W, { state, reduce, before } = {}) {
  const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: W < 768, hasTouch: W < 768, locale: 'ko-KR', reducedMotion: reduce ? 'reduce' : 'no-preference' })
  await ctx.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }))
  if (state) await ctx.addInitScript(state)
  await ctx.addInitScript(WATCH)
  const p = await ctx.newPage()
  const msgs = []
  p.on('console', (m) => { if (/hydrat|did not match|didn't match|server rendered/i.test(m.text())) msgs.push(m.text()) })
  p.on('pageerror', (e) => msgs.push('오류: ' + e.message))
  if (before) await before(p)
  await p.goto(BASE + path, { waitUntil: before ? 'commit' : 'load' })
  const live = () => p.waitForFunction(alive, null, { timeout: 20000 }).then(() => p.waitForTimeout(300)).then(() => true, () => false)
  return { ctx, p, msgs, live, same: () => p.evaluate(() => !!window.__h1 && window.__h1 === document.querySelector('#root h1')) }
}
const each = async (list, n, fn) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { for (let j; (j = q.shift()); ) await fn(j) })) }

try {
  h(`모든 공개 페이지 ${PAGES.length}개 × 폰·PC — 어긋남 없이 이어받기`)
  const bad = []
  await each(PAGES.flatMap((u) => [390, 1440].map((w) => [u, w])), 4, async ([u, w]) => {
    const { ctx, msgs, live, same } = await open(u, w)
    const l = await live()
    if (!l || msgs.length || !(await same())) bad.push(`${u}@${w}: ${msgs[0]?.replace(/\s+/g, ' ').slice(0, 400) ?? (l ? '다시 그림' : '이어받지 못함')}`)
    await ctx.close()
  })
  ok(`${PAGES.length * 2}개 화면 모두`, PAGES.length >= 45 && bad.length === 0, bad.slice(0, 6).join('\n      '))

  h('자바스크립트를 끈 화면')
  const blank = []
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false })
    await each(PAGES, 4, async (u) => {
      const p = await ctx.newPage()
      await p.goto(BASE + u, { waitUntil: 'load' })
      const t = (await p.locator('#root').innerText()).replace(/\s+/g, ' ')
      const vis = await p.locator('#root h1').first().isVisible()
      if (!vis || t.length < 250 || t.includes('불러오는 중')) blank.push(`${u}(${t.length}자)`)
      await p.close()
    })
    await ctx.close()
  }
  ok('제목과 본문이 모두 보임', blank.length === 0, blank.join(' '))
  ok('목록에 없는 주소(/login)는 빈 껍데기 — 홈 내용이 섞이지 않음', /<div id="root"><\/div>/.test(await (await fetch(`${BASE}/login`)).text()))
  ok('없는 파일(/assets/…) · 없는 주소는 404', (await fetch(`${BASE}/assets/none-abcdefgh.js`)).status === 404 && (await fetch(`${BASE}/no-such-page`)).status === 404)
  for (const u of ['/no-such-page', '/business-services/no-such', '/ax-industries/no-such']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } })
    const p = await ctx.newPage()
    await p.goto(BASE + u, { waitUntil: 'networkidle' })
    ok(`${u}: "페이지를 찾을 수 없어요" 화면 · 갈 곳 4개 · 주소 그대로`, (await p.locator('[data-not-found] h1').innerText().catch(() => '')).includes('찾을 수 없어요') && (await p.locator('[data-not-found] main li a').count()) === 4 && p.url() === BASE + u)
    await ctx.close()
  }
  {
    const r = await fetch(`${BASE}/for-consultants?utm_source=x`, { redirect: 'manual' })
    ok('예전 주소 /for-consultants → /consultants(꼬리표 유지)', r.status === 308 && r.headers.get('location') === '/consultants?utm_source=x')
  }

  h('다시 온 사람 · 움직임 줄이기 · 값이 붙은 주소')
  const KEYS = { likes: readFileSync(join(dirname(ROOT), 'src/lib/savedItems.ts'), 'utf8').match(/LIKES_KEY = '([^']+)'/)[1] }
  for (const w of [390, 1440]) {
    const a = await open('/business-services/all', w, { state: `localStorage.setItem('${KEYS.likes}', '["rnd-center"]')` })
    ok(`찜한 사람: 상품 전체에서 찜 표시가 살아남 · ${w}px`, (await a.live()) && a.msgs.length === 0 && (await a.p.locator('[aria-pressed="true"]').count()) > 0, a.msgs[0]?.slice(0, 300))
    await a.ctx.close()
    for (const u of ['/business-services', '/business-services/ax-start', '/business-services/stories']) {
      const r = await open(u, w, { reduce: true })
      ok(`움직임 줄이기: ${u} · ${w}px`, (await r.live()) && r.msgs.length === 0 && (await r.same()), r.msgs[0]?.slice(0, 300))
      await r.ctx.close()
    }
  }
  {
    const u = await open('/business-services?utm_source=youtube&utm_campaign=x', 390)
    const ur = [await u.live(), await u.same()]
    ok('utm 꼬리표: 그대로 이어받음', ur.every(Boolean) && u.msgs.length === 0, `${ur} ${u.msgs[0]?.slice(0, 300) ?? ''}`)
    await u.ctx.close()
    const t = await open('/business-services/samples?tab=mvp', 390)
    ok('?tab=mvp: 고른 탭이 눌린 상태로 열림', (await t.live()) && t.msgs.length === 0 && (await t.p.locator('[role="tab"][aria-selected="true"], [aria-pressed="true"]').first().innerText()).includes('MVP'), t.msgs[0]?.slice(0, 300))
    await t.ctx.close()
    const n = await open('/business-services', 1440)
    await n.live()
    await n.p.evaluate(() => { history.pushState(null, '', '/business-services/stories'); dispatchEvent(new PopStateEvent('popstate')) })
    await n.p.waitForFunction(() => /고객사별/.test(document.querySelector('h1')?.innerText ?? ''), null, { timeout: 8000 }).catch(() => {})
    ok('이어받은 뒤 다른 페이지로 옮기기', /고객사별/.test(await n.p.locator('h1').first().innerText()) && n.msgs.length === 0)
    await n.ctx.close()
  }

  h('코드가 오기 전에 누른 버튼')
  for (const [u, sel, name] of [['/business-services/ax-start', 'button:has-text("상담 신청")', '상담 신청'], ['/business-services/venture-mvp', 'button:has-text("상담 신청")', '상담 신청']]) {
    let go
    const gate = new Promise((r) => { go = r })
    const { ctx, p, live, msgs } = await open(u, 390, { before: (pg) => pg.route('**/assets/*.js', async (r) => { await gate; await r.continue() }) })
    const btn = p.locator(sel).first()
    await btn.waitFor({ state: 'visible' })
    await btn.click()
    const early = await p.locator('[role="dialog"]:visible').count()
    go()
    const l = await live()
    await p.locator('[role="dialog"]:visible').first().waitFor({ timeout: 8000 }).catch(() => {})
    const after = await p.locator('[role="dialog"]:visible').count()
    ok(`${u}: "${name}" — 코드가 온 뒤 창이 한 번 열림`, l && early === 0 && after === 1 && msgs.length === 0, `전 ${early} · 후 ${after} ${msgs[0]?.slice(0, 200) ?? ''}`)
    await ctx.close()
  }

  h('배포가 바뀌는 순간 — 코드 파일이 잠깐 없어도(404) 스스로 한 번 새로고침해 회복')
  for (const [name, re] of [['첫 코드', /\/assets\/index-[^/]+\.js$/], ['화면 코드', /\/assets\/BusinessServicesPage-[^/]+\.js$/]]) {
    let misses = 0, loads = 0
    const { ctx, p } = await open('/business-services', 390, { before: async (pg) => {
      pg.on('request', (r) => { if (r.resourceType() === 'document') loads++ })
      await pg.route(re, (r) => (loads <= 1 && misses++ < 5 ? r.fulfill({ status: 404, contentType: 'text/plain', body: '404' }) : r.continue()))
    } })
    const back = await p.waitForFunction(alive, null, { timeout: 15000 }).then(() => true, () => false)
    await p.waitForTimeout(400)
    ok(`${name}가 없음 → 새로고침 한 번 뒤 정상`, back && misses > 0 && loads === 2 && (await p.locator('[data-error-fallback]').count()) === 0, `되살아남 ${back} · 못 받음 ${misses} · 연 횟수 ${loads}`)
    await ctx.close()
  }
} finally {
  await b.close()
  server.close()
  rmSync(out, { recursive: true, force: true })
}
done()
