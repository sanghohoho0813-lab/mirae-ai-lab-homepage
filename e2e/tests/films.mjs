// 영상 구간 — 컨설턴트 페이지는 '준비 중'(재생 안 함) · AX 페이지 끝 실제 프로젝트 영상 · 출시 알림 신청 폼
import { launch, newPage, go, S, ok, h, done, text, overflow, BASE, WIDTHS } from '../lib/qa.mjs'
const AX = '/business-services/ax-start'
const CASE = '/business-services/cases/medical-waste'
const DLG = '[role="dialog"][aria-label="전체 메뉴"]'
const size = async (p, u) => { const r = await p.request.fetch(BASE + u, { method: 'HEAD' }); return r.ok() ? Number(r.headers()['content-length'] || 0) : -r.status() }
const b = await launch()

for (const W of WIDTHS) {
  h(`컨설턴트 페이지 — 영상 '준비 중' · 출시 알림 신청 · ${W}px`)
  {
    let sent = null, sentUrl = ''
    const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900, {
      api: (r) => { if (r.request().method() === 'POST') { sentUrl = r.request().url(); try { sent = JSON.parse(r.request().postData() || '{}') } catch {} } r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }) },
    })
    const media = []
    p.on('request', (r) => { if (/os-film/.test(r.url())) media.push(r.url()) })
    await go(p, '/consultants')
    ok('영상(재생 요소) 없음', (await p.locator('#film video, [data-story-film="os"]').count()) === 0)
    const soon = p.locator('[data-os-film-soon]')
    ok('영상 자리에 "준비 중"', (await soon.count()) === 1 && (await soon.isVisible()) && (await soon.innerText()).includes('준비 중'))
    ok('"영상 소리 켜고 보기" 버튼 없음', (await p.locator('[data-os-film-cta]').count()) === 0)
    await p.waitForTimeout(500)
    ok('영상 파일·포스터를 받지 않음', media.length === 0, media.join(','))
    const t = await text(p)
    ok('1월 출시 목표 표기 · 예전 일정(10월부터 · 11월 오픈) 없음', t.includes('1월 출시 목표') && !t.includes('10월부터') && !t.includes('11월 오픈') && !t.includes('11월 중'))
    ok('남은 구간 순서: 영상 → 출시 알림 → 질문 → 전자책 → 문의', await p.evaluate(() => { const ids = ['film', 'signup', 'faq', 'resources', 'inquiry'].map((id) => document.getElementById(id)?.getBoundingClientRect().top); return ids.every((x, i) => x != null && (i === 0 || x > ids[i - 1])) }))
    ok('가로 넘침 없음', (await overflow(p)) <= 0)
    await p.locator('[data-os-signup-cta]').click(); await p.waitForTimeout(900)
    ok('히어로 "출시 알림 신청" → #signup', new URL(p.url()).hash === '#signup')
    await p.locator('#signup button[type="submit"]').click(); await p.waitForTimeout(300)
    ok('빈 칸이면 보내지 않음', sent === null)
    await p.locator('#os-name').fill('홍길동'); await p.locator('#os-org').fill('테스트 컨설팅')
    await p.locator('#os-email').fill('qa@example.com'); await p.locator('#os-phone').fill('010-1234-5678')
    await p.locator('#signup button[type="submit"]').click(); await p.waitForTimeout(800)
    ok('보낸 곳 /api/consult(메일 + 운영 OS 상담신청함) · 이름·소속·이메일/연락처 · 출시 알림 표시 · 함정 칸 비어 있음', sentUrl.endsWith('/api/consult') && sent && sent.name === '홍길동' && sent.company === '테스트 컨설팅' && sent.contact === 'qa@example.com / 010-1234-5678' && sent.source === '컨설턴트 운영 OS 출시 알림' && sent.structured?.program === '출시 알림 신청' && String(sent.message).includes('010-1234-5678') && !sent.website, JSON.stringify(sent))
    ok('신청 완료 안내', await p.locator('[data-os-signup-ok]').isVisible())
    ok('스팸 함정 칸은 화면·키보드에서 숨김', await p.locator('#signup input[name="website"]').evaluate((el) => el.tabIndex === -1 && el.closest('[aria-hidden="true"]') !== null && el.getBoundingClientRect().right < 0))
    ok('오류 없음', errs.length === 0, errs.join('|'))
    // 메뉴 '소개 영상' → 준비 중 칸
    await p.locator('button[aria-label="전체 메뉴 열기"]:visible').first().click(); await p.waitForSelector(DLG)
    const item = p.locator(`${DLG} [data-menu-item="소개 영상"]`)
    ok('메뉴 설명 "준비 중이에요"', (await item.innerText()).includes('준비 중이에요'))
    await ctx.close()
  }

  h(`AX 페이지 순서 · 실제 프로젝트 영상(영상 1 → 22개 화면 → 실제 프로젝트 → 진행 방식·비용은 상담 때 안내 → FAQ) · ${W}px`)
  {
    const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
    await go(p, AX)
    const sec = p.locator('#real-projects-film')
    const order = ['concerns', 'film-1', 'samples', 'real-projects-film', 'ax-cost', 'outcome', 'faq', 'cta']
    const tops = await p.evaluate((ids) => ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? null), order)
    ok(`구간 순서 ${order.join(' → ')}`, tops.every((t, i) => t !== null && (i === 0 || t > tops[i - 1])), tops.map(Math.round).join(' < '))
    // 히어로 다음 '고민 4개' · FAQ 앞 '그래서 AX를 도입하면?' — 문구는 대표님 원문 그대로, 글자는 히어로 제목보다 작게, 왼쪽 기준선은 히어로와 같게
    const extra = await p.evaluate(() => {
      const fs = (el) => parseFloat(getComputedStyle(el).fontSize)
      const h1 = document.querySelector('h1'), c = document.getElementById('concerns'), o = document.getElementById('outcome')
      const t = (el) => el.innerText.replace(/\s+/g, ' ').trim()
      return {
        hero: fs(h1), vw: innerWidth,
        cH2: t(c.querySelector('h2')), cItems: [...c.querySelectorAll('[data-ax-concern]')].map((li) => t(li)), cNext: t(c.querySelector('[data-ax-concerns-next]')),
        cTitle: fs(c.querySelector('h2')), cItem: fs(c.querySelector('[data-ax-concern] p:last-child')), cMid: ((r) => Math.round(r.left + r.width / 2))(c.querySelector('h2').getBoundingClientRect()),
        cols: new Set([...c.querySelectorAll('[data-ax-concern]')].map((li) => Math.round(li.getBoundingClientRect().left))).size,
        // 모두 굵게 · 핵심 문장은 살구색(rgb 232,184,154)
        allBold: [...c.querySelectorAll('[data-ax-concern] p:last-child')].every((e) => Number(getComputedStyle(e).fontWeight) >= 700),
        keyColored: [...c.querySelectorAll('[data-ax-concern] p:last-child > span')].filter((e) => getComputedStyle(e).color === 'rgb(232, 184, 154)').map((e) => t(e)),
        oH2: t(o.querySelector('h2')), oText: t(o), oTitle: fs(o.querySelector('h2')), oBody: fs(o.querySelector('[data-ax-outcome-key]').parentElement), oBrand: fs(o.querySelector('[data-ax-outcome-brand]')), oMid: ((r) => Math.round(r.left + r.width / 2))(o.querySelector('h2').getBoundingClientRect()),
        heroIcons: ['.ax-nudge-down', '.ax-nudge-up', '.ax-glint'].every((q) => document.querySelector(`[data-ax-hero-card] ${q}`)),
        oBold: [...o.querySelectorAll('[data-ax-outcome-key] b')].map((b) => t(b)),
      }
    })
    ok('고민 구간 제목', extra.cH2 === '혹시, 이런 고민을 하고 계시진 않나요?', extra.cH2)
    ok('고민 4개 = 01~04 · 원문 그대로', extra.cItems.join('|') === [
      '01 지금은 매출이 나오고 있지만, 지금 방식 그대로 앞으로도 계속 성장할 수 있을지 불안하다.',
      '02 AI를 도입하지 않으면 뒤처질 것 같은데, 챗GPT·클로드를 쓰는 수준을 넘어 우리 회사 업무를 어디부터 어떻게 바꿔야 할지 모르겠다.',
      '03 매출은 늘어도 사람·관리비·리스크까지 같이 늘어, 정작 이익률은 좀처럼 좋아지지 않는다.',
      '04 정책자금·지원사업·투자 같은 기회가 와도, 왜 우리 회사가 경쟁력 있고 선택받아야 하는지 보여줄 근거가 부족하다.',
    ].join('|'), JSON.stringify(extra.cItems))
    ok('고민 항목은 모두 굵게 · 핵심 문장은 살구색(항목마다 하나)', extra.allBold && extra.keyColored.length === 4, JSON.stringify(extra.keyColored))
    ok('연결 문구 원문 그대로', extra.cNext === '하나라도 해당된다면, 우리 회사가 AX로 어떻게 달라질 수 있는지 영상으로 먼저 보여드릴게요.', extra.cNext)
    ok('고민 4개는 가운데 한 열(한 화면에 하나씩)', extra.cols === 1, String(extra.cols))
    ok('마지막 정리 제목', extra.oH2 === '그래서, 우리 회사에 AX를 도입하면?', extra.oH2)
    ok('마지막 정리 문구 원문 그대로', extra.oText === '그래서, 우리 회사에 AX를 도입하면? 같은 인원으로 더 많은 고객과 업무를 처리하고, 놓치던 고객과 기회를 매출로 연결할 수 있는 구조를 만들고, 대표가 일일이 챙기지 않아도 일이 이어집니다. 밖에서도 휴대폰 하나면 우리 회사가 지금 어떻게 돌아가고 있는지 한눈에 볼 수 있습니다. 그리고 이런 변화가 쌓여 매출·정책자금·지원사업·투자로 이어질 수 있는 회사의 경쟁력과 성장 증거가 됩니다. AI를 도입하는 데서 끝내지 않습니다. 회사를 한 단계 더 성장시킵니다.', extra.oText)
    ok('강조: 매출·정책자금·지원사업·투자 · 회사의 경쟁력과 성장 증거', extra.oBold.join('|') === '매출·정책자금·지원사업·투자|회사의 경쟁력과 성장 증거', extra.oBold.join('|'))
    // 대표님 요청(2026-10): 폰은 히어로 메인 문구 크기를 기준으로 큼직하게, PC는 처음 크기(제목 36.8 · 항목 20.8 · 문단 22.4px)의 1.2배
    ok('두 구간 제목은 히어로 제목 크기를 넘지 않음', extra.cTitle <= extra.hero + 0.5 && extra.oTitle <= extra.hero + 0.5, `${extra.cTitle}/${extra.oTitle} ≤ ${extra.hero}`)
    ok('고민 항목·정리 문단은 큼직하게(24px 이상)', extra.cItem >= 24 && extra.oBody >= 24, `${extra.cItem}/${extra.oBody}`)
    ok('마지막 두 문장이 정리 구간에서 가장 큼', extra.oBrand >= extra.oTitle && extra.oBrand > extra.oBody, `${extra.oBrand} ≥ ${extra.oTitle} > ${extra.oBody}`)
    ok('두 구간 제목은 가운데 정렬', Math.abs(extra.cMid - extra.vw / 2) <= 2 && Math.abs(extra.oMid - extra.vw / 2) <= 2, `${extra.cMid}/${extra.oMid}/${extra.vw / 2}`)
    ok('히어로 상자 아이콘: 화살표 아래·위로 움직임 · 별 반짝임', extra.heroIcons)
    // 스크롤 등장 — 화면에 들어오면 하나씩 떠올라 결국 모두 보인다(가리고 끝나지 않는다)
    for (const id of ['concerns', 'outcome']) {
      const n = await p.evaluate(async (i) => {
        const s = document.getElementById(i)
        for (let y = s.offsetTop - innerHeight / 2; y < s.offsetTop + s.offsetHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 350)) }
        await new Promise((r) => setTimeout(r, 1800))
        const els = [...s.querySelectorAll('[data-reveal]')]
        return { all: els.length, shown: els.filter((e) => getComputedStyle(e).opacity === '1').length }
      }, id)
      ok(`${id}: 스크롤하면 하나씩 떠오르고 모두 보임(${n.shown}/${n.all})`, n.all > 3 && n.shown === n.all)
    }
    await p.evaluate(() => scrollTo(0, 0))
    const picks = await p.$$eval('[data-ax-film-pick]', (bs) => bs.map((x) => { const r = x.getBoundingClientRect(); return { id: x.dataset.axFilmPick, no: x.querySelector('span').textContent.trim(), top: Math.round(r.top), left: Math.round(r.left) } }))
    ok('골라 보기 번호 1~4 = 페이지 순서(영상 1 → 22개 화면 → 실제 프로젝트 → 진행 방식·비용 상담 안내)', picks.map((x) => x.no).join('') === '1234' && picks.map((x) => x.id).join() === 'film-1,samples,real-projects-film,ax-cost', JSON.stringify(picks.map((x) => x.no + x.id)))
    ok('골라 보기는 읽는 순서대로 놓임(왼쪽→오른쪽, 위→아래)', picks.every((x, i) => i === 0 || x.top > picks[i - 1].top || (x.top === picks[i - 1].top && x.left > picks[i - 1].left)))
    const marks = await p.evaluate(() => ['film-1', 'real-project-1', 'real-project-2', 'ax-cost'].map((id) => document.querySelector(`#${id} [data-film-mark]`)?.textContent.trim() + '|' + document.getElementById(id)?.querySelector('p')?.textContent))
    ok('영상 머리표 번호 = 골라 보기 번호(1 · 3 1편 · 3 2편 · 4)', marks[0].startsWith('1|') && marks[1].startsWith('3|') && marks[1].includes('1편') && marks[2].startsWith('3|') && marks[2].includes('2편') && marks[3].startsWith('4|'), JSON.stringify(marks.map((m) => m.slice(0, 20))))
    // 영상 2(진행 방식·비용)는 잠시 내림(data/axCostFilm.ts) — 그 자리에는 금액 없이 '상담 때 자세히 안내'
    const cost = await p.evaluate(() => {
      const s = document.getElementById('ax-cost')
      return s && {
        text: s.innerText.replace(/\s+/g, ' ').trim(),
        videos: s.querySelectorAll('video').length + document.querySelectorAll('[data-ax-films-cost], #film-2 video, video source[src*="ax-film-2"]').length,
        diag: s.querySelector('[data-ax-cost-diagnosis]')?.getAttribute('href'),
        kakao: s.querySelector('[data-ax-cost-kakao]')?.getAttribute('href'),
        oldAnchor: !!s.querySelector('#film-2'),
        bodyPrice: /만 ?원부터|1,500만|3,000만/.test(document.body.innerText),
      }
    })
    ok('영상 2(비용) 내림 · 그 자리: 진행 방식과 비용은 상담 때 자세히 안내드려요', cost?.text.includes('진행 방식과 비용은 상담 때 자세히 안내드려요') && cost.videos === 0, JSON.stringify(cost))
    ok('상담 안내 자리: 진단 받기(/business-diagnosis?interest=ax) · 카톡 상담 · 예전 주소 #film-2 도 여기로', cost?.diag === '/business-diagnosis?interest=ax' && /pf\.kakao\.com/.test(cost.kakao || '') && cost.oldAnchor, JSON.stringify(cost))
    ok('AX 페이지 본문에 금액(○만 원부터 · 1,500만 · 3,000만) 없음', cost?.bodyPrice === false)
    ok('22개 화면 구간에는 실제 프로젝트 없음', (await p.locator('#samples [data-ax-real-project], #samples [data-real-episode]').count()) === 0)
    ok('실제 프로젝트는 살구색 바탕(영상 1·2와 같은 색)', await p.evaluate(() => ['films', 'real-projects-film'].map((id) => getComputedStyle(document.getElementById(id)).backgroundColor).every((c, _, a) => c === a[0])))
    ok('두 편 연달아(1편 → 2편)', (await sec.locator('[data-real-episode]').count()) === 2 && (await p.evaluate(() => document.getElementById('real-project-1').getBoundingClientRect().top < document.getElementById('real-project-2').getBoundingClientRect().top)))
    ok('나머지 4곳은 작은 카드(의료폐기물·웰니스 빼고)', await p.evaluate(() => { const t = [...document.querySelectorAll('#real-projects-film [data-ax-real-project]')].map((x) => x.textContent); return t.length === 4 && !t.some((x) => /의료폐기물|Wellness/.test(x)) }))
    const body = await text(p, '#real-projects-film')
    ok('1편 표시: 일반 중소기업 사례', /일반 중소기업 사례/.test(await text(p, '#real-project-1')))
    ok('2편 표시: 소상공인 사례', /소상공인 사례/.test(await text(p, '#real-project-2')))
    for (const n of [1, 2]) {
      const st = await text(p, `#real-project-${n} [data-film-status]`)
      ok(`${n}편 진행 상태: 완성 · 유지보수 단계 · 정책자금·지원사업 따로 신청 중`, /완성 · 실무에서 쓰며 안정화하는 유지보수 단계/.test(st) && /정책자금·지원사업은 따로 계속 신청 중/.test(st), st)
    }
    ok('업종만 공개 안내', /업종만/.test(body))
    // 1편 — 미래AI랩이 함께한 일 4가지 + 현재 진행(신보 리틀펭귄 심사 중) · 2편에는 없음 · 회사 이름 없음
    const done = await p.evaluate(() => {
      const d = document.querySelector('#real-project-1 [data-film-done]')
      const t = (el) => el.innerText.replace(/\s+/g, ' ').trim()
      return d && { items: [...d.querySelectorAll('ol > li')].map(t), now: d.querySelector('[data-film-now]') ? t(d.querySelector('[data-film-now]')) : null, result: d.querySelector('[data-film-result]') ? t(d.querySelector('[data-film-result]')) : null, shown: d.getBoundingClientRect().height > 0, in2: !!document.querySelector('#real-project-2 [data-film-done]') }
    })
    ok('1편: 미래AI랩이 함께한 일 4가지(원문)', done?.shown && done.items.join('|') === [
      '1 연구개발전담부서 설립 · 연구전담요원 예정자 감사 사임 등기 · 법인 목적사항 변경 · 정관·임원보수계약서 개정',
      '2 특허 출원',
      '3 AX MVP 설계 + 반응형 홈페이지 제작',
      '4 벤처기업확인(혁신성장유형) 완료',
    ].join('|') && !done.in2, JSON.stringify(done?.items))
    ok('1편 결과: 2026년 11월 19일 신용보증기금 뉴본펭귄 최종 선정(최대 10억원 보증) · 선정 당시 부채비율 6,925% · 업력 4년차 · 연매출 5억대', done?.result === '🎉 최종 선정 2026년 11월 19일 신용보증기금 뉴본펭귄 최대 10억원 보증 선정 당시 회사 부채비율 6,925% 업력 4년차 연매출 5억대 선정까지 229일, 자세히 보기 →' && done.now === null && !/리틀펭귄|심사 중/.test(body), done?.result)
    const winOf = () => p.evaluate(async () => {
      const box = document.querySelector('#real-project-1 [data-film-result]')
      box.scrollIntoView({ block: 'center', behavior: 'instant' })
      for (let i = 0; i < 50 && !box.classList.contains('win-on'); i++) await new Promise((r) => setTimeout(r, 100)) // 바쁜 컴퓨터에서는 늦게 켜진다
      await new Promise((r) => setTimeout(r, 300))
      const sp = box.querySelectorAll('[data-spark]')
      return { hl: document.querySelector('#real-project-1 [data-film-highlight]')?.innerText.replace(/\s+/g, ' ').trim(), sparks: sp.length, on: box.classList.contains('win-on'), anim: getComputedStyle(sp[0]).animationName, glow: getComputedStyle(box).animationName, in2: !!document.querySelector('#real-project-2 [data-film-highlight]') }
    })
    const win = await winOf() // 테스트 기본값: 움직임 줄이기 → 효과는 멈춰 있어야 한다
    ok('1편 강조: 제목 아래 "🎉 신용보증기금 뉴본펭귄 최종 선정" · 결과 상자 폭죽 16개 · 움직임 줄이기면 멈춤', win.hl === '🎉 신용보증기금 뉴본펭귄 최종 선정' && !win.in2 && win.sparks === 16 && win.on && win.anim === 'none' && win.glow === 'none', JSON.stringify(win))
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    const winMove = await winOf()
    ok('1편 강조: 보통 설정이면 보일 때 폭죽 · 테두리 빛 시작', winMove.anim === 'win-spark' && winMove.glow === 'win-glow', JSON.stringify(winMove))
    await p.emulateMedia({ reducedMotion: 'reduce' })
    const more = await p.evaluate(() => { const a = document.querySelector('#real-project-1 [data-film-result] [data-film-result-more]'); return a && { href: a.getAttribute('href'), t: a.innerText.replace(/\s+/g, ' ').trim(), in2: !!document.querySelector('#real-project-2 [data-film-result-more]') } })
    ok('1편 결과 상자: [선정까지 229일, 자세히 보기] → 사례 기록 페이지 · 2편에는 없음', more?.href === CASE && more.t === '선정까지 229일, 자세히 보기 →' && !more.in2, JSON.stringify(more))
    ok('실제 프로젝트 구간: 회사 이름·금지 표현 없음(특허는 출원만 · 벤처인증 표현 없음)', !/비원미래|BEONEMIRAE|KPJK|특허 등록|벤처인증|무조건|보장/i.test(body))
    const f1 = p.locator('#real-project-1'), f2 = p.locator('#real-project-2')
    const v1 = f1.locator('video'), v2 = f2.locator('video')
    for (const [n, f, v] of [[1, f1, v1], [2, f2, v2]]) {
      const srcs = await v.locator('source').evaluateAll((s) => s.map((x) => x.getAttribute('src')))
      ok(`${n}편 영상 주소 mp4 · webm`, JSON.stringify(srcs) === JSON.stringify([`/business/ax/ax-real-ep${n}.mp4`, `/business/ax/ax-real-ep${n}.webm`]), srcs.join(','))
      for (const u of [...srcs, await v.getAttribute('poster')]) { const k = await size(p, u); ok(`파일 있음 ${u}`, k > 10000, String(k)) }
      ok(`${n}편 미리 받지 않음(preload none)`, (await v.getAttribute('preload')) === 'none')
      ok(`${n}편 재생 속도 1 · 1.25 · 1.5배 버튼`, (await f.locator('[data-speed]').evaluateAll((b) => b.map((x) => x.getAttribute('data-speed')).join(','))) === '1,1.25,1.5')
    }
    await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(300)
    await p.screenshot({ path: `${S}/axreal-${W}.png` })
    await f1.screenshot({ path: `${S}/axreal-ep1-${W}.png` })
    await f1.locator('[data-ax-sound]').click(); await p.waitForTimeout(700)
    ok('1편 누르면 소리 켜고 재생(조절 막대 표시)', await v1.evaluate((x) => !x.muted && x.controls))
    await f1.locator('[data-speed="1.25"]').click()
    ok('1편 재생 속도 1.25배', (await v1.evaluate((x) => x.playbackRate)) === 1.25)
    await f2.locator('[data-speed="1.5"]').click()
    ok('2편 재생 속도 1.5배(1편과 따로)', (await v2.evaluate((x) => x.playbackRate)) === 1.5 && (await v1.evaluate((x) => x.playbackRate)) === 1.25)
    const toEnd = (v) => v.evaluate((x) => new Promise((r) => { const go = () => { x.currentTime = Math.max(0, x.duration - 0.4); x.play().catch(() => {}); r() }; x.readyState >= 1 ? go() : x.addEventListener('loadedmetadata', go, { once: true }) }))
    // 1편 끝 → '2편 이어 보기' → 2편이 소리 켜고 바로 재생, 1편은 멈춤
    await toEnd(v1)
    await f1.locator('[data-real-next]').waitFor({ timeout: 8000 }).catch(() => {})
    ok('1편 끝 화면에 2편 이어 보기', (await f1.locator('[data-real-next]').count()) === 1)
    if (await f1.locator('[data-real-next]').count()) {
      await f1.locator('[data-real-next]').click(); await p.waitForTimeout(1200)
      ok('2편 소리 켜고 재생', await v2.evaluate((x) => !x.muted && !x.paused && x.controls))
      ok('1편은 멈춤', await v1.evaluate((x) => x.paused))
    }
    // 2편 끝 → '진행 방식·비용 안내 보기' → 상담 안내 자리로 내려간다(영상 2는 잠시 내림)
    await toEnd(v2)
    await f2.locator('[data-real-cost]').waitFor({ timeout: 8000 }).catch(() => {})
    ok('2편 끝 화면에 진행 방식·비용 안내 보기', (await f2.locator('[data-real-cost]').count()) === 1 && /진행 방식·비용 안내 보기/.test(await f2.locator('[data-real-cost]').innerText()))
    if (await f2.locator('[data-real-cost]').count()) {
      await f2.locator('[data-real-cost]').click(); await p.waitForTimeout(1500)
      ok('상담 안내 자리가 화면에 보임', await p.evaluate(() => { const r = document.querySelector('#ax-cost h2').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 }))
    }
    ok('가로 넘침 없음', (await overflow(p)) <= 0)
    ok('오류 없음', errs.length === 0, errs.join('|'))
    await ctx.close()
  }

  h(`2주 기술사업 빌드 — 고민 5개(히어로 → 고민 → 영상) · 그래서 2주 기술사업 빌드를 하면?(FAQ 앞) · ${W}px`)
  {
    const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
    await go(p, '/business-services/venture-mvp')
    const order = ['concerns', 'film', 'outcome', 'faq']
    const tops = await p.evaluate((ids) => ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? null), order)
    ok(`구간 순서 히어로 → ${order.join(' → ')}`, tops.every((t, i) => t !== null && (i === 0 || t > tops[i - 1])) && (await p.evaluate(() => document.querySelector('[data-mvp-hero]').nextElementSibling?.id === 'concerns')), tops.map(Math.round).join(' < '))
    const v = await p.evaluate(() => {
      const t = (el) => el.innerText.replace(/\s+/g, ' ').trim()
      const fs = (el) => parseFloat(getComputedStyle(el).fontSize)
      const c = document.getElementById('concerns'), o = document.getElementById('outcome'), h1 = document.querySelector('h1')
      const mid = (el) => { const r = el.getBoundingClientRect(); return Math.round(r.left + r.width / 2) }
      return {
        hero: fs(h1), vw: innerWidth, cTitle: fs(c.querySelector('h2')), oTitle: fs(o.querySelector('h2')), brand: fs(o.querySelector('[data-mvp-outcome-brand]')),
        cMid: mid(c.querySelector('h2')), oMid: mid(o.querySelector('h2')),
        h2: [t(c.querySelector('h2')), t(o.querySelector('h2'))],
        items: [...c.querySelectorAll('[data-mvp-concern]')].map(t),
        keyColored: [...c.querySelectorAll('[data-mvp-concern] p:last-child > span')].filter((e) => getComputedStyle(e).color === 'rgb(232, 184, 154)').length,
        next: t(c.querySelector('[data-mvp-concerns-next]')),
        oText: t(o),
        marks: [...o.querySelectorAll('[data-mvp-outcome-key] b')].map(t),
        faqLink: o.querySelector('[data-mvp-benefits-faq]')?.getAttribute('href'),
      }
    })
    ok('제목 두 개', v.h2.join('|') === '혹시, 이런 고민을 하고 계시진 않나요?|그래서, 2주 기술사업 빌드를 하면?', v.h2.join('|'))
    ok('고민 5개 = 01~05 · 원문 그대로', v.items.join('|') === [
      '01 지금 사업은 잘하고 있지만, 앞으로 회사를 한 단계 더 키울 새로운 성장동력이 잘 보이지 않는다.',
      '02 AI·플랫폼 같은 기술사업을 시작해보고 싶은데, 우리 회사 업종에서 실제로 무엇을 만들어야 할지 막막하다.',
      '03 아이디어가 있어도 처음부터 수천만원을 들여 개발하기는 부담스럽고, 사업계획서만으로 기술성과 가능성을 보여주는 데도 한계를 느낀다.',
      '04 창업한 지 3년이 지나기 전에 벤처기업확인을 받아 받을 수 있는 세제혜택은 미리 챙기고, 기술사업도 함께 준비하고 싶다.',
      '05 정책자금·정부지원사업 같은 기회가 왔을 때 비슷한 회사들 사이에서 우리 회사가 조금이라도 더 경쟁력 있고 눈에 띄었으면 좋겠다.',
    ].join('|'), JSON.stringify(v.items))
    ok('핵심 문장은 살구색(5개 항목 · 8줄)', v.keyColored === 8, String(v.keyColored))
    ok('영상 연결 문구 원문 그대로', v.next === '하나라도 해당된다면, 벤처기업확인 준비부터 실제 기술사업 MVP까지 어떻게 함께 만드는지 영상으로 먼저 보여드릴게요.', v.next)
    ok('마지막 정리 원문 그대로(본문 4 · 혜택 요약 · 마지막 두 문장)', v.oText.startsWith('그래서, 2주 기술사업 빌드를 하면? 우리 회사의 기존 사업 안에서 다음 성장동력이 될 기술사업 하나를 찾아냅니다. 그 아이디어를 서류에만 남겨두지 않고, 직접 보여주고 시연할 수 있는 MVP로 만듭니다. 동시에 벤처기업확인을 준비해 받을 수 있는 혜택은 챙기고, ‘기술사업을 계획하는 회사’가 아니라 실제로 기술사업을 시작한 회사의 모습을 만듭니다. 그리고 그 결과물을 정부지원사업·정책자금·R&D·후속 AX로 이어질 수 있는 회사의 경쟁력과 성장 근거로 활용합니다. 창업 초기라면 벤처기업확인의 시점도 중요합니다. 요건 충족 시 소득세·법인세 50% 감면 요건 충족 시 사업용 부동산 취득세 75% 경감 정부지원·정책자금·R&D 등 후속 성장기회 활용') && v.oText.endsWith('벤처기업확인만 받고 끝내지 않습니다. 받을 수 있는 혜택은 챙기고, 앞으로 보여줄 기술사업 하나까지 남깁니다.'), v.oText)
    ok('세제혜택은 모두 "요건 충족 시"', (v.oText.match(/요건 충족 시/g) || []).length === 2 && !/무조건|보장/.test(v.oText))
    ok('형광펜 두 곳: 정부지원사업·정책자금·R&D·후속 AX · 회사의 경쟁력과 성장 근거', v.marks.join('|') === '정부지원사업·정책자금·R&D·후속 AX|회사의 경쟁력과 성장 근거', v.marks.join('|'))
    ok('혜택 요약 → 아래 자주 묻는 질문(#faq)', v.faqLink === '#faq')
    ok('제목·마지막 두 문장은 히어로 제목 크기를 넘지 않음', v.cTitle <= v.hero + 0.5 && v.oTitle <= v.hero + 0.5 && v.brand <= v.hero + 0.5, `${v.cTitle}/${v.oTitle}/${v.brand} ≤ ${v.hero}`)
    ok('가운데 정렬', Math.abs(v.cMid - v.vw / 2) <= 2 && Math.abs(v.oMid - v.vw / 2) <= 2, `${v.cMid}/${v.oMid}/${v.vw / 2}`)
    for (const id of ['concerns', 'outcome']) {
      const n = await p.evaluate(async (i) => {
        const s = document.getElementById(i)
        for (let y = s.offsetTop - innerHeight / 2; y < s.offsetTop + s.offsetHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 350)) }
        await new Promise((r) => setTimeout(r, 1800))
        const els = [...s.querySelectorAll('[data-reveal]')]
        return { all: els.length, shown: els.filter((e) => getComputedStyle(e).opacity === '1').length }
      }, id)
      ok(`${id}: 스크롤하면 하나씩 떠오르고 모두 보임(${n.shown}/${n.all})`, n.all > 5 && n.shown === n.all)
    }
    ok('가로 넘침 없음', (await overflow(p)) <= 0)
    // 런칭 파트너 특가(300만원 · 선착순) 가격 상자는 없앴다(대표님 요청 2026-12-07) — 비용 500만원 · 심사 수수료 별도는 자주 묻는 질문에
    const faqText = await p.evaluate(() => document.getElementById('faq')?.textContent || '')
    ok('첫 화면: 가격 상자 없음(300만원 · 런칭 특가 · 선착순 없음)', (await p.evaluate(() => !document.querySelector('[data-mvp-price],[data-mvp-slots],[data-mvp-slots-left]') && !/(^|[^\d,])300만|런칭|선착순/.test(document.body.innerText))) === true)
    ok('자주 묻는 질문: 비용은 500만원 · 심사 수수료 별도 · 결제 500만원 · 런칭 특가 없음', faqText.includes('비용은 500만원이에요.') && faqText.includes('500만원은 한 번에 결제') && !/런칭|선착순|(^|[^\d,])300만/.test(faqText))
    ok('검색 설명: 비용 500만원(런칭 특가 없음)', (await p.evaluate(() => { const d = document.querySelector('meta[name=description]')?.content || ''; return d.endsWith('비용 500만원.') && !/런칭|선착순/.test(d) })) === true)
    ok('오류 없음', errs.length === 0, errs.join('|'))
    await go(p, '/business-services')
    ok('서비스 선택 01 카드: 가격 상자 없음(정상가 · 300만원 · 런칭 파트너 특가 · 선착순 없음)', (await p.evaluate(() => { const c = document.querySelector('[data-track="venture-mvp"]'); return !!c && !c.querySelector('[data-first-come-row],del') && !/300만|500만|런칭|선착순|정상가/.test(c.innerText + (c.getAttribute('aria-label') || '')) })) === true)
    ok('서비스 선택: 가로 넘침 없음', (await overflow(p)) <= 0)
    await ctx.close()
  }
}
for (const W of WIDTHS) {
  h(`실제 프로젝트 1편 사례 기록 — 요약은 늘 보이고 나머지는 눌러서 펼침 · 내려받기·저장소 주소·실명 없음 · ${W}px`)
  {
    const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
    await go(p, AX)
    await p.locator('#real-project-1 [data-film-result-more]').scrollIntoViewIfNeeded()
    await p.locator('#real-project-1 [data-film-result-more]').click()
    await p.waitForURL(`**${CASE}`); await p.waitForTimeout(600)
    ok('AX 페이지 [자세히 보기] → 사례 기록 페이지 맨 위', new URL(p.url()).pathname === CASE && (await p.evaluate(() => scrollY)) < 5)
    ok('제목: 부채비율 6,925% 회사가 신용보증기금 뉴본펭귄(최대 10억)에 선정되기까지', (await text(p, 'h1')) === '부채비율 6,925% 회사가 신용보증기금 뉴본펭귄(최대 10억)에 선정되기까지')
    // 뉴본펭귄 용어 풀이 — 제목과 결론 두 곳에 밑줄 + 작은 물음표, 누르면(마우스는 올리면) 정의
    const terms = await p.evaluate(() => [...document.querySelectorAll('[data-term="newborn"]')].map((b) => ({ t: b.innerText.trim(), u: getComputedStyle(b).textDecorationLine, icon: getComputedStyle(b.querySelector('[data-term-icon]'), '::after').content, inH1: !!b.closest('h1') })))
    await p.locator('[data-term="newborn"]').first().click(); await p.waitForTimeout(250)
    const tip = await p.evaluate(() => { const t = document.querySelector('[data-term-pop]'); if (!t) return null; const r = t.getBoundingClientRect(); return { text: t.innerText, l: r.left, r: r.right, vw: innerWidth } })
    await p.keyboard.press('Escape'); await p.waitForTimeout(150)
    const closed = (await p.locator('[data-term-pop]').count()) === 0
    await p.locator('[data-term="newborn"]').nth(1).click(); await p.waitForTimeout(250)
    const tip2 = (await p.locator('[data-term-pop]').count()) === 1
    await p.mouse.click(5, 5); await p.waitForTimeout(150)
    ok('뉴본펭귄 용어 풀이: 제목·결론 두 곳 밑줄 + 물음표 · 누르면 정의(창업 5년 이하 R&D 단계 · 리틀펭귄 → 퍼스트펭귄 · 출처) · 화면 안 · Esc·바깥 누르면 닫힘', terms.length === 2 && terms.every((x) => x.t === '뉴본펭귄' && x.u.includes('underline') && x.icon.includes('?')) && terms[0].inH1 && tip && ['유망 스타트업을 조기에 발굴', '창업 5년 이하 연구·개발(R&D) 단계', "'리틀펭귄'", "'퍼스트펭귄'", '첫 관문', '정의 출처'].every((k) => tip.text.includes(k)) && tip.l >= 0 && tip.r <= tip.vw && closed && tip2 && (await p.locator('[data-term-pop]').count()) === 0, JSON.stringify([terms, tip, closed, tip2]))
    // 4월 10일에 한 일 — 정관 개정·의사록·감사 사임 등기에 '왜 했나요?' 풀이(3분 요약 1번 걸음)
    const why = {}
    for (const k of ['articles', 'minutes', 'audit']) {
      const btn = p.locator(`li:has([data-case-step-title]) [data-term="${k}"]`).first()
      await btn.scrollIntoViewIfNeeded(); await btn.click(); await p.waitForTimeout(250)
      why[k] = await p.evaluate((key) => { const t = document.querySelector(`[data-term-pop="${key}"]`); if (!t) return null; const r = t.getBoundingClientRect(); return { text: t.innerText, inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1 } }, k)
      await p.keyboard.press('Escape'); await p.waitForTimeout(150)
    }
    ok("4월 10일 풀이: 정관(중간배당·퇴직금·감사 두지 않을 수 있음) · 감사 사임(연구전담요원) · 의사록(정기·임시 주총·보수 지급 규정·보수 계약서·세무조사) · 화면 안 · '소급' 없음",
      why.articles?.text.includes('정관은 왜 바꿨나요?') && ['중간배당', '퇴직금', '자본금 10억 원 미만', '상법 제462조의3'].every((x) => why.articles.text.includes(x)) &&
      why.audit?.text.includes('감사는 왜 사임했나요?') && ['연구전담요원', '보완 요청 없이'].every((x) => why.audit.text.includes(x)) &&
      why.minutes?.text.includes('의사록은 왜 정리했나요?') && ['정기주주총회', '임시주주총회', '보수 지급 규정', '보수 계약서', '세무조사', '상법 제388조'].every((x) => why.minutes.text.includes(x)) &&
      Object.values(why).every((w) => w.inView && !/소급/.test(w.text)) && (await p.locator('[data-term-pop]').count()) === 0, JSON.stringify(why).slice(0, 300))
    const special = await text(p, '[data-case-special]')
    ok('이 사례가 특별한 이유 5가지(같은 업종 사례 없음 · 서비스업→기술 기업 · 전국에서 드문 선정 · 기술 근거 · 외부 한 사람이 컨설팅부터 개발까지·첫 적용) · 찾아본 범위로만 말함', (await p.locator('[data-case-special] li').count()) === 5 && /2026년 11월 말 기준/.test(special) && /찾아본 범위/.test(special) && /처음 적용/.test(special) && /뉴본펭귄은 찾기 어렵/.test(special) && /외부 컨설턴트\(김 팀장\) 한 사람이 컨설팅부터 개발까지 전 과정을 직접 맡아/.test(special) && !/하나부터 열까지/.test(special) && !/전무|유일|최초/.test(special), special.slice(0, 120))
    const top = await p.evaluate(() => ({
      answer: document.querySelector('[data-case-answer]')?.innerText.includes('11월 19일, 신보 뉴본펭귄에 최종 선정됐습니다.'),
      brief: !!document.querySelector('[data-case-brief]') && document.querySelector('[data-case-brief]').getBoundingClientRect().height > 200,
      folds: [...document.querySelectorAll('[data-case-fold]')].map((d) => d.id).join(','),
      open: document.querySelectorAll('[data-case-fold][open]').length,
      final: document.querySelector('[data-case-final]')?.innerText.replace(/\s+/g, ' ').includes('신용보증기금 뉴본펭귄 최대 10억원 프로그램'),
    }))
    ok('결론 · 3분 요약은 늘 보임 · 자세히 보기 6칸(날짜별 · 일한 기록 · 대화 · 신보 · 시스템 · 자료)은 접혀 있음 · 맨 끝 최종 선정', top.answer && top.brief && top.folds === 'timeline,work,scenes,kodit,system,made' && top.open === 0 && top.final, JSON.stringify(top))
    await p.locator('#scenes > summary').click(); await p.waitForTimeout(250)
    const sc = await p.evaluate(() => ({ open: document.getElementById('scenes').open, n: document.querySelectorAll('[data-case-scene]').length, vis: document.querySelector('[data-case-scene]').getBoundingClientRect().height > 50 }))
    ok('대화 장면 칸 누르면 펼쳐짐(장면 7개)', sc.open && sc.n === 7 && sc.vis, JSON.stringify(sc))
    await p.locator('#scenes > summary').click(); await p.waitForTimeout(200)
    ok('한 번 더 누르면 접힘', (await p.evaluate(() => document.getElementById('scenes').open)) === false)
    // 펼쳐 둔 칸이 있을 때 뒤로 가기 → 페이지를 떠나지 않고 마지막에 연 칸만 닫힌다
    const st = () => p.evaluate(() => ({ path: location.pathname, open: [...document.querySelectorAll('[data-case-fold][open]')].map((d) => d.id).join(',') }))
    await p.locator('#work > summary').click(); await p.locator('#scenes > summary').click(); await p.waitForTimeout(200)
    const s0 = await st()
    await p.goBack(); await p.waitForTimeout(300); const s1 = await st()
    await p.goBack(); await p.waitForTimeout(300); const s2 = await st()
    ok('뒤로 가기: 마지막에 연 칸부터 하나씩 닫히고 페이지는 그대로', s0.open === 'work,scenes' && s1.path === CASE && s1.open === 'work' && s2.path === CASE && s2.open === '', JSON.stringify([s0, s1, s2]))
    const font = await p.evaluate(() => getComputedStyle(document.querySelector('[data-case-page] h1')).fontFamily + ' | ' + getComputedStyle(document.querySelector('[data-case-answer] p')).fontFamily)
    ok('글꼴: 노토산스(Noto Sans KR)', /^"?Noto Sans KR/.test(font) && font.split(' | ').every((f) => /Noto Sans KR/.test(f)), font)
    const gap = await p.evaluate(() => { const c = document.querySelector('[data-case-answer]'); return Math.round(c.querySelector('p').getBoundingClientRect().top - c.getBoundingClientRect().top) })
    ok('결론 상자: 위 여백 넉넉히(30px 이상)', gap >= 30, String(gap))
    for (const id of ['timeline', 'work', 'scenes', 'kodit', 'system', 'made']) await p.locator(`#${id} > summary`).click()
    await p.waitForTimeout(400)
    const all = await p.evaluate(() => document.querySelector('[data-case-page] main').innerText)
    ok('날짜별로 한 일: 4.10부터 11.24 보증 약정까지', (await p.locator('[data-case-tl]').count()) === 36 && all.includes('주요 날짜 36개') && !/8문항|밤 늦게 마무리/.test(all) && !/보완서|최종본\(|방문 상담|방문용|전화 상담|수정본/.test(all) && /11\.19[\s\S]*신용보증기금 뉴본펭귄 최종 선정/.test(all) && all.includes('보증 약정 체결'))
    ok('일한 기록: 개발 547건 · 밤 134건 · 주말 128건 · 가장 늦은 05:52', ['547건', '134건', '128건', '05:52'].every((x) => all.includes(x)))
    const imgs = await p.locator('#kodit [data-case-zoom] img').evaluateAll((is) => Promise.all(is.map(async (i) => { i.scrollIntoView(); i.loading = 'eager'; if (!i.complete || !i.naturalWidth) await new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000) }); return i.naturalWidth })))
    ok('사업계획서 33쪽 한눈에 보기 한 장(쪽별 확대 없음) · 증빙 3종 사진', all.includes('사업계획서 33쪽, 그중 24쪽이 사업 추진계획') && imgs.length === 2 && imgs.every((w) => w > 1000) && (await p.locator('#kodit [data-case-plan] img[src$="case-medwaste-plan-grid.webp"]').count()) === 1 && (await p.locator('[data-case-plan-thumb], [data-case-plan-open]').count()) === 0 && all.includes('주소는 경기도까지만 보이게 했습니다'), JSON.stringify(imgs))
    const ops = await p.locator('#system [data-case-ops] img').evaluateAll((is) => Promise.all(is.map(async (i) => { i.scrollIntoView(); i.loading = 'eager'; if (!i.complete || !i.naturalWidth) await new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000) }); return i.naturalWidth })))
    ok('운영 시스템(AX·플랫폼) 실제 화면 두 장(대시보드 · 병원 휴대전화) · 예시 데이터 · 이름·금액 가림 안내', all.includes('직접 만든 운영 시스템(AX·플랫폼)') && ops.length === 2 && ops.every((w) => w >= 880) && all.includes('숫자는 예시 데이터로 띄웠습니다') && all.includes('흐리게 가렸습니다'), JSON.stringify(ops))
    await p.locator('#kodit [data-case-zoom]').first().click(); await p.waitForTimeout(300)
    const zv = await p.evaluate(() => { const d = document.querySelector('[data-case-zoom-view]'); const i = d?.querySelector('img'); return d && { w: i.getBoundingClientRect().width, vw: innerWidth } })
    ok('서류 사진 누르면 크게 보기 · Esc 로 닫힘', !!zv && zv.w > zv.vw * 0.6, JSON.stringify(zv))
    await p.keyboard.press('Escape'); await p.waitForTimeout(200)
    ok('크게 보기 닫힘', (await p.locator('[data-case-zoom-view]').count()) === 0)
    await p.locator('#kodit [data-case-zoom]').first().click(); await p.waitForTimeout(300)
    await p.goBack(); await p.waitForTimeout(300)
    ok('크게 보기 중 뒤로 가기 → 크게 보기만 닫히고 칸은 펼친 그대로', (await p.locator('[data-case-zoom-view]').count()) === 0 && new URL(p.url()).pathname === CASE && (await p.evaluate(() => document.getElementById('kodit').open)), p.url())
    const look = await p.evaluate(() => ({
      me: getComputedStyle(document.querySelector('[data-case-scene] .bg-\\[\\#FEE500\\]')).backgroundColor,
      openHead: getComputedStyle(document.querySelector('#timeline > summary')).backgroundColor,
    }))
    ok('대화는 카카오톡 색(노란 말풍선) · 펼친 칸 제목 줄은 먹색', look.me === 'rgb(254, 229, 0)' && look.openHead === 'rgb(23, 27, 32)', JSON.stringify(look))
    ok('컨설턴트 대신 김 팀장 · 쉬운 비유(평범한 선수가 처음으로 국가대표 선발 명단에 → 다음 목표 리틀·퍼스트펭귄 → 최종 목표 유니콘) · 여정 요약 · 예전 표현 없음', all.includes('김 팀장') && !/컨설턴트|조기축구|동네|일곱 걸음|월정액|시스템이 잰|단체 대화방 원문/.test(all.replace('외부 컨설턴트(김 팀장)', '')) && (await (async () => { const a = await text(p, '[data-case-analogy]'); return ['지역 대회에서 뛰던 평범한 선수가', '성장 잠재력을 인정받아 처음으로 국가대표 선발 명단에 이름을 올린 셈', '리틀펭귄·퍼스트펭귄', '저희의 다음 목표', '세계 무대에서 활약하는 유니콘', '저희의 최종 목표'].every((k) => a.includes(k)) && !/벤치|무명|발탁/.test(a) })()) && all.includes('229일의 여정 한눈에 보기'))
    ok('이 기간에 만든 자료 19건(보완서·최종본 따로 적지 않음)', (await p.locator('#made li').count()) === 19 && all.includes('이 기간에 만든 자료 19건'))
    const whole = await p.evaluate(() => document.querySelector('[data-case-page] main').textContent)
    // 출발점 · 쌓은 근거 · 결과 — ①② 번호, 한 줄에 하나씩(가운뎃점 없음)
    const stRows = await p.evaluate(() => [...document.querySelectorAll('[data-case-status] ol')].map((o) => [...o.querySelectorAll('li')].map((li) => li.innerText.replace(/\s+/g, ' ').trim())))
    ok('출발점·쌓은 근거·결과: ①② 번호로 한 줄씩(5·4·4줄) · 가운뎃점 없음', JSON.stringify(stRows.map((x) => x.length)) === '[5,4,4]' && stRows.every((x) => x.every((t, i) => t.startsWith('①②③④⑤'[i]) && !t.includes(' · '))), JSON.stringify(stRows))
    // 선정 확인 자료 — 펼치지 않아도 보인다
    ok('선정 확인 자료: 처음엔 접혀 있음(제목·한 줄 안내만)', (await p.evaluate(() => document.getElementById('proof')?.open)) === false && (await text(p, '#proof > summary')).includes('따로 발급된 선정서는 없습니다'))
    await p.locator('#proof > summary').click(); await p.waitForTimeout(400)
    const proof = await p.evaluate(() => document.querySelector('[data-case-proof]')?.innerText || '')
    const pimgs = await p.locator('[data-case-proof] img').evaluateAll((is) => Promise.all(is.map(async (i) => { i.scrollIntoView(); i.loading = 'eager'; if (!i.complete || !i.naturalWidth) await new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000) }); return i.naturalWidth })))
    ok('선정 확인 자료: 선정서는 따로 없음 · IR 직후 메일 · 양식 머리말(리틀펭귄 → 뉴본펭귄 보증용) · 그림 3장', proof.includes('따로 발급된 선정서는 없습니다') && proof.includes('보증 내역에도') && proof.includes('10월 16일(금) 10시 53분, IR 발표·시연을 마치고 10~15분 만에') && proof.includes('지점장 최종 결재만 남아') && proof.includes('착오로 다른 펭귄 프로그램용 양식을 잘못 보내 주셔서') && !proof.includes('왔더라구요') && !proof.includes('16쪽') && !proof.includes('다음 날 전달') && proof.includes('리틀펭귄 / 퍼스트펭귄 / Pre-ICON 보증용') && proof.includes('뉴본펭귄 보증용 (사업계획서 별첨)') && pimgs.length === 3 && pimgs.every((w) => w >= 800), JSON.stringify(pimgs))
    await p.locator('[data-case-form-open]').click(); await p.waitForTimeout(700)
    const fv = async () => p.evaluate(() => { const v = document.querySelector('[data-case-form-view]'); if (!v) return null; const cnt = v.querySelector('[data-case-form-count]'); const bar = cnt.parentElement.getBoundingClientRect(); const prev = [...v.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === '이전 쪽').getBoundingClientRect(); const im = v.querySelector('[data-case-form-page="1"]'); return { count: cnt.innerText.replace(/\s+/g, ' '), w: im.naturalWidth, drag: im.getAttribute('draggable'), links: v.querySelectorAll('a').length, sheets: v.querySelectorAll('[data-form-sheet]').length, barVisible: prev.bottom <= innerHeight && prev.top >= bar.top - 1, top: v.querySelector('[data-case-form-scroll]').scrollTop } })
    const f1 = await fv()
    // 마우스 휠로 내리면 다음 쪽
    const fsb = await p.locator('[data-case-form-scroll]').boundingBox()
    await p.mouse.move(fsb.x + fsb.width / 2, fsb.y + fsb.height / 2)
    await p.mouse.wheel(0, 400); await p.waitForTimeout(900)
    const fw = await fv()
    await p.getByRole('button', { name: '다음 쪽' }).click(); await p.waitForTimeout(900)
    const f3 = await fv()
    await p.locator('[data-case-form-jump]').click(); await p.waitForTimeout(1400)
    const f16 = await fv()
    const memo = await p.evaluate(() => { const m = document.querySelector('[data-form-sheet="15"] [data-case-form-memo]'); return m && { t: m.innerText, fs: parseFloat(getComputedStyle(m.querySelector('p + p')).fontSize), avatar: !!m.querySelector('img[src$="ceo-avatar.webp"]') } })
    const noSave = await p.evaluate(() => { const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); document.querySelector('[data-case-form-page]').dispatchEvent(e); return e.defaultPrevented })
    ok('양식 미리 보기: 21쪽(5쪽 제목+경영진 역량 한 쪽, 빈 쪽 뺌)을 스크롤로 넘김(휠 → 2쪽, 다음 → 3쪽, 15쪽 메모) · 이전·다음 단추 안 가려짐 · 메모 글자 크게 · 내려받기 링크 없음 · 저장 막음', f1?.count === '1 / 21' && f1.sheets === 21 && f1.w > 800 && f1.barVisible && fw?.count === '2 / 21' && fw.top > f1.top && f3?.count === '3 / 21' && f16?.count === '15 / 21' && f16.barVisible && memo?.t.includes('착오로 잘못 보내 주셨던 양식') && memo.t.includes('뉴본펭귄 보증용') && memo.avatar && memo.fs >= 13.5 && f1.links === 0 && f1.drag === 'false' && noSave, JSON.stringify([f1, fw, f3, f16, memo, noSave]))
    await p.goBack(); await p.waitForTimeout(400)
    ok('양식 미리 보기 중 뒤로 가기 → 미리 보기만 닫히고 페이지 그대로', (await p.locator('[data-case-form-view]').count()) === 0 && new URL(p.url()).pathname === CASE, p.url())
    const av = await p.evaluate(() => ({ kim: document.querySelectorAll('#scenes img[data-avatar="kim"]').length, ceo: document.querySelectorAll('#scenes svg[data-avatar="대표"]').length, dir: document.querySelectorAll('#scenes svg[data-avatar="이사"]').length, byline: !!document.querySelector('[data-case-byline] img[src$="ceo-avatar.webp"]') }))
    ok('대화 프로필: 김 팀장 사진 · 고객사 대표님·이사님은 그림 아이콘 · 머리띠에 기록자 김 팀장', av.kim > 5 && av.ceo >= 1 && av.dir > 5 && av.byline, JSON.stringify(av))
    ok('IR: 김 팀장은 개발자로서 대표님·이사님과 함께 참관 · 9.28 수차례 미팅으로 근거 쌓음 · 신보 현장 실사(보완 표현 없음) · 8월 5일 대표님/이사님 구분', whole.includes('김 팀장은 개발자로서 대표님·이사님과 함께 참관했습니다.') && whole.includes('신보 현장 실사') && !whole.includes('보완서') && whole.includes('수차례 의견을 주고받고') && whole.includes('고객사 대표님') && whole.includes('고객사 이사님') && !whole.includes('거절 사유를 미리 맞') && whole.includes('예상되는 거절 사유를 미리 안내드렸다'))
    ok('활동 그래프·달력·원고·내려받기 없음', (await p.locator('svg[role=img], [data-case-page] canvas, a[download]').count()) === 0 && !/\.(pdf|png|md)(\?|$)/.test((await p.locator('[data-case-page] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')).join(' '))) || '') && !/원고|내려받기/.test(all))
    ok('회사·사람 이름 · 번호 · 금액 · 저장소 주소 · 금지 표현 없음', !/비원|beonemirae|KPJK|github|vercel|○○|●|TAO-|2026D|10-2026|\d{3}-\d{2}-\d{5}|010-?\d|@[a-z]|2억|3억|무조건|보장|특허 등록|벤처인증/i.test(all))
    ok('가로 넘침 없음(모두 펼친 뒤)', (await overflow(p)) <= 0)
    ok('오류 없음', errs.length === 0, errs.join('|'))
    await p.screenshot({ path: `${S}/case-medwaste-${W}.png`, fullPage: false })
    await ctx.close()
  }
}
for (const [W, want] of [[390, 115.2], [1280, 128]].filter(([w]) => WIDTHS.includes(w))) {
  h(`서비스 선택 02 Full AX 구축 카드 그림: 예전보다 20% 작게(대표님 요청 2026-12-07) · ${W}px`)
  const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
  await go(p, '/business-services')
  const v = await p.evaluate(() => { const r = document.querySelector('[data-track="ax"] [data-card-visual]').getBoundingClientRect(); const o = document.scrollingElement.scrollWidth - innerWidth; return { w: r.width, h: r.height, o } })
  ok(`그림 폭 ${want}px(예전 ${want / 0.8}px의 80%) · 가로 넘침 없음`, Math.abs(v.w - want) <= 1 && v.o <= 0, JSON.stringify(v))
  ok('오류 없음', errs.length === 0, errs.join('|'))
  await ctx.close()
}
if (WIDTHS.includes(1280)) {
  h('AX 가격은 숨김 — 상담 때 안내(대표님 요청 2026-11-30) · 2주 빌드 가격 상자도 없앰(2026-12-07)')
  const { ctx, p, errs } = await newPage(b, 1280, 900)
  const AXP = /500만원부터|1,500만원|3,000만원부터|컨설팅비 100만원|1,000,000원부터|299만원|(STEP \d[^\n]*\(\d[\d,]*만원\))/
  await go(p, '/business-services')
  const card = await text(p, '[data-ax-price]')
  const all1 = await p.evaluate(() => document.body.innerText)
  ok('서비스 선택 02 Full AX 구축: "비용은 상담 때 안내" · 01 2주 빌드 가격 상자도 없음', card.startsWith('비용은 상담 때 안내') && !AXP.test(all1) && !all1.includes('300만원'), card)
  await go(p, '/business-diagnosis')
  const diag = await p.evaluate(() => document.body.innerText)
  ok('AX Fit 진단 첫 화면: 상품 세 칸에 가격 없음', !AXP.test(diag) && !/만원부터/.test(diag), diag.slice(0, 80))
  await go(p, '/business-services/all')
  const cat = await p.evaluate(() => document.body.innerText)
  ok('전체 서비스: 정책자금 × AX 사업화 · 소형 업무자동화 MVP 가격 없음(상담 후 안내)', !AXP.test(cat) && !/1,000,000원부터/.test(cat), (cat.match(AXP) || [''])[0])
  await go(p, '/business-services/ai-ax-system')
  const sys = await p.evaluate(() => document.body.innerText)
  ok('소형 업무자동화 MVP 상세: 299만원 없음 · 상담 때 안내', !/299만원|2,990,000원/.test(sys) && sys.includes('상담 때 안내'))
  await go(p, '/business-services/venture-mvp')
  const faq = await p.evaluate(() => document.getElementById('faq')?.textContent || '')
  ok('2주 빌드 FAQ: 플랫폼형·풀 패키지 금액 없음 · 범위와 비용은 상담에서', !/1,500만원|3,000만원/.test(faq) && faq.includes('그때 범위와 비용은 상담에서 따로 안내해 드려요.'))
  ok('오류 없음', errs.length === 0, errs.join('|'))
  await ctx.close()
}
for (const W of WIDTHS) {
  h(`서비스 선택 페이지 순서 — 첫 화면(핵심만) → Full AX 핵심 메시지 → 2주 빌드 핵심 메시지 → 비교표 → 고객사 이야기 → 상품 01·02 → 상담 신청 · ${W}px`)
  const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
  await go(p, '/business-services')
  ok('첫 화면 제목: 컨설팅에서 멈추지 않고, 본업을 넓힐 새 사업을 만들어 (AX · 플랫폼 등) 회사를 성장시켜 드립니다', (await text(p, 'h1')).replace(/\s+/g, ' ').trim() === '컨설팅에서 멈추지 않고, 본업을 넓힐 새 사업을 만들어 (AX · 플랫폼 등) 회사를 성장시켜 드립니다')
  ok('글꼴: 노토산스(Noto Sans KR)', (await p.evaluate(() => getComputedStyle(document.querySelector('h1')).fontFamily)).startsWith('"Noto Sans KR"') && (await p.evaluate(() => [...document.fonts].some((f) => /Noto Sans KR/.test(f.family) && f.status === 'loaded'))))
  const h1Lines = await p.evaluate(() => { const h = document.querySelector('h1'); const f = h.querySelector('[data-hero-form]'); const d = f.style.display; f.style.display = 'none'; const n = Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)); f.style.display = d; return n })
  ok('첫 화면 제목은 딱 세 줄(가운데 줄이 넘어가지 않음 · 작은 (AX · 플랫폼 등) 제외)', h1Lines === 3, String(h1Lines))
  ok('유튜브 구간: \'영상으로 더 자세히\' 제목 없음', !(await text(p, '[data-youtube]')).includes('영상으로 더 자세히'))
  const order = await p.evaluate(() => ['[data-hero]', '[data-youtube]', '[data-band="ax"]', '[data-band="venture"]', '[data-compare]', '[data-client-stories]', '[data-products]', '[data-final-cta]'].map((s) => document.querySelector(s)?.getBoundingClientRect().top ?? -1))
  ok('순서: 첫 화면 → 유튜브 영상(작게) → Full AX → 2주 빌드 → 비교표 → 고객사 이야기 → 상품 → 상담 신청(대표님 방향 2026-12-24)', order.every((y, i) => y >= 0 && (i === 0 || y > order[i - 1])), JSON.stringify(order))
  // 첫 화면 — 대표님이 하는 말 · 제목만(2026-12-24: '첫 상담에서' 문장 · 상담 버튼 뺌). 자잘한 글자(알약 · 이름·연락처만)는 아래로
  const fold = await p.evaluate(() => { const H = innerHeight; const hero = document.querySelector('[data-hero]'); const vis = (s) => { const e = hero.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= H && r.height > 0 }; return { voice: vis('[data-hero-voice]'), h1: vis('h1'), gain: !!hero.querySelector('[data-hero-gain]'), btn: !!hero.querySelector('button, [data-consult-open]'), small: !!hero.querySelector('[data-hero-points],[data-consult-ease],[data-hero-products]'), voiceText: hero.querySelector('[data-hero-voice]')?.innerText.replace(/\s+/g, ' ').trim() } })
  ok('첫 화면: 대표님 말 한 줄 · 제목이 스크롤 없이 보임 · \'첫 상담에서\' 문장 · 상담 버튼 · 자잘한 글자는 없음', fold.voice && fold.h1 && !fold.gain && !fold.btn && !fold.small && fold.voiceText.includes('어렵다'), JSON.stringify(fold))
  const bands = await p.evaluate(() => ['ax', 'venture'].map((k) => { const b = document.querySelector(`[data-band="${k}"]`); return { voice: !!b.querySelector('[data-hero-voice]'), gain: b.querySelector('[data-band-for]')?.innerText.includes('이런 분께 추천드려요') && b.querySelectorAll('[data-band-for] li').length === 3, more: b.querySelector('[data-band-more]')?.getAttribute('href') } }))
  ok('Full AX · 2주 빌드 화면: 대표님 말 · 이런 분께 추천드려요(세 줄) · 자세히 보기(각 상세 페이지)', bands[0].voice && bands[0].gain && bands[0].more === '/business-services/ax-start' && bands[1].voice && bands[1].gain && bands[1].more === '/business-services/venture-mvp', JSON.stringify(bands))
  ok('세 알약은 비교표 위 · 이름 · 연락처만 한 줄은 맨 아래 상담 구간', (await p.locator('[data-compare] [data-hero-points] li').count()) === 3 && (await text(p, '[data-final-cta] [data-consult-ease]')).includes('이름 · 연락처만'))
  ok('첫 화면에는 상품 카드가 안 보임(맨 아래로 옮김)', (await p.evaluate(() => document.querySelector('[data-track="venture-mvp"]').getBoundingClientRect().top)) > (W < 768 ? 844 : 900))
  const rows = await p.evaluate(() => [...document.querySelectorAll('[data-compare-table] tbody tr')].map((tr) => [...tr.querySelectorAll('[data-mark]')].map((td) => td.dataset.mark)))
  ok('비교표 6줄 · 미래AI랩 칸은 모두 ○ · 보통의 컨설팅 회사·개발사는 ○만은 아님', rows.length === 6 && rows.every((r) => r.length === 3 && r[2] === 'o') && rows.some((r) => r[0] !== 'o') && rows.some((r) => r[1] !== 'o'), JSON.stringify(rows))
  const cmp = await text(p, '[data-compare]')
  ok('비교표: 일반적인 경우라는 한 줄 · 유일·최초·없다 같은 단정 없음 · \'벤처기업확인까지\' 뺌', cmp.includes('일반적인 경우를 비교한 것') && !/유일|최초|전무|없습니다|없다/.test(cmp) && !cmp.includes('벤처기업확인까지'))
  const lab = await p.evaluate(() => { const t = document.querySelector('[data-compare-table]'); return t.querySelector('tbody th').getBoundingClientRect().width / t.getBoundingClientRect().width })
  ok(`비교표: 표 테두리 · 왼쪽 항목 칸 ${W < 640 ? '42%' : '38%'} 이하`, lab <= (W < 640 ? 0.42 : 0.38) && (await p.evaluate(() => getComputedStyle(document.querySelector('[data-compare-table]').parentElement).borderTopWidth)) !== '0px', lab.toFixed(3))
  ok('\'첫 상담에서\' 꼬리표는 페이지 어디에도 없음(대표님 요청 2026-12-24)', !(await text(p)).includes('첫 상담에서'))
  // 유튜브 영상 — 고객사 이야기 다음 · 썸네일 3개(사이트에 둔 그림) · 유튜브 새 탭 · 채널 링크
  const yt = await p.evaluate(() => { const s = document.querySelector('[data-youtube]'); return { vids: [...s.querySelectorAll('[data-youtube-video]')].map((a) => [a.getAttribute('href'), a.getAttribute('target'), a.querySelector('img')?.getAttribute('src')]), ch: s.querySelector('[data-youtube-channel]')?.getAttribute('href') || '', text: s.innerText } })
  ok('유튜브 영상 3개: 썸네일은 사이트 그림 · 누르면 유튜브 새 탭 · 채널 전체 보기 · 벤처인증 표현 없음', yt.vids.length === 3 && yt.vids.every(([h, t, src]) => /^https:\/\/www\.youtube\.com\/watch\?v=/.test(h) && t === '_blank' && /^\/assets\/youtube\/.+\.webp$/.test(src)) && yt.ch.includes('youtube.com/channel/') && !yt.text.includes('벤처인증'), JSON.stringify(yt.vids))
  const ytImg = await p.evaluate(async () => { const imgs = [...document.querySelectorAll('[data-youtube] img')]; imgs.forEach((i) => (i.loading = 'eager')); await Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r })))); return imgs.map((i) => ({ file: i.currentSrc.split('/').pop(), drawn: i.naturalWidth > 0, enough: +(i.currentSrc.includes('-sm.') ? 480 : 720) >= Math.min(480, i.clientWidth * devicePixelRatio) })) })
  ok('유튜브 썸네일 그림이 실제로 뜸 · 화면에 맞는 크기', ytImg.length === 3 && ytImg.every((x) => x.drawn && x.enough), JSON.stringify(ytImg))
  // 첫 화면에 상담 버튼을 뺀 뒤로는 바로가기가 처음부터 보여야 한다(폰 첫 화면에서 상담으로 가는 유일한 길)
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo({ top: 0, behavior: 'instant' }) }); await p.waitForTimeout(500)
  const q0 = await p.evaluate(() => { const n = document.querySelector('[data-quick-float]'); const r = n.querySelector('[data-quick="consult"]').getBoundingClientRect(); return { y: scrollY, op: getComputedStyle(n).opacity, hid: n.getAttribute('aria-hidden'), inView: r.top >= 0 && r.bottom <= innerHeight } })
  ok('바로가기: 스크롤하지 않아도 첫 화면부터 보임', q0.y === 0 && q0.op === '1' && q0.hid === 'false' && q0.inView, JSON.stringify(q0))
  const ytT = await p.evaluate(() => [...document.querySelectorAll('[data-youtube-video]')].map((a) => { const e = a.querySelector('.line-clamp-2'); return Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)) }))
  ok('유튜브 제목은 모두 두 줄 자리(줄 수가 달라 높이가 들쭉날쭉하지 않음)', ytT.length === 3 && ytT.every((n) => n === 2), JSON.stringify(ytT))
  // 오른쪽 아래 작은 바로가기 — 상담 · 1분 진단 · 카톡(폰은 PC의 절반 크기)
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo({ top: 900, behavior: 'instant' }) }); await p.waitForTimeout(500)
  const qf = await p.evaluate(() => { const n = document.querySelector('[data-quick-float]'); const dots = [...n.querySelectorAll('[data-quick-dot]')].map((d) => Math.round(d.getBoundingClientRect().width)); const r = n.getBoundingClientRect(); return { items: [...n.querySelectorAll('[data-quick]')].map((e) => e.dataset.quick), dots, op: getComputedStyle(n).opacity, right: Math.round(innerWidth - r.right), diag: n.querySelector('[data-quick="diagnosis"]').getAttribute('href') } })
  ok(`오른쪽 아래 바로가기: 상담 · 1분 진단 · 카톡 · 동그라미 ${W < 640 ? '40px(누르기 좋은 크기)' : '52px'}`, JSON.stringify(qf.items) === '["consult","diagnosis","kakao"]' && qf.dots.every((d) => d === (W < 640 ? 40 : 52)) && qf.op === '1' && qf.right <= 24 && qf.diag === '/business-diagnosis', JSON.stringify(qf))
  await p.click('[data-quick="consult"]'); await p.waitForTimeout(400)
  ok('바로가기 [상담] → 상담 신청 창', (await p.locator('[role="dialog"]').count()) >= 1)
  // 상담 메일에 '누른 버튼 · 들어온 곳'이 같이 간다 — 어느 버튼 · 어느 채널에서 온 상담인지
  const sent = []; p.on('request', (r) => { if (r.url().includes('/api/consult')) sent.push(JSON.parse(r.postData() || '{}')) })
  await p.fill('#consult-name', '테스트'); await p.fill('#consult-contact', '01000000000'); await p.check('[role="dialog"] input[type="checkbox"]', { force: true })
  await p.click('[role="dialog"] button[type="submit"]'); await p.waitForTimeout(800)
  const row = (l) => sent[0]?.context?.find((c) => c.label === l)?.value || ''
  ok("상담 메일: 누른 버튼 '오른쪽 아래 상담 버튼' · 들어온 곳(처음 본 페이지)", sent.length === 1 && row('누른 버튼') === '오른쪽 아래 상담 버튼' && row('들어온 곳').includes('처음 본 페이지 /'), JSON.stringify(sent[0]?.context))
  await p.click('[role="dialog"] [aria-label="닫기"]'); await p.waitForTimeout(400)
  ok('맨 아래: 상담 신청하기 + 1분 진단', (await p.locator('[data-final-cta] [data-consult-open="final"]').count()) === 1 && (await p.getAttribute('[data-final-cta] [data-final-diagnosis]', 'href')) === '/business-diagnosis')
  ok('가로 넘침 없음', (await overflow(p)) <= 0)
  ok('오류 없음', errs.length === 0, errs.join('|'))
  await p.screenshot({ path: `${S}/chooser-top-${W}.png` })
  await ctx.close()
}
for (const W of WIDTHS) {
  h(`상세 페이지 첫 화면 3가지(Full AX · 2주 빌드) — 대표님 말 · 무엇을 얻는지 · 상담 신청 · ${W}px`)
  const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
  for (const [u, voice] of [['/business-services/ax-start', '어디부터 바꿔야 할지'], ['/business-services/venture-mvp', '만들어 줄 사람이 없다면']]) {
    await go(p, u)
    const f = await p.evaluate(() => { const H = innerHeight; const bar = document.querySelector('[data-bottom-bar]'); const lim = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : H; const vis = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= lim }; return { voice: vis('[data-hero-voice]'), gain: vis('[data-hero-gain]'), ease: vis('[data-consult-ease]'), voiceText: document.querySelector('[data-hero-voice]')?.innerText || '', barBtn: bar ? bar.querySelector('button')?.innerText.trim() : '' } })
    ok(`${u}: 대표님 말 · 무엇을 얻는지 한 줄 · '이름 · 연락처만'이 첫 화면에 보임 · '첫 상담에서' 꼬리표 없음${W < 640 ? ' · 하단 바 [상담 신청하기]' : ''}`, f.voice && f.gain && f.ease && f.voiceText.includes(voice) && (W >= 640 || f.barBtn.startsWith('상담 신청하기')) && !(await text(p)).includes('첫 상담에서'), JSON.stringify(f))
    await p.click(W < 640 ? '[data-bottom-bar] button' : '[data-consult-open="hero"]'); await p.waitForTimeout(400)
    ok(`${u}: [상담 신청하기] → 상담 신청 창`, (await p.locator('[role="dialog"]').count()) >= 1)
    await p.click('[role="dialog"] [aria-label="닫기"]'); await p.waitForTimeout(300)
  }
  await go(p, '/business-services/ax-start')
  await p.click('[data-header-consult]'); await p.waitForTimeout(400)
  ok('Full AX 머리글 [상담 신청] → 상담 신청 창(AX 상세페이지 경로)', (await p.locator('[role="dialog"]').count()) >= 1)
  ok('가로 넘침 없음', (await overflow(p)) <= 0)
  ok('오류 없음', errs.length === 0, errs.join('|'))
  await ctx.close()
}
for (const W of WIDTHS) {
  h(`서비스 선택 아래 고객사 이야기 — 카카오톡 · 인터뷰 · 이런 일 · 결과 가로 한 줄(천천히 왼쪽으로 흐름 · 좌우로 넘김 · 멈춤) · 첫 사례 바로 보기 · 실제 서류 · ${W}px`)
  const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
  await go(p, '/business-services')
  await p.locator('[data-client-stories]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300)
  const head = await text(p, '[data-client-stories]')
  ok('제목은 \'고객사 이야기\' 하나 · 예전 문구(말이 아니라 · 9년째 · 대표님들이 남긴 말) 없음', (await text(p, '#stories-title')) === '고객사 이야기' && !/말이 아니라|9년째 대표님 곁에서|대표님들이 남긴 말/.test(head))
  const kk = await p.evaluate(() => { const r = document.querySelector('[data-strip="kakao"] [role="region"]'); const t = r.innerText; const dups = [...r.querySelectorAll('li[data-dup]')]; const c = [...r.querySelectorAll('[data-kakao-card]')].map((e) => e.closest('li').getBoundingClientRect()).map((b) => b.top + b.height / 2); return { cards: r.querySelectorAll('[data-kakao-card]').length, peng: r.querySelectorAll('[data-kakao-card][data-penguin]').length, dupHidden: dups.every((e) => e.getAttribute('aria-hidden') === 'true'), me: r.querySelectorAll('[data-kakao-card] [data-chat-me]').length, tab: r.tabIndex, label: r.getAttribute('aria-label'), t, oneRow: Math.max(...c) - Math.min(...c) <= 2 } })
  ok('카카오톡 말씀 가로 한 줄: 20장(뉴본펭귄 3 + 다른 고객사 아홉 곳 17) · 한 줄 · 끝없이 잇는 복사본은 화면 읽기에서 숨김 · 노란 말풍선', kk.cards === 20 && kk.peng === 3 && kk.dupHidden && kk.me >= 20 && kk.oneRow, JSON.stringify({ ...kk, t: '' }))
  const eq = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-strip]')].map((s) => { const h = [...s.querySelectorAll('li')].map((li) => li.offsetHeight); return [s.dataset.strip, Math.max(...h) - Math.min(...h)] })))
  ok('줄마다 카드 세로 크기 같음(가장 큰 카드에 맞춤)', Object.values(eq).every((d) => d <= 1), JSON.stringify(eq))
  ok('뉴본펭귄 카드: 신용보증기금 뉴본펭귄 최종 선정 · 최대 10억', (await p.locator('[data-strip="kakao"] [data-kakao-card][data-penguin] [data-penguin-max]').count()) === 3 && kk.t.includes('최대 10억'))
  ok('뉴본펭귄 감사 인사(대표님 · 이사님) + 다른 고객사(디자인 · 특장차 · 크레인 · 쑥뜸 · 건설 · 정보통신 · 제조 · 유니폼 · 유통 · 예비창업자)', ['감사합니다 고생하셨어요', '다시한번 감사해유', '엄...청....납니다', '회사가 발전할 수 있었던것', '이거 뭐야 승인 난건가', '오 고마워~~', '더 좋은 디자인', '연장하는게 나을것같아요', '회사가 안전합니다', '출원 완료입니다', '변리사하고 상담', '연임등기 해주셔야 합니다', '개정 정관의 10대 핵심 실익', '출원신청까지 완료했습니다', '너무나도 감사합니다', '자세한 답변 감사합니다'].every((k) => kk.t.includes(k)))
  // 고객사 말로 끝나면 대화가 끊겨 보인다 — 카드마다 마지막은 김 팀장 답장(노란 말풍선)(대표님 방향 2026-12-07)
  const ends = await p.evaluate(() => [...document.querySelectorAll('[data-strip="kakao"] [data-kakao-card]')].filter((f) => !f.querySelector('blockquote').lastElementChild.hasAttribute('data-chat-me')).map((f) => f.getAttribute('data-kakao-card')))
  ok('카카오톡 카드 20장 모두 김 팀장 답장으로 끝남(고객사 말씀 → 답장)', ends.length === 0, JSON.stringify(ends))
  ok('특장차 승인 카드: 고객사 말씀 뒤에 축하 답장', await p.evaluate(() => { const t = document.querySelector('[data-strip="kakao"] [data-kakao-card="special-mainbiz"]').innerText; return t.indexOf('이거 뭐야 승인 난건가') < t.indexOf('승인난거야!') && t.includes('가점사항 추가로 하나 확보했네') }))
  ok('답장 표현: 벤처인증 대신 벤처기업확인', !kk.t.includes('벤처인증') && kk.t.includes('벤처기업확인 신청 완료했습니다'))
  const per = await p.evaluate(() => { const m = {}; for (const f of document.querySelectorAll('[data-strip="kakao"] [data-kakao-card]')) { const w = (f.querySelector('p.mb-1') || {}).textContent || ''; const k = f.hasAttribute('data-penguin') ? 'penguin' : w.replace('(지인 회사)', '').trim().replace(/(대표님|이사님|과장님|실무 담당자님)$/, '').trim(); m[k] = (m[k] || 0) + 1 } return m })
  ok('같은 고객사는 최대 2장(뉴본펭귄 3장 · 디자인·제작 기업만 4장) · 고객사 열 곳', Object.entries(per).every(([k, n]) => n <= (k === 'penguin' ? 3 : k === '디자인·제작 기업' ? 4 : 2)) && Object.keys(per).length >= 10, JSON.stringify(per))
  // 반말로 주고받는 지인 회사(크레인 · 특장차 · 유니폼)는 이름 옆에 '(지인 회사)'(대표님 방향 2026-12-08)
  const fr = await p.evaluate(() => [...document.querySelectorAll('[data-strip="kakao"] li:not([data-dup]) [data-kakao-card]')].map((f) => [f.dataset.kakaoCard, !!f.querySelector('[data-friend]'), (f.querySelector('[data-friend]') || {}).textContent || '']))
  const FRIEND = ['crane-mainbiz', 'special-mainbiz', 'special-articles', 'uniform']
  ok('지인 회사 표시: 크레인 · 특장차 · 유니폼 카드에만 \'(지인 회사)\'', fr.every(([id, has, t]) => (FRIEND.includes(id) ? has && t.trim() === '(지인 회사)' : !has)) && fr.filter((x) => x[1]).length === 4, JSON.stringify(fr.filter((x) => x[1])))
  // 무슨 장면인지 흐린 카드는 뺐다(대표님 방향 2026-12-07)
  ok('뺀 카드: 새해 인사만 · 자료 요청 · 요점 정리 · 아픈 와중에 · 메인비즈 권유 · 인증 서류 없음', !['새해에 먼저 보내 주신 인사', '필요한 자료를 여쭤보자', '요점만 정리해 보내 드리자', '핵심내용만 간추려', '아프신 와중에도', '메인비즈 인증을 권하자', '인증 서류를 바로 챙겨'].some((k) => kk.t.includes(k)))
  ok('옆으로 넘기는 영역: 키보드로 들어갈 수 있음 · 이름 있음', kk.tab === 0 && /옆으로 넘겨/.test(kk.label || ''))
  const strips = await p.evaluate(() => [...document.querySelectorAll('[data-strip]')].map((s) => { const r = s.querySelector('[role="region"]'); return [s.dataset.strip, r.tabIndex, r.querySelectorAll('li').length] }))
  ok('가로 한 줄 3개(카카오톡 · 인터뷰 · 결과 — 이런 일은 멈춰 있는 AX · 컨설팅)', JSON.stringify(strips.map((x) => x[0])) === '["kakao","interviews","results"]' && strips.every((x) => x[1] === 0 && x[2] >= 4), JSON.stringify(strips))
  if (W < 1024) {
  const veil = await p.evaluate(() => { const li = [...document.querySelectorAll('[data-strip="kakao"] li')].filter((e) => e.style.visibility !== 'hidden').map((e) => ({ z: +e.style.zIndex, v: +e.lastElementChild.style.opacity, sc: new DOMMatrix(getComputedStyle(e).transform).a })); li.sort((a, b) => b.z - a.z); return { top: li[0], side: li[li.length - 1], n: li.length } })
  ok('폰: 겹쳐 보이기: 가운데 카드가 맨 위 · 가장 크고 선명 · 양옆은 작고 흐리게', veil.n >= 2 && veil.top.v < 0.15 && veil.side.v > veil.top.v && veil.side.sc < veil.top.sc, JSON.stringify(veil))
  } else {
    // PC(대표님 방향 2026-12-07 'PC에 맞게'): 겹치지 않고 같은 크기 · 같은 선명도로 나란히
    const pc = await p.evaluate(() => { const li = [...document.querySelectorAll('[data-strip="kakao"] li')].map((e) => ({ r: e.getBoundingClientRect(), sc: new DOMMatrix(getComputedStyle(e).transform).a, v: +e.lastElementChild.style.opacity })).filter((x) => x.r.right > 0 && x.r.left < innerWidth).sort((a, b) => a.r.left - b.r.left); const gaps = li.slice(1).map((x, i) => x.r.left - li[i].r.right); return { n: li.length, sc: [...new Set(li.map((x) => x.sc.toFixed(3)))], v: Math.max(...li.map((x) => x.v)), minGap: Math.min(...gaps) } })
    ok('PC: 카드가 겹치지 않고 같은 크기 · 같은 선명도로 나란히(간격 24px)', pc.n >= 3 && pc.sc.length === 1 && pc.sc[0] === '1.000' && pc.v === 0 && pc.minGap >= 20, JSON.stringify(pc))
  }
  ok('\'사례 인터뷰에서 남기신 말\' 제목 글자 없음', !head.includes('사례 인터뷰에서 남기신 말'))
  const sl = (n = 'kakao') => p.evaluate((n) => document.querySelector(`[data-strip="${n}"] [role="region"]`).stripPos, n)
  const r0 = await sl(); await p.waitForTimeout(1200)
  ok('움직임 줄이기 설정이면 흐르지 않음 · [멈춤] 버튼도 없음', (await sl()) === r0 && (await p.locator('[data-strip-pause]').count()) === 0)
  if (W >= 640) {
    await p.click('[data-strip="kakao"] [data-strip-arrow="next"]'); await p.waitForTimeout(500)
    const r1 = await sl()
    ok('넓은 화면 [›] → 한 장 넘김', r1 - r0 > 150, `${r0}→${r1}`)
    await p.click('[data-strip="kakao"] [data-strip-arrow="prev"]'); await p.waitForTimeout(500)
    ok('[‹] → 한 장 되돌림', Math.abs((await sl()) - r0) < 4)
  } else ok('폰: ‹ › 버튼 대신 손가락으로 넘김(버튼 숨김)', !(await p.locator('[data-strip="kakao"] [data-strip-arrow="next"]').isVisible()))
  await p.locator('[data-strip="kakao"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(200)
  const rb = await p.locator('[data-strip="kakao"] [role="region"]').boundingBox()
  await p.mouse.click(rb.x + rb.width / 2, rb.y + rb.height / 2); await p.waitForTimeout(500)
  const zm = await p.evaluate(() => { const li = document.querySelector('[data-strip="kakao"] li[data-zoomed]'); if (!li) return null; const b = li.getBoundingClientRect(); return { sc: new DOMMatrix(getComputedStyle(li).transform).a, mid: b.left + b.width / 2, vw: innerWidth, v: +li.lastElementChild.style.opacity } })
  ok('카드를 누르면 다른 창으로 가지 않고 그 자리에서 가운데로 와서 확대', !!zm && zm.sc > 1.1 && Math.abs(zm.mid - zm.vw / 2) < 30 && zm.v === 0 && p.url().endsWith('/business-services'), JSON.stringify(zm))
  await p.keyboard.press('Escape'); await p.waitForTimeout(200)
  ok('Esc → 확대 닫힘', (await p.locator('[data-strip="kakao"] li[data-zoomed]').count()) === 0)
  const rb2 = await p.locator('[data-strip="kakao"] [role="region"]').boundingBox()
  await p.mouse.click(rb2.x + rb2.width / 2, rb2.y + rb2.height / 2); await p.waitForTimeout(300)
  ok('다시 누르면 다시 확대', (await p.locator('[data-strip="kakao"] li[data-zoomed]').count()) === 1)
  await p.click('#stories-title'); await p.waitForTimeout(200)
  ok('바깥을 누르면 확대 닫힘', (await p.locator('[data-strip="kakao"] li[data-zoomed]').count()) === 0)
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await go(p, '/business-services')
  await p.locator('[data-strip="kakao"]').scrollIntoViewIfNeeded(); await p.hover('[data-strip-pause] >> nth=0'); await p.waitForTimeout(500)
  const m0 = await sl(); const i0 = await sl('interviews'); await p.waitForTimeout(2000); const m1 = await sl(); const i1 = await sl('interviews')
  ok('보통 설정: 카카오톡(초당 약 35px) · 인터뷰(약 29px) 줄이 부드럽게 왼쪽으로 흐름 · 소수 px 단위', m1 - m0 >= 56 && m1 - m0 <= 86 && i1 - i0 >= 46 && i1 - i0 <= 72 && !Number.isInteger(m1), `${m0}→${m1} · ${i0}→${i1}`)
  await p.locator('[data-strip-pause]').first().click()
  const q0 = await sl(); await p.waitForTimeout(1500)
  ok('[멈춤] → 모든 줄 멈춤(버튼 2개 함께 눌림 상태)', (await sl()) === q0 && (await p.evaluate(() => [...document.querySelectorAll('[data-strip-pause]')].every((b) => b.getAttribute('aria-pressed') === 'true'))) && (await p.locator('[data-strip-pause]').count()) === 2)
  await p.locator('[data-strip-pause]').first().click(); await p.waitForTimeout(300)
  const q1 = await sl(); await p.waitForTimeout(1500)
  ok('다시 흐름', (await sl()) > q1)
  await p.locator('[data-strip="results"]').scrollIntoViewIfNeeded(); await p.hover('[data-strip-pause] >> nth=1'); await p.waitForTimeout(400)
  const a0 = await sl('results'); await p.waitForTimeout(1000); const a1 = await sl('results')
  ok('이런 결과들: 빠르게(초당 약 36px) 흐름', a1 - a0 >= 26 && a1 - a0 <= 48, `${a0}→${a1}`)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  const st = await p.evaluate(() => ({ cards: [...document.querySelectorAll('[data-story-inline] [data-story-card]')].map((c) => c.dataset.storyCard), more: !!document.querySelector('[data-story-inline] [data-story-expand]') }))
  ok('고객사별로 해 드린 일: 첫 사례(뉴본펭귄)는 버튼 없이 바로 보임 · [다른 고객사 사례 더 보기]', JSON.stringify(st.cards) === '["medical-waste"]' && st.more, JSON.stringify(st))
  const inl = await p.evaluate(() => { const c = document.querySelector('[data-story-inline] [data-story-card]'); const d = c.querySelector('details[data-story-more]'); return { nums: c.querySelectorAll('[data-win-no]').length, proofs: c.querySelectorAll('[data-proof-slot="filled"]').length, closed: !!d && !d.open, hidden: !c.innerText.includes('근거"부터 쌓기로'), twinkle: !!document.querySelector('[data-story-expand] [data-twinkle]') && document.querySelector('[data-story-expand]').classList.contains('shine-cta') } })
  ok('고객사별로 해 드린 일 아래: 자격이 필요한 일은 방향 · 초안까지 → 전문가 연결', (await text(p, '[data-story-inline] [data-expert-note]')).includes('초안까지'))
  ok('첫 사례: 해 드린 일 번호 10개 · 서류 2장은 바로 · 출발점 같은 긴 풀이는 [자세히 보기] 안에 · 더 보기 버튼 반짝', inl.nums === 10 && inl.proofs === 2 && inl.closed && inl.hidden && inl.twinkle, JSON.stringify(inl))
  await p.click('[data-story-inline] [data-story-card] details[data-story-more] summary'); await p.waitForTimeout(200)
  ok('[자세히 보기] → 출발점 · 서류부터 · 기술의 근거 … 펼쳐짐', (await text(p, '[data-story-inline] [data-story-card]')).includes('근거"부터 쌓기로'))
  ok('사례 인터뷰 말 8개(한 줄로 흐름)', (await p.locator('[data-interview]').count()) === 8)
  const pos = await p.evaluate(() => [document.querySelector('[data-story-more-link]').getBoundingClientRect().top, document.querySelector('[data-work]').getBoundingClientRect().top, document.querySelector('[data-interviews]').getBoundingClientRect().top])
  ok('고객사별로 자세히 보기 버튼은 \'이런 일을 합니다\' 위(후기 바로 아래)', pos[0] > pos[2] && pos[0] < pos[1], JSON.stringify(pos))
  const wk = await p.evaluate(() => ({ tabs: [...document.querySelectorAll('[data-work-tab]')].map((b) => [b.dataset.workTab, b.getAttribute('aria-selected')]), vis: [...document.querySelectorAll('[data-work-panel]')].filter((u) => !u.hidden).map((u) => [u.dataset.workPanel, u.querySelectorAll('[data-tag-tile]').length]), moving: !!document.querySelector('[data-strip="areas"]') }))
  ok('이런 일을 합니다: [AX] [컨설팅] 두 개만 · 움직이지 않음 · 처음엔 AX가 펼쳐져 있음(8칸)', JSON.stringify(wk.tabs) === '[["ax","true"],["consult","false"]]' && JSON.stringify(wk.vis) === '[["ax",8]]' && !wk.moving && (await text(p, '[data-work-panel="ax"]')).includes('AI 기능 연결'), JSON.stringify(wk))
  await p.click('[data-work-tab="consult"]'); await p.waitForTimeout(150)
  ok('[컨설팅] 누르면 정책자금 · 인증 · 세무 · 정관·주총·등기 · 노무 · 특허 … 펼쳐짐', (await p.getAttribute('[data-work-tab="consult"]', 'aria-selected')) === 'true' && (await text(p, '[data-work-panel="consult"]')).includes('정관 · 주총 · 등기') && (await p.locator('[data-work-panel="ax"]').isHidden()))
  await p.click('[data-work-tab="ax"]'); await p.waitForTimeout(100)
  ok('이런 결과들을 만들어 왔습니다(제목) · 결과 12칸(정책자금 · 정부지원금 · 고용지원금 · … · 과태료 없이 …) · 글자 가운데 정렬', (await p.evaluate(() => [...document.querySelectorAll('[data-moment-big]')].map((e) => e.innerText.trim()).join('|'))) === '정책자금|정부지원금|고용지원금|메인비즈|ISO 3종|벤처기업확인|연구전담부서|특허 출원|세액공제 환급|과태료 없이|임원 등기 정리|추징 위험 차단' && head.includes('이런 결과들을 만들어 왔습니다') && (await p.evaluate(() => getComputedStyle(document.querySelector('[data-moment-big]')).textAlign)) === 'center')
  ok('걸린 시간 표현 없음(1주일 · 16일 · 4시간 · 229일 · ~년 넘게 · ~개월째)', !/\d+\s?(주일|일 만|시간|개월)|229일|년 넘게|개월째/.test(await text(p, '[data-client-stories]')))
  ok('고객사별로 자세히 보기 버튼 → /business-services/stories', (await p.locator('[data-story-more-link]').count()) === 1 && (await p.getAttribute('[data-story-more-link]', 'href')) === '/business-services/stories')
  const sec = await text(p, '[data-client-stories]')
  ok('고객사 수·기간 숫자 없음', !/\d+곳|최근 2년|고객사 \d/.test(sec), (sec.match(/\d+곳|최근 2년|고객사 \d/) || [''])[0])
  // 실명·회사명 목록은 저장소에 두지 않는다(저장소 밖 점검 스크립트로 따로 확인). 여기서는 법인 표기가 없는지만 본다
  ok('회사명 표기 없음((주)·주식회사 없음)', !/\(주\)|주식회사|㈜/.test(sec), (sec.match(/\(주\)|주식회사|㈜/) || [''])[0])
  const secNoMax = sec.replace(/최대 10억/g, '')
  ok('금액·수수료 이야기 없음(뉴본펭귄 \'최대 10억\'만)', !/765|1,428|억|천만|만 ?원|수수료|(?<!임원 )보수|(?<!4대)보험|착수금/.test(secNoMax), (secNoMax.match(/765|1,428|억|천만|만 ?원|수수료|(?<!임원 )보수|(?<!4대)보험|착수금/) || [''])[0])
  ok('금지 표현 없음(무조건 승인·보장·평균 2억·성공률 100%·벤처인증·업계 최초·유일·전무)', !/무조건 승인|보장|평균 2억|성공률 100%|벤처인증|최초|유일|전무|AX를 하면 승인/.test(sec), (sec.match(/무조건 승인|보장|평균 2억|성공률 100%|벤처인증|최초|유일|전무|AX를 하면 승인/) || [''])[0])
  ok('특허는 출원만', !/특허 등록|등록 특허/.test(sec))
  ok('실제 서류 · 솔직함 두 줄은 뺌 → 결과 다음 바로 서비스 고르기', (await p.locator('[data-story-proofs]').count()) === 0 && (await p.locator('[data-story-honest]').count()) === 0 && (await p.evaluate(() => document.querySelector('[data-client-stories]').nextElementSibling?.id)) === 'products')
  ok('뉴본펭귄 띠 → 사례 페이지 · 고객사 이야기 안에는 상담 버튼 없음(맨 아래 상담 신청으로)', (await p.getAttribute('[data-story-penguin]', 'href')) === CASE && (await p.locator('[data-client-stories] [data-story-cta]').count()) === 0)
  ok('뉴본펭귄 배지 · 띠: 최대 10억 · 3초마다 빛(glint)', (await text(p, '[data-penguin-badge]')).includes('최대 10억 뉴본펭귄 최종 선정') && (await p.evaluate(() => ['[data-penguin-badge]', '[data-story-penguin]', '[data-strip="kakao"] [data-kakao-card][data-penguin] .glint'].every((q) => document.querySelector(q)?.classList.contains('glint')))))
  ok('가로 넘침 없음', (await overflow(p)) <= 0)
  ok('오류 없음', errs.length === 0, errs.join('|'))
  await p.click('[data-story-expand]'); await p.waitForTimeout(300)
  ok('[다른 고객사 사례 더 보기] → 10곳 모두(뉴본펭귄 · 특장차 순) · 버튼 사라짐', (await p.locator('[data-story-inline] [data-story-card]').count()) === 10 && (await p.getAttribute('[data-story-inline] [data-story-card] >> nth=1', 'data-story-card')) === 'special-vehicle' && (await p.locator('[data-story-expand]').count()) === 0)
  await p.locator('[data-client-stories]').screenshot({ path: `${S}/stories-${W}.png` })
  await ctx.close()
}
if (WIDTHS.includes(1280)) {
  h('PC 넓은 화면(1920px): 흐르는 줄 세 개는 가운데 1400px 안에 · 겹치지 않음 · 결과 제목도 가운데 · 그림자 잘림 없음')
  const { ctx, p, errs } = await newPage(b, 1920, 1080)
  await go(p, '/business-services')
  await p.locator('[data-strip="results"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300)
  const r = await p.evaluate(() => {
    const h = [...document.querySelectorAll('h3')].find((e) => e.textContent.includes('이런 결과들을'))
    const hb = h.getBoundingClientRect()
    return {
      strips: [...document.querySelectorAll('[data-strip]')].map((s) => { const b = s.getBoundingClientRect(); return [s.dataset.strip, Math.round(b.left), Math.round(b.width)] }),
      title: [Math.round(hb.left + hb.width / 2), getComputedStyle(h).textAlign],
      clip: [...document.querySelectorAll('[data-strip-clip]')].map((c) => { const cs = getComputedStyle(c); const box = c.querySelector('[role=region]').getBoundingClientRect(); const cb = c.getBoundingClientRect(); return [cs.overflowX, Math.round(box.top - cb.top), Math.round(cb.bottom - box.bottom)] }),
    }
  })
  ok('줄 세 개: 폭 1400px 이하 · 화면 가운데', r.strips.length === 3 && r.strips.every(([, l, w]) => w <= 1400 && Math.abs(l + w / 2 - 960) <= 1), JSON.stringify(r.strips))
  ok('결과 제목: 다른 구간처럼 가운데', r.title[1] === 'center' && Math.abs(r.title[0] - 960) <= 2, JSON.stringify(r.title))
  ok('가로로만 자르고 위아래는 여유(그림자 · 확대 카드 안 잘림)', r.clip.every(([o, t, b2]) => o === 'clip' && t >= 40 && b2 >= 40), JSON.stringify(r.clip))
  ok('가로 넘침 없음', (await overflow(p)) <= 0)
  ok('오류 없음', errs.length === 0, errs.join('|'))
  await p.locator('[data-client-stories]').screenshot({ path: `${S}/stories-1920.png` })
  await ctx.close()
}
for (const W of WIDTHS) {
  h(`고객사별로 자세히 보기 — 회사 카드 9개(뉴본펭귄 맨 앞 · 특장차 둘째) · 바로 가기 · 걸린 시간 없음 · 돌아가기 · ${W}px`)
  const { ctx, p, errs } = await newPage(b, W, W < 768 ? 844 : 900)
  await go(p, '/business-services')
  await p.locator('[data-story-more-link]').first().scrollIntoViewIfNeeded(); await p.locator('[data-story-more-link]').first().click()
  await p.waitForURL('**/business-services/stories'); await p.waitForTimeout(400)
  ok('버튼 → 자세히 보기 페이지 맨 위 · 제목', (await p.evaluate(() => scrollY)) < 5 && (await text(p, 'h1')) === '고객사별로 자세히')
  const cards = await p.evaluate(() => [...document.querySelectorAll('[data-story-card]')].map((c) => ({ id: c.dataset.storyCard, wins: c.querySelectorAll('[data-win]').length, details: c.querySelectorAll('dl > div').length, fs: parseFloat(getComputedStyle(c.querySelector('dd')).fontSize) })))
  ok('회사 카드 10개 · 맨 앞 뉴본펭귄(의료폐기물) · 둘째 특장차 · 카드마다 해 드린 일 3개 이상 · 풀이 3줄 이상 · 풀이 글자 17px 이상', cards.length === 10 && cards[0].id === 'medical-waste' && cards[1].id === 'special-vehicle' && cards.every((c) => c.wins >= 3 && c.details >= 3 && c.fs >= 17), JSON.stringify(cards))
  const all = await text(p, 'main')
  ok('걸린 시간 · 고객사 수 표현 없음', !/\d+\s?(주일|일 만|시간|개월)|229일|년 넘게|개월째|\d+곳/.test(all), (all.match(/\d+\s?(주일|일 만|시간|개월)|229일|년 넘게|개월째|\d+곳/) || [''])[0])
  ok('회사명 표기 · 수수료 · 금지 표현 없음(정책자금 승인 금액은 씀)', !/\(주\)|주식회사|㈜|765|1,428|수수료|착수금|(?<!4대)보험|무조건 승인|보장|성공률 100%|벤처인증|최초|유일|전무|재심의|이의신청|재도전/.test(all), (all.match(/\(주\)|주식회사|㈜|765|1,428|수수료|착수금|(?<!4대)보험|무조건 승인|보장|성공률 100%|벤처인증|최초|유일|전무|재심의|이의신청|재도전/) || [''])[0])
  ok('정책자금 사례 더 보기 6곳(기관 · 승인 금액 · 상황 · 한 일)', (await p.locator('[data-more-case]').count()) === 6 && /기술보증기금 1억 원/.test(all) && /중진공 2억 원/.test(all))
  ok('최근 내용: 특장차 중진공 정책자금 · 이노비즈 · 매년 정관/의사록/보수 계약서, 사인물 세감면 포괄양수도 · AX 설계, 쑥뜸 고객관리 AX', /중진공 정책자금까지 마쳤습니다/.test(all) && /이노비즈/.test(all) && /세감면 포괄양수도/.test(all) && /지난 디자인을 바로 찾아/.test(all) && /종이 고객 차트/.test(all))
  ok('특장차 기업 카드: 실제 서류 4장(메인비즈 · ISO 3종 · 벤처기업확인서 · 연구개발전담부서) · 빈칸 숨김', (await p.locator('[data-story-card="special-vehicle"] [data-proof-slot="filled"]').count()) === 4 && (await p.locator('[data-proof-slot="empty"]').count()) === 0 && !all.includes('준비 중'))
  ok('뉴본펭귄 카드: 사례 서류 2장 · [뉴본펭귄 선정 과정 전체 보기] → 사례 페이지', (await p.locator('[data-story-card="medical-waste"] [data-proof-slot="filled"]').count()) === 2 && (await p.getAttribute('[data-story-card="medical-waste"] [data-story-case-link]', 'href')) === CASE)
  const con = await text(p, '[data-story-card="construction"]')
  ok('건설업 · 여성기업: 신용보증기금 2억 · 혁신성장촉진자금 · 신용취약소상공인자금(\'그 밖의 정책자금 다수\'는 사례 맨 끝 한 줄로)', ['신용보증기금 2억 원', '혁신성장촉진자금', '신용취약소상공인자금'].every((k) => con.includes(k)) && !con.includes('그 밖의 정책자금 다수'))
  ok('바로 가기: 회사 10곳 + 정책자금 사례 더 보기', (await p.locator('[data-story-index] a').count()) === 11 && (await p.getAttribute('[data-story-index] a >> nth=0', 'href')) === '#medical-waste')
  ok('글꼴: 노토산스(Noto Sans KR)', (await p.evaluate(() => getComputedStyle(document.querySelector('h1')).fontFamily)).startsWith('"Noto Sans KR"'))
  const nums = await p.evaluate(() => [...document.querySelectorAll('[data-story-card]')].map((c) => [...c.querySelectorAll('[data-win-no]')].map((e) => +e.textContent)))
  ok('해 드린 일: 체크 대신 작은 원 숫자 1, 2, 3 … (회사마다 개수만큼)', nums.length === 10 && nums.every((a) => a.length >= 3 && a.every((n, i) => n === i + 1)) && nums[0].length === 10 && !/✓/.test(await text(p, '[data-story-list]')), JSON.stringify(nums.map((a) => a.length)))
  const firsts = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-story-card]')].map((c) => [c.dataset.storyCard, c.querySelector('[data-win]')?.innerText.replace(/^\d+\s*/, '').trim()])))
  ok('매년 정관 · 의사록 · 임원 보수 계약서가 1번(크레인 · 유니폼 빼고 법인 모두)', ['medical-waste', 'special-vehicle', 'ad-agency', 'sign-design', 'telecom-works', 'dry-ice', 'construction', 'mugwort-care'].every((id) => firsts[id] === '매년 정관 · 의사록 · 임원 보수 계약서') && firsts['crane-equipment'] !== '매년 정관 · 의사록 · 임원 보수 계약서' && firsts['family-company'] !== '매년 정관 · 의사록 · 임원 보수 계약서', JSON.stringify(firsts))
  ok('사례 다듬기: 법인카드 뺌 · 해외 출장비 · 현장 운영 시스템(AX) · 디자인 자산 관리 시스템(AX) · 고용지원금 묶음 · 법률 문제 대응 · 광고대행사 메인 카드 · 건설 \'그 밖의 정책자금 다수\' 뺌', !all.includes('법인카드') && all.includes('해외 출장비') && all.includes('현장 운영 시스템 직접 개발(AX)') && all.includes('디자인 자산 관리 시스템(AX)') && !all.includes('재활용 AX') && all.includes('고용지원금(청년일자리도약장려금 · 대체인력지원금)') && !all.includes('지원금 전액') && all.includes('갑작스러운 법률 문제') && (await p.locator('[data-story-card="ad-agency"]').count()) === 1 && !all.includes('그 밖의 정책자금 다수'))
  ok('자격이 필요한 일: 방향 · 초안까지, 그 이상은 전문가 연결(자세히 보기 첫머리 한 줄)', (await text(p, '[data-expert-note]')).includes('초안까지') && (await text(p, '[data-expert-note]')).includes('연결해 드립니다'))
  ok('정책자금 사례 맨 끝: 그 외에도 … 수백 건 이상 · 관계사 두 곳 제조기업은 경리 아웃소싱까지', (await text(p, '[data-more-note]')).includes('수백 건 이상') && (await text(p, '[data-story-partners]')).includes('경리 업무를 맡긴 아웃소싱'))
  ok('자세히 보기 페이지에서는 풀이가 처음부터 펼쳐져 있음', (await p.locator('[data-story-list] details[data-story-more]').count()) === 0)
  ok('세무사·노무사와 한 팀으로(2곳) · 계약 전에도 솔직하게(3줄)', (await p.locator('[data-story-partners] li').count()) === 2 && (await p.locator('[data-story-preconsult] li').count()) === 3)
  ok('가로 넘침 없음', (await overflow(p)) <= 0)
  ok('오류 없음', errs.length === 0, errs.join('|'))
  await p.screenshot({ path: `${S}/stories-detail-${W}.png` })
  await p.locator('[data-stories-back]').click(); await p.waitForURL('**/business-services#stories'); await p.waitForTimeout(800)
  const top = await p.evaluate(() => document.getElementById('stories').getBoundingClientRect().top)
  ok('← 고객사 이야기로 → 서비스 선택의 고객사 이야기 구간으로', Math.abs(top) < 120, String(top))
  await ctx.close()
}
await b.close(); done()
