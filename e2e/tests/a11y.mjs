// 접근성(axe-core) — 사이트맵의 모든 페이지 + 로그인 · 없는 주소에 '심각(serious)·치명(critical)' 위반이 하나도 없어야 한다
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { launch, newPage, go, ok, h, done, AXE_SOURCE, ROOT } from '../lib/qa.mjs'
const AXE = AXE_SOURCE()
const SITEMAP = [...readFileSync(join(dirname(ROOT), 'public/sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/miraeailab\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/')
const R = process.env.ROUTES?.split(/\s+/).filter(Boolean) ?? [...SITEMAP, '/login', '/signup', '/forgot-password', '/saved', '/no-such-page']
const b = await launch()
for (const W of [390, 1280]) {
  h(`${W}px · ${R.length}개`)
  const queue = [...R]
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let r; (r = queue.shift()); ) {
      const { ctx, p } = await newPage(b, W, W < 768 ? 844 : 900)
      await go(p, r)
      // 끝까지 한 번 내려서 나중에 그려지는 요소까지 검사한다
      await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } window.scrollTo(0, 0) })
      await p.waitForTimeout(300)
      await p.addScriptTag({ content: AXE })
      const v = await p.evaluate(async () => {
        const out = await window.axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } })
        // 큰 틀(본문 영역 표시)은 중간 등급이라도 지킨다 — 화면을 읽어 주는 프로그램이 '본문으로 건너뛰기'에 쓴다
        return out.violations.filter((x) => x.impact === 'serious' || x.impact === 'critical' || x.id === 'landmark-one-main').map((x) => `${x.id}(${x.nodes.length}): ${x.nodes[0]?.html.slice(0, 120)}`)
      })
      ok(`${r}: 심각·치명 접근성 위반 없음 · 본문 영역 표시`, v.length === 0, v.join(' | '))
      await ctx.close()
    }
  }))
}
await b.close(); done()
