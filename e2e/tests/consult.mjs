// 상담 신청 · 1분 진단 신청 — 잘못 적었을 때, 보내지 못했을 때, 보낸 뒤까지. 실제로 보내지 않는다(가짜 응답).
import { launch, newPage, go, ok, h, done, overflow } from '../lib/qa.mjs'
const DLG = '[role="dialog"][aria-modal="true"]'
const b = await launch()
const focused = async (p) => { await p.waitForTimeout(150); return p.evaluate(() => document.activeElement?.id ?? '') }
const inView = (p, sel) => p.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight }, sel)

for (const [W, H] of [[390, 760], [1280, 800]]) {
  for (const path of ['/business-services', '/business-services/ax-start', '/business-services/rnd-center']) {
    h(`상담 창 ${path} · ${W}px`)
    const sent = []
    let mode = 'ok'
    const { ctx, p, errs } = await newPage(b, W, H, {
      api: async (r) => {
        if (!r.request().url().endsWith('/api/consult')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
        sent.push(JSON.parse(r.request().postData() || '{}'))
        if (mode === 'offline') return r.abort('internetdisconnected')
        if (mode === 'server') return r.fulfill({ status: 500, contentType: 'application/json', body: '{"ok":false,"message":"RESEND_API_KEY missing","debugCode":"no_env"}' })
        await new Promise((x) => setTimeout(x, 400))
        return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"message":"접수"}' })
      },
    })
    await go(p, path)
    const btn = p.locator('button:visible', { hasText: /^(상담 신청.*|가능성 진단.*)$/ }).first()
    await btn.click()
    await p.locator(DLG).waitFor()
    const submit = p.locator(`${DLG} button[type="submit"]`)
    await submit.click()
    ok('빈 칸: 성함을 적어 달라고 하고 그 칸으로', (await focused(p)) === 'consult-name' && (await p.locator('#consult-basic-err').innerText()).includes('성함'))
    await p.fill('#consult-name', '테스트')
    await submit.click()
    ok("연락처가 '010-' 그대로: 보내지 않고 알려 줌", (await focused(p)) === 'consult-contact' && (await p.locator('#consult-basic-err').innerText()).includes('연락처를 끝까지') && sent.length === 0)
    await p.fill('#consult-contact', '010-0000-0000')
    await submit.click()
    ok('동의 전: 이유가 보이고 동의 칸이 화면 안에', (await p.locator('#consult-agree-err').isVisible()) && (await inView(p, '#consult-agree-err')) && sent.length === 0)
    ok('연락처를 고치면 연락처 안내는 사라짐', (await p.locator('#consult-basic-err').count()) === 0)
    await p.locator(`${DLG} input[type="checkbox"]`).last().check({ force: true })
    for (const [m, word] of [['offline', '인터넷'], ['server', '서버']]) {
      mode = m
      const before = sent.length
      await submit.click()
      const alert = p.locator(`${DLG} [role="alert"]`, { hasText: word })
      await alert.waitFor({ timeout: 8000 }).catch(() => {})
      const t = await alert.innerText().catch(() => '')
      ok(`보내지 못함(${m}): 한국어 안내 · 카카오톡 · 입력 그대로`, sent.length === before + 1 && t.includes(word) && t.includes('카카오톡') && !/RESEND|no_env|Failed/.test(t) && (await p.inputValue('#consult-contact')) === '010-0000-0000', t.replace(/\s+/g, ' ').slice(0, 120))
    }
    mode = 'ok'
    const n = sent.length
    await submit.click()
    await submit.click({ timeout: 300, force: true }).catch(() => {})
    await p.locator('[data-consult-done]').waitFor({ timeout: 8000 }).catch(() => {})
    ok('두 번 눌러도 한 번만 보냄', sent.length === n + 1, String(sent.length - n))
    const dt = await p.locator(DLG).innerText()
    ok('완료: 남긴 연락처를 다시 보여 주고 카카오톡 길도 있음', dt.includes('접수됐어요') && dt.includes('010-0000-0000') && (await p.locator(`${DLG} a[href*="pf.kakao.com"]`).isVisible()))
    ok('가로 넘침 없음', (await overflow(p)) <= 0)
    await p.locator(`${DLG} button`, { hasText: '확인' }).click()
    await p.waitForTimeout(400)
    ok('확인 → 창이 닫히고 같은 페이지', (await p.locator(DLG).count()) === 0 && new URL(p.url()).pathname === path && errs.length === 0, errs.join('|'))
    await ctx.close()
  }

  h(`1분 진단 신청 · ${W}px`)
  {
    const sent = []
    const { ctx, p, errs } = await newPage(b, W, H, { api: (r) => { try { sent.push(JSON.parse(r.request().postData() || '{}')) } catch {} r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"sessionId":"qa","leadId":"qa"}' }) } })
    await go(p, '/business-diagnosis')
    await p.locator('main button, button').filter({ hasText: /시작하기/ }).first().click()
    // 질문을 끝까지 — 보기 하나를 고르고, '다음'이 있으면 누른다
    for (let i = 0; i < 30 && !(await p.locator('#lg-company').count()); i++) {
      const cta = p.locator('button:visible', { hasText: /상담 신청|상담받기|상담 받/ })
      const opt = p.locator('button[aria-pressed="false"]:visible, [role="radio"][aria-checked="false"]:visible, [role="checkbox"][aria-checked="false"]:visible')
      if (await p.locator('[data-ax-report], [data-report]').count()) { await cta.first().click(); await p.waitForTimeout(500); continue }
      if (await opt.count()) await opt.first().click()
      await p.waitForTimeout(250)
      const next = p.locator('button:visible:not([disabled])', { hasText: /^(다음|결과 보기|결과 확인|계속)/ })
      if (await next.count()) await next.first().click()
      else if (!(await opt.count()) && (await cta.count())) await cta.first().click()
      await p.waitForTimeout(350)
    }
    const got = (await p.locator('#lg-company').count()) === 1
    ok('질문을 끝까지 답하면 신청 칸이 나옴', got)
    if (got) {
      const go2 = p.locator('button', { hasText: 'AX Fit 상담 신청하기' })
      await go2.click(); await p.waitForTimeout(200)
      ok('빈 칸: 첫 번째 빠진 칸(회사명)으로 데려감', (await focused(p)) === 'lg-company' && (await inView(p, '#lg-company')))
      await p.fill('#lg-company', '테스트상사'); await p.fill('#lg-name', '테스트')
      await go2.click(); await p.waitForTimeout(200)
      ok("휴대전화가 '010-' 그대로: 그 칸으로 데려감", (await focused(p)) === 'lg-phone' && (await inView(p, '#lg-phone')))
      await p.fill('#lg-phone', '010-0000-0000')
      await go2.click(); await p.waitForTimeout(200)
      ok('동의 전: 동의 칸으로 데려감', (await focused(p)) === 'lg-privacy' && (await inView(p, '#lg-privacy')))
      await p.check('#lg-privacy', { force: true })
      const n = sent.filter((x) => x.action === 'submit').length
      await go2.click(); await p.waitForTimeout(900)
      ok('신청이 한 번 보내짐', sent.filter((x) => x.action === 'submit').length === n + 1)
      ok('접수 안내', /접수|신청이 완료|신청됐/.test(await p.locator('body').innerText()))
    }
    ok('오류 없음', errs.length === 0, errs.join('|'))
    await ctx.close()
  }
}
{
  h('연락처 칸에 이메일 · 대표번호')
  const sent = []
  const { ctx, p } = await newPage(b, 390, 760, { api: (r) => { if (r.request().url().endsWith('/api/consult')) sent.push(JSON.parse(r.request().postData() || '{}')); return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }) } })
  for (const [typed, want] of [['010-name@example.com', 'name@example.com'], ['1588-0000', '1588-0000']]) {
    await go(p, '/business-services')
    await p.locator('button:visible', { hasText: /^상담 신청/ }).first().click()
    await p.locator(DLG).waitFor()
    await p.fill('#consult-name', '테스트')
    await p.fill('#consult-contact', typed)
    await p.locator(`${DLG} input[type="checkbox"]`).last().check({ force: true })
    await p.locator(`${DLG} button[type="submit"]`).click()
    await p.locator('[data-consult-done]').waitFor({ timeout: 8000 }).catch(() => {})
    ok(`${typed} → ${want} 로 접수`, sent.at(-1)?.contact === want, JSON.stringify(sent.at(-1)?.contact))
  }
  await ctx.close()
}
await b.close()
done()
