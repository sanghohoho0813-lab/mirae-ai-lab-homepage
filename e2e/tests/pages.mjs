// 전 페이지 점검 — 오류(스크립트·콘솔) · 못 받은 파일 · 깨진 이미지 · 가로 넘침 · 맨 아래 바탕색(시스템 바 띠)이 화면 맨 아래 색과 같은지
import { launch, newPage, go, ok, h, done, BASE, WIDTHS } from '../lib/qa.mjs'
const ROUTES = (process.env.ROUTES || `/ /consultants /login /signup /forgot-password /business-services /business-services/ax-start /business-services/venture-mvp /business-services/samples /business-services/samples?tab=ax /business-services/cases/medical-waste /business-services/stories /business-services/all /business-diagnosis /terms /privacy /refund-policy /business-info
/business-services/employment-subsidy /business-services/venture-innovation /business-services/ai-ax-system /business-services/ax-full-package /business-services/rnd-center /business-services/growth-roadmap-package
/ax-industries/manufacturing /ax-industries/beauty /ax-industries/healthcare /ax-industries/hair-salon /business-services/ax /business-services/funding-consulting /mypage /my-tools /no-such-page`).split(/\s+/).filter(Boolean)
const b = await launch()
const tops = []
// 화면 맨 아래 한가운데 내용 색(캔버스로 rgb 로 바꿔 비교 — 부품의 색 읽기 코드와 독립)
const probe = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1
  const cx = cv.getContext('2d', { willReadFrequently: true })
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data] }
  const root = document.documentElement
  let want = [255, 255, 255, 255]
  for (const el of document.elementsFromPoint(Math.round(innerWidth / 2), Math.max(0, innerHeight - 2))) {
    if (el === root || el === document.body) continue
    const v = rgba(getComputedStyle(el).backgroundColor)
    if (v[3] >= 217) { want = v; break }
  }
  const got = rgba(getComputedStyle(root).backgroundColor)
  const same = want.slice(0, 3).every((x, i) => Math.abs(x - got[i]) <= 2)
  const lum = (got[0] * 0.299 + got[1] * 0.587 + got[2] * 0.114) / 255
  return { same, want: want.slice(0, 3).join(','), got: got.slice(0, 3).join(','), lum }
}
for (const W of WIDTHS) {
  h(`${W}px`)
  for (const r of ROUTES) {
    // 개발 서버는 처음 보는 화면의 부품을 준비하며 페이지를 한 번 새로고침할 때가 있다 — 그때는 한 번 더 확인한다
    let ctx = null
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const opened = await newPage(b, W, W < 768 ? 844 : 900)
        ctx = opened.ctx
        const { p, errs } = opened
        const cons = [], bad = []
        // 없는 주소는 화면을 보여 주되 '없음(404)'으로 답해야 한다(검색에 남지 않게)
        const gone = r === '/no-such-page'; let answered = 0
        p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource: net::ERR_NAME_NOT_RESOLVED|googletagmanager|kakao|daum|ERR_NAME/.test(m.text())) cons.push(m.text().slice(0, 140)) })
        p.on('response', (res) => { const u = res.url(); if (u === BASE + r && gone) return void (answered = res.status()); if (u.startsWith(BASE) && res.status() >= 400 && !u.includes('/api/')) bad.push(`${res.status()} ${u.replace(BASE, '')}`) })
        p.on('requestfailed', (q) => { const u = q.url(); if (u.startsWith(BASE) && !/\.(mp4|webm)$/.test(u)) bad.push(`FAIL ${u.replace(BASE, '')} ${q.failure()?.errorText}`) })
        try { await go(p, r) } catch (e) { ok(`${r}: 열림`, false, String(e).slice(0, 120)); await ctx.close(); break }
        const final = new URL(p.url()); const at = final.pathname + final.search
        const info = await p.evaluate(() => ({
          over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src') && !i.closest('[aria-hidden="true"]') && i.loading !== 'lazy').map((i) => i.getAttribute('src')).slice(0, 4),
          title: document.title,
        }))
        // 맨 아래 띠 색 — 맨 위 · 중간 · 맨 아래에서 html 바탕색 = 화면 맨 아래 내용 색
        const tints = []
        for (const f of [0, 0.5, 1]) {
          await p.evaluate((f) => window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * f, behavior: 'instant' }), f)
          await p.waitForTimeout(700)
          const t = await p.evaluate(probe)
          tints.push(t.same ? 'ok' : `${t.want}≠${t.got}`)
          if (f === 0) tops.push([r, W, t.lum])
        }
        const tag = `${r}${at !== r ? ' → ' + at : ''}`
        ok(`${tag}: 스크립트 오류 없음`, errs.length === 0, errs.join(' | ').slice(0, 200))
        if (gone) ok(`${tag}: '없음(404)'으로 답함`, answered === 404 && !!(await p.$('[data-not-found]')), answered)
        const said = gone ? cons.filter((c) => !/status of 404/.test(c)) : cons
        ok(`${tag}: 콘솔 오류 없음`, said.length === 0, said.join(' | ').slice(0, 300))
        ok(`${tag}: 못 받은 파일 없음`, bad.length === 0, bad.slice(0, 4).join(' | '))
        ok(`${tag}: 깨진 이미지 없음`, info.broken.length === 0, info.broken.join(','))
        ok(`${tag}: 가로 넘침 없음`, info.over <= 0, String(info.over))
        ok(`${tag}: 맨 아래 띠 색 = 화면 맨 아래 색(위·중간·아래)`, tints.every((t) => t === 'ok'), tints.join(' / '))
        await ctx.close()
        break
      } catch (e) {
        await ctx?.close().catch(() => {})
        if (attempt === 1 || !/context was destroyed|navigat/i.test(String(e))) throw e
        console.log(`  (${r}: 개발 서버가 페이지를 새로고침해 한 번 더 확인)`)
      }
    }
  }
}
// 어두운 첫 화면은 띠도 어둡게(녹화에서 문제였던 곳)
for (const [r, W, l] of tops) if (['/', '/consultants'].includes(r) && W === 390) ok(`${r} ${W}px: 첫 화면 맨 아래 띠가 어두움`, l < 0.2, l.toFixed(2))
// 상품 페이지 — PC 에서는 넓게 펴져 첫 화면에 제목 · 가격 · 신청 버튼이 함께 보이고, 카드 줄에 빈칸이 남지 않는다
if (!process.env.ROUTES && WIDTHS.some((w) => w >= 1024)) {
  h('상품 페이지 PC 배치')
  for (const slug of ['venture-innovation', 'innobiz-certification', 'provisional-payment']) {
    const { ctx, p } = await newPage(b, 1280, 860)
    await go(p, `/business-services/${slug}`)
    const box = (l) => l.first().boundingBox()
    const title = await box(p.locator('main h1')), cta = await box(p.locator('main').getByRole('button', { name: '가능성 진단 신청하기' }))
    ok(`${slug}: 첫 화면에 제목과 신청 버튼이 나란히`, !!title && !!cta && cta.y + cta.height < 860 && cta.x > title.x + 400, JSON.stringify([title, cta]))
    const lone = await p.evaluate(() => [...document.querySelectorAll('main section .grid')].filter((g) => {
      const kids = [...g.children].map((c) => c.getBoundingClientRect()).filter((r) => r.width > 0)
      if (kids.length < 3) return false
      const box = g.getBoundingClientRect(), last = kids.filter((r) => Math.abs(r.top - kids[kids.length - 1].top) < 4)
      return Math.abs(last[0].left - box.left - (box.right - last[last.length - 1].right)) > 12
    }).map((g) => g.innerText.slice(0, 40)))
    ok(`${slug}: 카드 마지막 줄이 한쪽으로 쏠리지 않음`, lone.length === 0, lone.join(' / '))
    await ctx.close()
  }
}
// 폰 글자를 130% 로 키워 쓰는 분 — 옆으로 밀리지 않고, 아래 버튼 줄 · 가격이 칸 밖으로 나가지 않는다
if (!process.env.ROUTES && WIDTHS.includes(390)) {
  h('큰 글씨(130%)')
  for (const r of ['/business-services', '/business-services/ax-start', '/business-services/venture-innovation', '/business-services/all', '/signup']) {
    const { ctx, p } = await newPage(b, 360, 780)
    await go(p, r)
    await p.addStyleTag({ content: 'html{-webkit-text-size-adjust:130%!important;text-size-adjust:130%!important}' })
    await p.waitForTimeout(300)
    const bad = await p.evaluate(() => {
      const out = [], W = document.documentElement.clientWidth
      if (document.documentElement.scrollWidth > W) out.push('옆으로 ' + (document.documentElement.scrollWidth - W) + 'px')
      // 카드 배경 장식은 일부러 칸 밖까지 퍼진다 — 글자가 든 것만 잰다
      for (const e of document.querySelectorAll('[data-bottom-bar] a, [data-bottom-bar] button, main a[href^="/business-services/"]')) {
        const right = e.getBoundingClientRect().right
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT)
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const r = document.createRange()
          r.selectNodeContents(n)
          const q = r.getBoundingClientRect()
          if (n.data.trim() && q.width && q.right > right + 1) out.push(n.data.trim().slice(0, 30))
        }
      }
      return out
    })
    ok(`${r}: 글자를 키워도 넘치지 않음`, bad.length === 0, bad.join(' / '))
    await ctx.close()
  }
}
// 업종 페이지의 사진 크게 보기 — 확대 도구는 처음 누를 때 받는다
if (!process.env.ROUTES) {
  h('업종 사진 크게 보기')
  for (const W of WIDTHS) {
    const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
    await go(p, '/ax-industries/beauty')
    const open = () => p.getByRole('button', { name: /화면 크게 보기/ }).click()
    const shown = () => p.locator('.pswp--open').waitFor({ timeout: 5000 }).then(() => true, () => false)
    const closed = () => p.locator('.pswp').waitFor({ state: 'detached', timeout: 5000 }).then(() => true, () => false)
    await open()
    ok(`${W}px: 누르면 크게 열린다`, (await shown()) && (await p.locator('.pswp img').first().isVisible()))
    await p.keyboard.press('Escape')
    ok(`${W}px: ESC 로 닫힌다`, await closed())
    await p.waitForTimeout(300)
    await open(); await shown(); await p.waitForTimeout(400)
    await p.goBack()
    ok(`${W}px: 뒤로 가기는 사진만 닫고 페이지는 그대로`, (await closed()) && new URL(p.url()).pathname === '/ax-industries/beauty', p.url())
    ok(`${W}px: 오류 없음`, errs.length === 0, errs[0])
    await ctx.close()
  }
}
await b.close(); done()
