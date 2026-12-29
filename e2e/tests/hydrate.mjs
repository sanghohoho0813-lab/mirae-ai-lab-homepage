// 미리 그린 페이지(빌드 때 만든 HTML)를 브라우저가 그대로 이어받는지 — 개발용으로 빌드해 따로 띄운다(어긋난 곳을 React 가 글로 알려 준다).
//  1) 모든 공개 페이지 × 폰·PC: 어긋남 경고 0 · 다시 그리기 0(제목 요소가 그대로) · 버튼이 살아 있음
//  2) 자바스크립트를 끈 화면(검색 로봇 · 코드가 오기 전)에도 제목과 본문이 보임
//  3) 찜 · 진단 기록이 있는 사람, 움직임 줄이기, 꼬리표(utm)가 붙은 주소, 값이 붙은 주소(?tab=)
//  4) 코드가 다 오기 전에 누른 버튼은 이어받은 뒤 한 번만 눌린다 · 읽던 자리로 두고 맨 위로 튀지 않는다 · 보낸 신청이 사라지지 않는다
//  5) 인터넷이 끊겨 화면 코드를 못 받아도 읽던 글은 그대로다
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

// save: 데이터 절약 모드 — 보이는 링크의 다음 화면을 미리 받지 않는다(못 받는 상황을 시험할 때)
async function open(path, W, { state, reduce, before, save } = {}) {
  const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: W < 768, hasTouch: W < 768, locale: 'ko-KR', reducedMotion: reduce ? 'reduce' : 'no-preference' })
  await ctx.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }))
  if (state) await ctx.addInitScript(state)
  await ctx.addInitScript(WATCH)
  if (save) await ctx.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }))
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
    const u = await open('/business-services?utm_source=youtube&utm_campaign=x&gad_source=1&gbraid=x&msclkid=x', 390)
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

  h('코드가 오기 전에 읽던 자리')
  const late = async (u, W, act) => {
    let go
    const gate = new Promise((r) => { go = r })
    const s = await open(u, W, { before: (pg) => pg.route('**/assets/*.js', async (r) => { await gate; await r.continue() }) })
    await s.p.locator('h1').first().waitFor({ state: 'visible' })
    const got = await act(s.p)
    go()
    const l = await s.live()
    await s.p.waitForTimeout(900) // 앵커를 다시 맞추는 마지막 시각(600ms)보다 뒤
    return { ...s, l, got }
  }
  const wheel = async (p) => { await p.mouse.move(600, 400); for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(60) } await p.waitForTimeout(200); return p.evaluate(() => scrollY) }
  await each(['/business-services', '/business-services/rnd-center', '/ax-industries/beauty', '/terms'], 4, async (u) => {
    const s = await late(u, 1280, wheel)
    const y = await s.p.evaluate(() => scrollY)
    ok(`${u}: 내려 읽던 자리 그대로`, s.l && s.got > 500 && Math.abs(y - s.got) < 60, `전 ${s.got} · 후 ${y}`)
    await s.ctx.close()
  })
  {
    const at = (p) => p.evaluate(() => Math.round(document.getElementById('faq').getBoundingClientRect().top))
    const a = await late('/business-services/ax-start#faq', 390, async (p) => { await p.waitForTimeout(200); return at(p) })
    const top = await at(a.p)
    ok('#앵커로 들어오면 코드가 오기 전부터 그 구간이 보임', a.l && [a.got, top].every((y) => y > -60 && y < 300), `전 ${a.got} · 후 ${top}`)
    await a.ctx.close()
  }

  h('코드가 오기 전에 보낸 신청')
  {
    let posts = 0
    const s = await late('/consultants', 1280, async (p) => {
      p.on('request', (r) => { if (r.url().includes('/api/consult')) posts++ })
      const f = p.locator('[data-os-signup] form')
      for (const [n, v] of [['name', '테스트'], ['org', '테스트'], ['email', 'test@example.com'], ['phone', '010-0000-0000']]) await f.locator(`[name="${n}"]`).fill(v)
      await f.locator('button[type="submit"]').click()
      await p.waitForTimeout(300)
      return p.url()
    })
    await s.p.waitForTimeout(600)
    ok('적은 내용이 주소에 남지 않고, 코드가 온 뒤 한 번만 보내진다', s.l && !s.got.includes('?') && !s.p.url().includes('?') && posts === 1, `${s.got} · 보냄 ${posts}`)
    await s.ctx.close()
  }

  h('한 번 내려 본 뒤에도 자리 이동이 그대로 된다')
  const y = (p) => p.evaluate(() => Math.round(scrollY))
  const topOf = (p, id) => p.evaluate((i) => Math.round(document.getElementById(i)?.getBoundingClientRect().top ?? 9999), id)
  const down = async (p, n) => { await p.mouse.move(180, 400); for (let i = 0; i < n; i++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(50) }
    // 붐비면 바퀴 굴림이 늦게 따라온다 — 0.5초 동안 그대로일 때의 자리를 잰다
    let at = -1, still = 0
    for (let i = 0; i < 60 && still < 5; i++) { await p.waitForTimeout(100); const now = await y(p); still = now === at ? still + 1 : 0; at = now }
    return at
  }
  // 화면에 보이게 하지 않고 누른다(보이게 하려고 옮기면 자리가 바뀐다)
  const tap = async (p, sel) => { await p.locator(sel).first().evaluate((e) => e.click()); await p.waitForTimeout(900) }
  // 화면이 바뀔 때까지 기다렸다가(붐비면 1초를 넘는다) 자리를 재고, 조금 뒤 다시 재서 도로 밀리지 않는지도 본다
  const settle = async (p, want) => {
    for (let i = 0; i < 40 && Math.abs((await y(p)) - want) >= 30; i++) await p.waitForTimeout(100)
    await p.waitForTimeout(600)
    return y(p)
  }
  await each([
    ['/business-services/ax-start', 'a[href^="/business-services/samples"]'], ['/business-services/venture-mvp', 'a[href^="/business-services/samples"]'],
    ['/business-services', 'a[href="/business-services/stories"]'], ['/business-services/rnd-center', 'main a[href^="/business-services/"]:not([href*="#"])'], ['/terms', 'a[href="/privacy"]'],
  ], 4, async ([u, link]) => {
    const { ctx, p, live } = await open(u, 1280)
    const l = await live()
    const a = await down(p, 4)
    await tap(p, link)
    const start = await settle(p, 0), there = new URL(p.url()).pathname
    const c = await down(p, 2)
    await p.goBack()
    const back = await settle(p, a), home = new URL(p.url()).pathname
    await p.goForward()
    const fwd = await settle(p, c)
    await p.goBack()
    const again = await settle(p, a)
    ok(`${u} ↔ ${there}: 옮기면 맨 위 · 뒤로 · 앞으로 · 다시 뒤로 가면 보던 자리`, l && a > 500 && start === 0 && home === u && [[back, a], [fwd, c], [again, a]].every(([g, w]) => Math.abs(g - w) < 30), `${a} → ${start} · 뒤로 ${back} · 앞으로 ${fwd}/${c} · 다시 ${again}`)
    await ctx.close()
  })
  await each([['상세 ↔ 상세(처음 연 페이지가 아니어도)', async (p) => {
    await p.goto(BASE + '/business-services/all', { waitUntil: 'load' }); await p.waitForTimeout(500)
    await tap(p, 'main a[href="/business-services/rnd-center"]')
    const a = await down(p, 5)
    await tap(p, 'main a[href^="/business-services/"]:not([href*="#"]):not([href$="/rnd-center"])')
    await p.goBack(); await p.waitForTimeout(800)
    return [a > 1000 && Math.abs((await y(p)) - a) < 30, `${a} → ${await y(p)}`]
  }], ['#구간 링크로 돌아오기', async (p) => {
    await down(p, 3); await tap(p, 'a[href="/business-services/stories"]'); await down(p, 2)
    await tap(p, 'a[href="/business-services#stories"]')
    return [Math.abs(await topOf(p, 'stories')) < 200, `구간 위치 ${await topOf(p, 'stories')}`]
  }], ['머리글의 #구간 링크를 두 번', async (p) => {
    await p.goto(BASE + '/business-services/ax-start', { waitUntil: 'load' }); await p.waitForTimeout(500); await down(p, 2)
    await tap(p, 'header a[href$="#faq"]'); const one = await topOf(p, 'faq')
    await down(p, 3); await tap(p, 'header a[href$="#faq"]'); const two = await topOf(p, 'faq')
    return [[one, two].every((t) => Math.abs(t) < 200), `${one} · ${two}`]
  }], ['값만 바뀐 것(?tab=)은 그대로', async (p) => {
    await p.goto(BASE + '/business-services/samples', { waitUntil: 'load' }); await p.waitForTimeout(500)
    const a = await down(p, 1); await tap(p, '[role="tab"][aria-selected="false"]')
    return [a > 200 && Math.abs((await y(p)) - a) < 30 && /tab=/.test(p.url()), `${a} → ${await y(p)} ${p.url()}`]
  }]], 4, async ([name, run]) => {
    const { ctx, p, live } = await open('/business-services', 1440)
    await live()
    const [good, why] = await run(p)
    ok(name, good, why)
    await ctx.close()
  })

  h('보이는 링크는 다음 화면을 미리 받아 둔다')
  {
    const re = /\/assets\/AxStartPage-[^/]+\.js$/
    const link = 'a[href="/business-services/ax-start"]'
    const { ctx, p, live } = await open('/business-services', 390)
    let early = 0
    const fonts = []
    p.on('request', (r) => { if (re.test(r.url())) early++; if (/pretendard/i.test(r.url()) && r.url().endsWith('.woff2')) fonts.push(`${new URL(p.url()).pathname} ${r.url().split('/').pop()}`) })
    await live()
    await p.locator(link).first().scrollIntoViewIfNeeded()
    await p.waitForTimeout(2000)
    await p.route(re, (r) => r.abort('failed')) // 이제부터는 못 받는다 — 그래도 바로 열려야 한다
    await tap(p, link)
    ok('다음 화면의 글꼴도 넘어가기 전에 받는다(글씨가 바뀌어 보이지 않게)', fonts.length === 2 && ['a', 'b'].every((x) => fonts.some((f) => f.startsWith(`/business-services pretendard-${x}`))), fonts.join(' · '))
    ok('누르기 전에 받아 두어, 누르면 바로 열린다', early === 1 && (await p.locator('h1').first().innerText()).length > 5 && p.url().endsWith('/ax-start') && (await p.locator('[data-error-fallback]').count()) === 0, `받은 횟수 ${early} · ${p.url()}`)
    await ctx.close()
  }
  {
    let hits = 0, loads = 0
    const { ctx, p, live } = await open('/business-services', 390, { before: async (pg) => {
      pg.on('request', (r) => { if (r.resourceType() === 'document') loads++ })
      await pg.route(/\/assets\/(AxStart|VentureMvp|ClientStories)Page-[^/]+\.js$/, (r) => { hits++; return r.fulfill({ status: 404, body: '404' }) })
    } })
    await live()
    await down(p, 4)
    await p.waitForTimeout(2500)
    ok('미리 받다 실패해도 읽던 화면을 새로고침하지 않는다', hits > 0 && loads === 1 && (await y(p)) > 500, `못 받음 ${hits} · 연 횟수 ${loads} · 자리 ${await y(p)}`)
    await ctx.close()
  }
  {
    let go
    const gate = new Promise((r) => { go = r })
    const { ctx, p, live } = await open('/business-services', 390, { save: true })
    let early = 0
    await p.route(/\/assets\/AxStartPage-[^/]+\.js$/, async (r) => { early++; await gate; await r.continue() })
    await live()
    await p.waitForTimeout(1500)
    const before = early
    await p.locator('a[href="/business-services/ax-start"]').first().evaluate((e) => e.click())
    const bar = p.getByText('다음 화면을 불러오는 중')
    await bar.waitFor({ state: 'attached', timeout: 3000 }).catch(() => {})
    const shown = await bar.count()
    go()
    await p.waitForFunction(() => !!document.querySelector('#samples, [data-ax-samples-all]'), null, { timeout: 8000 }).catch(() => {})
    ok('데이터 절약 모드는 미리 받지 않고, 누른 뒤 받는 동안 위에 줄이 보인다', before === 0 && early === 1 && shown === 1 && (await bar.count()) === 0, `미리 ${before} · 누른 뒤 ${early} · 줄 ${shown} → ${await bar.count()}`)
    await ctx.close()
  }

  await each(['/business-services', '/business-services/stories'], 2, async (u) => {
    const { ctx, p, live } = await open(u, 390, { save: true })
    await live()
    const more = []
    p.on('request', (r) => { if (/\.woff2/.test(r.url())) more.push(r.url().split('/').pop()) })
    await p.locator('button[aria-label="전체 메뉴 열기"]:visible').first().click()
    await p.locator('[role="dialog"]').waitFor()
    await p.waitForTimeout(500)
    const [menu, page] = await p.evaluate(() => [document.querySelector('[role="dialog"] a'), document.querySelector('#root h1')].map((e) => getComputedStyle(e).fontFamily))
    ok(`${u}: 메뉴가 페이지와 같은 글꼴 · 열 때 새로 받지 않는다`, menu === page && more.length === 0, `${menu.slice(0, 24)} / ${page.slice(0, 24)} · ${more.join(' ')}`)
    await ctx.close()
  })

  h('인터넷이 끊겨 코드를 못 받음')
  await each([['첫 코드', /\/assets\/index-[^/]+\.js$/], ['화면 코드', /\/assets\/BusinessServicesPage-[^/]+\.js$/]], 2, async ([name, re]) => {
    let loads = 0
    const { ctx, p } = await open('/business-services', 390, { before: async (pg) => {
      pg.on('request', (r) => { if (r.resourceType() === 'document') loads++ })
      await pg.route(re, async (r) => {
        // 모양(CSS)까지는 받은 뒤에 끊긴다 · '화면 코드'는 첫 코드까지도 받은 뒤에
        await pg.waitForFunction((app) => (app ? window.__app : document.body && getComputedStyle(document.body).margin === '0px'), name === '화면 코드').catch(() => {})
        await pg.context().setOffline(true)
        await r.abort('internetdisconnected')
      })
    } })
    await p.waitForTimeout(1500)
    const at = await down(p, 3)
    await p.waitForTimeout(1500)
    const kept = await p.evaluate(() => document.querySelector('#root h1')?.innerText ?? '')
    const once = loads
    await p.unroute(re)
    await ctx.setOffline(false)
    const back = await p.waitForFunction(alive, null, { timeout: 15000 }).then(() => true, () => false)
    await p.waitForTimeout(700)
    const now = await y(p)
    ok(`${name}: 읽던 글은 그대로 · 다시 연결되면 읽던 자리에서 스스로 살아난다`, kept.length > 5 && once === 1 && back && at > 500 && Math.abs(now - at) < 60, `글 ${kept.length}자 · 연 횟수 ${once} · 되살아남 ${back} · 자리 ${at} → ${now}`)
    await ctx.close()
  })
  await each(['비행기 모드', '와이파이는 잡혀 있는데 안 됨'], 2, async (how) => {
    const { ctx, p, live } = await open('/business-services', 390, { save: true })
    await live()
    const all = () => true
    const cut = () => (how === '비행기 모드' ? ctx.setOffline(true) : p.route(all, (r) => r.abort('failed')))
    const mend = () => (how === '비행기 모드' ? ctx.setOffline(false) : p.unroute(all))
    await cut()
    await tap(p, 'a[href="/business-services/venture-mvp"]')
    const box = p.locator('[data-error-fallback]')
    const said = await box.locator('h1').innerText({ timeout: 6000 }).catch(() => '')
    await box.getByRole('button', { name: '보던 화면으로' }).click({ timeout: 2000 }).catch(() => {})
    await p.waitForTimeout(500)
    const home = new URL(p.url()).pathname === '/business-services' && (await box.count()) === 0
    await tap(p, 'a[href="/business-services/venture-mvp"]')
    await mend()
    const opened = await p.waitForFunction(() => location.pathname.endsWith('/venture-mvp') && !document.querySelector('[data-error-fallback]') && !!document.querySelector('#mvp-refs'), null, { timeout: 15000 }).then(() => true, () => false)
    ok(`${how}: 다른 화면을 누르면 끊겼다고 알려 주고 · 보던 화면으로 돌아갈 수 있고 · 연결되면 스스로 열린다`, /끊겼/.test(said) && home && opened, `"${said}" · 돌아감 ${home} · 열림 ${opened}`)
    await ctx.close()
  })
  {
    let go
    const gate = new Promise((r) => { go = r })
    const { ctx, p, live } = await open('/business-services/ax-start', 390, { before: (pg) => pg.route('**/assets/*.js', async (r) => { await gate; await r.continue() }) })
    await p.locator('button:visible', { hasText: '상담 신청' }).first().click()
    const note = p.getByText('인터넷이 느려')
    const quiet = await note.count()
    await note.waitFor({ timeout: 5000 }).catch(() => {})
    const shown = await note.count()
    go()
    const l = await live()
    await p.waitForTimeout(400)
    ok('느린 인터넷: 누른 뒤 반응이 늦으면 한 줄로 알려 주고, 열리면 사라진다', quiet === 0 && shown === 1 && l && (await note.count()) === 0 && (await p.locator('[role="dialog"]').count()) === 1, `전 ${quiet} · 뜸 ${shown} · 후 ${await note.count()}`)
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
