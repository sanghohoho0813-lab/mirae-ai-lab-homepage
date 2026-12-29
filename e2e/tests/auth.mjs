// 로그인 — 로그인 도구(supabase, 200KB)를 필요할 때만 받으면서도 로그인 · 로그아웃 · 돌아오기가 그대로 되는지.
// 가짜 로그인 서버 주소로 따로 빌드해 띄우고, 그 서버의 답은 여기서 흉내 낸다(실제 계정 · DB 는 건드리지 않는다).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { launch, ok, h, done, ROOT } from '../lib/qa.mjs'
import { serveDist } from '../lib/serve.mjs'

const AUTH = 'https://qa-test.supabase.co'
const KEY = 'sb-qa-test-auth-token'
const out = mkdtempSync(join(tmpdir(), 'auth-build-'))
execFileSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: dirname(ROOT), stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, VITE_SUPABASE_URL: AUTH, VITE_SUPABASE_ANON_KEY: 'dummy' } })
const server = await serveDist(out, 0)
const BASE = `http://127.0.0.1:${server.address().port}`
// 로그인 도구가 든 파일 이름
const LIB = readdirSync(join(out, 'assets')).filter((f) => f.endsWith('.js') && readFileSync(join(out, 'assets', f), 'utf8').includes('GoTrueClient'))

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
const USER = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'qa@example.com', app_metadata: { provider: 'email' }, user_metadata: { name: '테스트' }, created_at: '2026-01-01T00:00:00Z' }
const session = (left = 3600) => { const exp = Math.floor(Date.now() / 1000) + left; return { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: USER.id, exp, role: 'authenticated' })}.sig`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'qa-refresh', user: USER } }
const PROFILE = { id: USER.id, name: '테스트', email: USER.email, role: 'member', member_type: 'business', onboarding_status: 'completed' }
// 관리자 화면에 보일 가짜 진단 신청(목록 · 상세 답을 한 번에)
const LEAD = { id: 'l1', company_name: '예시정밀', representative_name: '홍길동', phone: '01012345678', email: 'a@example.com', lead_grade: 'A', lead_score: 88, lead_status: 'new', source_channel: '=1+1', flags: ['hot'], consultation_consent: true, privacy_consent_version: 'v1', created_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z' }
const LEADS = { ok: true, leads: [LEAD], sessions: [], stats: { total: 1, today: 0, gradeA: 1, consented: 1, highPriority: 1 }, lead: LEAD, session: null, events: [] }
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }

const b = await launch()
async function open({ W = 1280, signedIn = false, block = false, expired = false, down = false, admin = false, ua } = {}) {
  const ctx = await b.newContext({ viewport: { width: W, height: 860 }, isMobile: W < 700, hasTouch: W < 700, ...(ua && { userAgent: ua }), locale: 'ko-KR', reducedMotion: 'reduce' })
  const calls = [], libs = [], errs = [], flags = { block, down }, me = admin ? { ...PROFILE, role: 'admin' } : PROFILE
  await ctx.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(/\/api\/admin\/business-leads/.test(r.request().url()) ? LEADS : { ok: true }) }))
  await ctx.route(`${AUTH}/**`, (r) => {
    const q = r.request(), u = new URL(q.url())
    if (flags.down) return r.abort('internetdisconnected') // 로그인 서버에만 닿지 않는 상태
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: CORS })
    calls.push(`${q.method()} ${u.pathname}${u.search}`)
    const json = (body, status = 200) => r.fulfill({ status, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(body) })
    if (u.pathname === '/auth/v1/token') return u.searchParams.get('grant_type') === 'password' && q.postDataJSON().password !== 'right-password' ? json({ error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400) : json(session())
    if (u.pathname === '/auth/v1/user') return json(USER)
    if (u.pathname === '/auth/v1/logout') return r.fulfill({ status: 204, headers: CORS })
    if (u.pathname === '/rest/v1/profiles') return json(q.method() === 'GET' ? (/vnd\.pgrst\.object/.test(q.headers().accept) ? me : [me]) : [])
    if (u.pathname === '/rest/v1/user_roles') return json([{ role: 'ceo' }, ...(admin ? [{ role: 'admin' }] : [])])
    return json([])
  })
  await ctx.route((u) => LIB.some((f) => u.pathname.endsWith('/' + f)), (r) => { libs.push(r.request().url()); return flags.block ? r.abort('internetdisconnected') : r.continue() })
  if (signedIn) await ctx.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1') } }, [KEY, JSON.stringify(session(expired ? -60 : 3600))])
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => { if (/hydrat/i.test(m.text())) errs.push(m.text()) })
  const go = async (path) => { await p.goto(BASE + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(300) }
  const guest = () => p.getByRole('link', { name: '로그인', exact: true }).first().isVisible()
  const member = () => p.locator('header').getByRole('button', { name: /테스트/ }).first().waitFor({ timeout: 6000 }).then(() => true, () => false)
  return { ctx, p, go, calls, libs, errs, guest, member, flags }
}
const login = async (p, pw) => { await p.fill('#email', USER.email); await p.fill('#password', pw); await p.getByRole('button', { name: '이메일로 로그인' }).click() }
const cases = {
  '처음 온 손님': async (t) => {
    const s = await open()
    for (const u of ['/', '/business-services', '/business-services/ax-start', '/business-services/rnd-center', '/business-diagnosis', '/ax-industries/beauty']) await s.go(u)
    t('로그인 도구를 받지 않는다', LIB.length > 0 && s.libs.length === 0, s.libs.join(' '))
    t('로그인 서버에 묻지 않는다', s.calls.length === 0, s.calls.join(' '))
    t('로그인 · 회원가입 버튼이 보인다', await s.guest())
    await s.go('/mypage')
    t('회원 화면은 로그인으로 보낸다(돌아올 주소 포함)', /\/login\?next=%2Fmypage/.test(s.p.url()), s.p.url())
    t('로그인 화면에서는 도구를 미리 받는다', s.libs.length > 0)
    t('오류 없음', s.errs.length === 0, s.errs[0])
    return s
  },
  '이메일로 로그인 → 로그아웃': async (t) => {
    const s = await open()
    await s.go('/business-services')
    await s.p.getByRole('link', { name: '로그인', exact: true }).first().click()
    await s.p.waitForSelector('#email')
    await login(s.p, 'wrong-password')
    await s.p.getByRole('alert').waitFor({ timeout: 6000 }).catch(() => {})
    t('비밀번호가 틀리면 알려 준다', /올바르지 않습니다/.test(await s.p.getByRole('alert').innerText().catch(() => '')))
    t('적은 이메일은 그대로', (await s.p.inputValue('#email')) === USER.email)
    await login(s.p, 'right-password')
    await s.p.waitForURL(/\/business-services$/, { timeout: 9000 }).catch(() => {})
    t('로그인하면 보던 화면으로 돌아간다', /\/business-services$/.test(s.p.url()), s.p.url())
    t('머리글에 이름이 보인다', await s.member())
    await s.p.reload({ waitUntil: 'networkidle' })
    t('새로고침해도 로그인이 유지된다', await s.member())
    await s.p.locator('header').getByRole('button', { name: /테스트/ }).first().click()
    await s.p.getByRole('menuitem', { name: '로그아웃' }).or(s.p.getByRole('button', { name: '로그아웃' })).first().click()
    await s.p.waitForTimeout(900)
    t('로그아웃하면 로그인 버튼으로 바뀐다', await s.guest())
    t('로그인 기록이 지워진다', (await s.p.evaluate((k) => localStorage.getItem(k), KEY)) === null)
    t('오류 없음', s.errs.length === 0, s.errs[0])
    return s
  },
  '로그인한 채로 들어오기': async (t) => {
    const s = await open({ signedIn: true })
    await s.go('/business-services')
    t('머리글에 이름이 보인다', await s.member())
    await s.go('/login')
    await s.p.waitForURL(/\/business-services$/, { timeout: 6000 }).catch(() => {})
    t('로그인 화면은 건너뛴다', /\/business-services$/.test(s.p.url()), s.p.url())
    await s.go('/mypage')
    t('회원 화면이 열린다', /\/mypage$/.test(s.p.url()) && /테스트/.test(await s.p.locator('body').innerText()), s.p.url())
    t('오류 없음', s.errs.length === 0, s.errs[0])
    return s
  },
  '관리자가 폰으로 진단 신청 보기': async (t) => {
    const s = await open({ W: 390, signedIn: true, admin: true })
    await s.go('/admin/business-leads')
    const card = s.p.getByRole('listitem').getByRole('button', { name: /예시정밀/ })
    const box = await card.boundingBox().catch(() => null)
    t('첫 화면에서 신청이 바로 보인다(카드)', !!box && box.y + box.height < 500, JSON.stringify(box))
    await s.p.getByRole('button', { name: '조건 고르기' }).click()
    const small = await s.p.locator('main').locator('input, select').evaluateAll((l) => l.filter((e) => e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 16).length)
    t('칸을 눌러도 아이폰이 화면을 확대하지 않는다(글씨 16px 이상)', small === 0, `작은 칸 ${small}개`)
    t('목록에서는 전화번호를 가린다', !(await s.p.locator('main').innerText()).includes('1234-5678'))
    const [file] = await Promise.all([s.p.waitForEvent('download', { timeout: 5000 }), s.p.getByRole('button', { name: /CSV/ }).click()])
    const csv = readFileSync(await file.path(), 'utf8')
    t('엑셀로 내려받으면 손님이 적은 글이 수식으로 실행되지 않는다', csv.includes('"예시정밀"') && csv.includes(`"'=1+1"`) && !csv.includes('"=1+1"'), csv.slice(-200))
    await card.click()
    t('누르면 전화 걸기 링크가 있는 상세가 열린다', await s.p.getByRole('dialog').locator('a[href="tel:01012345678"]').waitFor({ timeout: 4000 }).then(() => true, () => false))
    t('옆으로 넘치지 않는다', (await s.p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) === 0)
    t('오류 없음', s.errs.length === 0, s.errs[0])
    return s
  },
  '구글 · 카카오에서 돌아오기': async (t) => {
    const s = await open()
    await s.ctx.addInitScript((k) => localStorage.setItem(k + '-code-verifier', JSON.stringify('qa-verifier')), KEY)
    await s.go('/auth/callback?code=qa-code&next=%2Fconsultants')
    await s.p.waitForURL(/\/consultants$/, { timeout: 9000 }).catch(() => {})
    t('로그인을 마치고 보던 화면으로 간다', /\/consultants$/.test(s.p.url()), s.p.url())
    t('받은 값으로 로그인을 확인했다', s.calls.some((c) => /grant_type=pkce/.test(c)))
    await s.go('/auth/callback?error=access_denied')
    t('취소하면 알려 준다', /로그인이 취소되었습니다/.test(await s.p.locator('body').innerText()))
    return s
  },
  '카톡 안에서 연 로그인 화면': async (t) => {
    const s = await open({ W: 390, ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 25.8.0' })
    await s.go('/login')
    await s.p.getByRole('button', { name: /^Google로/ }).click()
    t('구글이 막는 화면으로 보내지 않고 다른 브라우저로 여는 법을 알려 준다', await s.p.getByRole('alert').filter({ hasText: '다른 브라우저로 열기' }).waitFor({ timeout: 4000 }).then(() => true, () => false))
    t('로그인 화면에 그대로 있다', /\/login$/.test(s.p.url()), s.p.url())
    return s
  },
  '다른 탭에서 로그인': async (t) => {
    const s = await open()
    await s.go('/business-services')
    const other = await s.ctx.newPage()
    await other.goto(BASE + '/login', { waitUntil: 'networkidle' })
    await login(other, 'right-password')
    t('먼저 열어 둔 탭도 로그인된다', await s.member())
    return s
  },
  '로그인 도구를 못 받을 때': async (t) => {
    const s = await open({ block: true })
    await s.go('/login')
    await login(s.p, 'right-password')
    await s.p.getByRole('alert').waitFor({ timeout: 6000 }).catch(() => {})
    const said = await s.p.getByRole('alert').innerText().catch(() => '')
    t('연결이 안 된다고 알려 준다(멈춰 있지 않다)', /인터넷 연결/.test(said) || (await s.p.getByRole('button', { name: '이메일로 로그인' }).isEnabled()), said)
    s.flags.block = false
    if (!(await s.p.inputValue('#password'))) await s.p.waitForTimeout(300)
    await login(s.p, 'right-password')
    await s.p.waitForURL(/\/business-services$/, { timeout: 9000 }).catch(() => {})
    t('다시 연결되면 로그인된다', /\/business-services$/.test(s.p.url()), s.p.url())
    return s
  },
  '로그인한 사람이 로그인 도구를 못 받을 때': async (t) => {
    const s = await open({ signedIn: true, block: true })
    await s.go('/mypage')
    const again = s.p.getByRole('button', { name: /다시 열기|새로고침/ })
    await again.first().waitFor({ timeout: 9000 }).catch(() => {})
    t('회원 화면: 로그인하라고 하지 않고 다시 열게 한다', (await again.count()) === 1 && (await s.p.locator('#password').count()) === 0, s.p.url())
    await s.go('/login?next=%2Fmypage')
    const btn = s.p.getByRole('button', { name: '다시 열기' })
    await btn.waitFor({ timeout: 9000 }).catch(() => {})
    t('로그인 화면으로 왔어도 로그인 칸 대신 다시 열게 한다', (await btn.count()) === 1 && (await s.p.locator('#password').count()) === 0, s.p.url())
    s.flags.block = false
    await btn.click({ timeout: 3000 })
    await s.p.waitForURL(/\/mypage$/, { timeout: 9000 }).catch(() => {})
    t('다시 연결되면 가려던 화면으로 돌아간다', /\/mypage$/.test(s.p.url()), s.p.url())
    return s
  },
  '로그인이 오래돼 다시 확인해야 하는데 서버에 못 닿을 때': async (t) => {
    const s = await open({ signedIn: true, expired: true, down: true })
    await s.p.goto(BASE + '/login?next=%2Fmypage')
    const btn = s.p.getByRole('button', { name: '다시 열기' })
    await btn.waitFor({ timeout: 45000 }).catch(() => {})
    t('손님으로 치지 않고 다시 열게 한다', (await btn.count()) === 1 && (await s.p.locator('#password').count()) === 0, s.p.url())
    s.flags.down = false
    await btn.click({ timeout: 3000 }).catch(() => {})
    await s.p.waitForURL(/\/mypage$/, { timeout: 12000 }).catch(() => {})
    t('다시 닿으면 로그인된 채로 가려던 화면으로', /\/mypage$/.test(s.p.url()), s.p.url())
    return s
  },
  '비밀번호 찾기': async (t) => {
    const s = await open({ block: true })
    await s.go('/forgot-password')
    const send = async () => { await s.p.fill('#email', USER.email); await s.p.getByRole('button', { name: '재설정 링크 보내기' }).click(); await s.p.waitForTimeout(700) }
    await send()
    t('요청을 못 보냈으면 보냈다고 하지 않는다', (await s.p.getByRole('status').count()) === 0 && !s.calls.some((c) => c.includes('/recover')))
    s.flags.block = false
    await send()
    await s.p.getByRole('status').waitFor({ timeout: 6000 }).catch(() => {})
    t('다시 연결되면 재설정 메일을 요청한다', (await s.p.getByRole('status').count()) === 1 && s.calls.some((c) => c.includes('/recover')), s.calls.join(' '))
    s.flags.down = true
    await s.p.reload({ waitUntil: 'load' })
    await send()
    t('도구는 받았지만 서버에 못 닿았을 때도 보냈다고 하지 않는다', (await s.p.getByRole('status').count()) === 0 && (await s.p.getByRole('alert').count()) >= 1)
    return s
  },
}
try {
  // 나란히 돌리고, 결과는 순서대로 적는다
  const all = await Promise.all(Object.entries(cases).map(async ([name, fn]) => {
    const rows = []
    try { const s = await fn((n, c, x = '') => rows.push([n, c, c ? '' : x])); await s.ctx.close() } catch (e) { rows.push(['끝까지 진행', false, e.message.split('\n')[0]]) }
    return [name, rows]
  }))
  for (const [name, rows] of all) { h(name); for (const r of rows) ok(...r) }
} finally {
  await b.close(); server.close(); rmSync(out, { recursive: true, force: true })
}
done()
