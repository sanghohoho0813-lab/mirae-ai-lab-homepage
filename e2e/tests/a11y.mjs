// 접근성(axe-core) — 사이트맵의 모든 페이지 + 로그인 · 없는 주소에 위반이 하나도 없어야 한다(등급 상관없이)
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { launch, newPage, go, ok, h, done, AXE_SOURCE, ROOT, WIDTHS } from '../lib/qa.mjs'
const AXE = AXE_SOURCE()
const SITEMAP = [...readFileSync(join(dirname(ROOT), 'public/sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/miraeailab\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/')
const R = process.env.ROUTES?.split(/\s+/).filter(Boolean) ?? [...SITEMAP, '/login', '/signup', '/forgot-password', '/saved', '/no-such-page']
const b = await launch()
/** 등급과 상관없이 하나도 없어야 한다 — 제목 순서 · 구간 표시도 화면을 읽어 주는 프로그램이 건너뛰며 듣는 데 쓴다 */
const scan = async (p) => {
  await p.addScriptTag({ content: AXE })
  return p.evaluate(async () => {
    const out = await window.axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } })
    return out.violations.map((x) => `${x.id}(${x.nodes.length}): ${x.nodes[0]?.html.slice(0, 120)}`)
  })
}
const consult = (p) => p.locator('button:visible', { hasText: /^(상담 신청|가능성 진단)/ }).first().click()
const answer = async (p) => {
  await p.locator('button:visible', { hasText: /시작하기/ }).first().click()
  await p.locator('[role="radio"], [role="checkbox"]').first().waitFor()
}
const finish = async (p) => {
  await answer(p)
  for (let i = 0; i < 40 && !(await p.locator('#lg-company').count()); i++) {
    const opt = p.locator('[role="radio"], [role="checkbox"]')
    if (!(await opt.count())) break
    await opt.first().click().catch(() => {})
    await p.waitForTimeout(260)
    const next = p.locator('button:visible:not([disabled])', { hasText: /^(다음|결과 보기|결과 확인|계속)/ })
    if (await next.count()) await next.first().click().catch(() => {})
    await p.waitForTimeout(300)
  }
}
/** 눌러야 보이는 것들 — 첫 화면만 검사하면 놓친다 */
const OPENED = [
  ['전체 메뉴', '/business-services', (p) => p.locator('button[aria-label*="메뉴"]:visible').first().click()],
  ['상담 창', '/business-services', consult],
  ['상담 창(2주 빌드)', '/business-services/venture-mvp', consult],
  ['가능성 진단 창', '/business-services/rnd-center', consult],
  ['1분 진단 질문', '/business-diagnosis', answer],
  ['1분 진단 결과', '/business-diagnosis', finish],
  ['사례 풀이 모두 펼침', '/business-services/cases/medical-waste', (p) => p.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)))],
  ['용어 풀이 창', '/business-services/cases/medical-waste', (p) => p.locator('[data-term]').first().click()],
]
for (const W of WIDTHS) {
  h(`${W}px · ${R.length}개`)
  const queue = [...R]
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let r; (r = queue.shift()); ) {
      const { ctx, p } = await newPage(b, W, W < 768 ? 844 : 900)
      await go(p, r)
      // 끝까지 한 번 내려서 나중에 그려지는 요소까지 검사한다
      await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } window.scrollTo(0, 0) })
      await p.waitForTimeout(300)
      const v = await scan(p)
      ok(`${r}: 접근성 위반 없음(모든 등급)`, v.length === 0, v.join(' | '))
      await ctx.close()
    }
  }))
  h(`열린 창 · 펼친 내용 · ${W}px`)
  for (const [name, r, open] of OPENED) {
    const { ctx, p } = await newPage(b, W, W < 768 ? 844 : 900)
    await go(p, r)
    await open(p)
    await p.waitForTimeout(700)
    const v = await scan(p)
    ok(`${name}: 접근성 위반 없음`, v.length === 0, v.join(' | '))
    await ctx.close()
  }
}
await b.close(); done()
