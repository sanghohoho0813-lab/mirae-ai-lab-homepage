// 카카오톡 · 문자 · SNS 링크 미리보기 그림(1200×630) — 주요 페이지 8장 + 업종별 AX 15장 + 상품 16장을 public/og/ 에 만든다.
// 실행: cd e2e && CHROMIUM_PATH=/opt/pw-browsers/chromium npx tsx ../scripts/gen-og.mts [이름…]
// 어느 주소가 어느 그림을 쓰는지는 src/data/previewMetas.ts. 그림을 다시 만들면 빌드가 주소 뒤 ?v= 를 알아서 바꾼다(카톡이 옛 그림을 붙들지 않게).
// 카톡 대화창에서는 폭 5cm 남짓으로 보이므로 글자는 두세 줄 · 80px 이상, 위아래 15px 은 잘릴 수 있어 비워 둔다.
// ⚠️ 사이트 표현 규칙을 따른다 — 벤처기업확인 · 특허는 '출원' · 보장 표현 없음 · 회사 · 사람 이름 없음 · 개수(샘플 22개)처럼 바뀌는 숫자는 넣지 않는다.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AX_V2_INDUSTRIES } from '../src/data/axIndustryShowcaseV2.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(join(ROOT, 'e2e/package.json'))('playwright')
const PUB = join(ROOT, 'public')
const OUT = join(PUB, 'og')
const MIME: Record<string, string> = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' }
const data = (f: string) => `data:${MIME[extname(f)]};base64,${readFileSync(f).toString('base64')}`
const img = (p: string, style: string) => `<img src="${data(join(PUB, p))}" style="position:absolute;${style}">`

type Look = { bg: string; ink: string; hi: string; soft: string; logo: 'light' | 'transparent' }
const CREAM: Look = { bg: 'radial-gradient(900px 620px at 100% 0,#F6E3CB 0,#FBF5EC 62%)', ink: '#171B20', hi: '#9A5B22', soft: '#5B5247', logo: 'transparent' }
const DARK: Look = { bg: 'radial-gradient(820px 620px at 100% 40%,#4A2C1B 0,#14171C 66%)', ink: '#FFFFFF', hi: '#F09A5E', soft: '#D5CEC6', logo: 'light' }
const NAVY: Look = { bg: '#070C1C', ink: '#FFFFFF', hi: '#6FB6FF', soft: '#C4CEE0', logo: 'light' }

type Card = { look: Look; head: string; sub: string; size?: number; art: string }
const shot = (p: string, x: number, y: number, w: number, r = 14, rot = 0) =>
  img(p, `left:${x}px;top:${y}px;width:${w}px;border-radius:${r}px;transform:rotate(${rot}deg);box-shadow:0 18px 44px rgba(20,14,8,.28)`)

const cards: Record<string, Card> = {
  services: {
    look: CREAM, size: 86, head: '본업을 넓힐<br><b>새 사업</b>을 만들어<br>드립니다', sub: '30인 미만 중소기업 AX · 기술사업',
    art: img('assets/business-services/cards/ax-visual.webp', 'right:14px;top:92px;width:470px'),
  },
  'ax-start': {
    look: DARK, size: 90, head: '<b>경쟁력 있는</b><br>회사로 만드는<br>Full AX 구축', sub: '정책자금 · 지원사업 · 투자',
    art: img('ax-cases/screen.webp', 'right:0;top:0;height:630px;width:660px;object-fit:cover;object-position:38% 50%;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 46%)'),
  },
  'venture-mvp': {
    look: DARK, size: 84, head: '아이디어는<br><b>작동하는 웹앱</b>,<br>회사는 <b>벤처기업</b>', sub: '기술사업 · MVP · 벤처기업확인',
    art: img('assets/business-services/cards/venture-visual.webp', 'right:18px;top:142px;width:560px'),
  },
  stories: {
    look: CREAM, size: 84, head: '대표님들께<br><b>실제로 해 드린 일</b>', sub: '정책자금 · 인증 · 세무 · 노무 · 특허 출원',
    art: shot('business/stories/cert-mainbiz.webp', 700, 150, 270, 6, -7) + shot('business/stories/cert-venture.webp', 905, 215, 280, 6, 6),
  },
  'case-medwaste': {
    look: DARK, size: 88, head: '부채비율 <b>6,925%</b><br>회사가 뉴본펭귄에<br>선정되기까지', sub: '신용보증기금 · 최대 10억 · 고객 사례',
    art: img('business/ax/case-medwaste-ops-pc.webp', 'left:770px;top:170px;height:400px;max-width:none;border-radius:16px;opacity:.96;box-shadow:0 20px 50px rgba(0,0,0,.5)'),
  },
  diagnosis: {
    look: CREAM, size: 92, head: '우리 회사에<br>맞는 AX,<br><b>1분이면 확인</b>', sub: '몇 가지만 고르면 바로 정리',
    art: `<div style="position:absolute;right:92px;top:70px;width:330px;height:640px;border-radius:44px;background:#171B20;box-shadow:0 26px 60px rgba(60,36,12,.32)"><div style="position:absolute;inset:11px;border-radius:34px;overflow:hidden;background:#fff"><img src="@DIAG@" style="width:100%"></div></div>`,
  },
  samples: {
    look: CREAM, size: 96, head: '<b>직접 눌러 보는</b><br>샘플 화면', sub: '업종별 AX · 아이디어 MVP',
    art: `<div style="position:absolute;left:640px;top:-70px;transform:rotate(-8deg);display:grid;grid-template-columns:repeat(2,330px);gap:18px">${['pawbeauty', 'expertmatch', 'cafefocus', 'stylecheck', 'localmom', 'insightai', 'rescuewalk', 'eduplaza'].map((n) => `<img src="${data(join(PUB, `portfolio/${n}.webp`))}" style="width:330px;border-radius:12px;box-shadow:0 12px 30px rgba(20,14,8,.2)">`).join('')}</div>`,
  },
  consultants: {
    // 소개 영상은 잠시 내려 둔 상태라 영상 장면을 쓰지 않고 글자로 채운다
    look: { ...NAVY, bg: 'radial-gradient(900px 700px at 100% 100%,#17409A 0,#070C1C 70%)' }, size: 148, head: '고객 앞에서,<br><b>더 전문가처럼</b>', sub: '컨설턴트 운영 OS · MIRAE AI LAB OS', art: '',
  },
}
// 긴 업종 이름은 마지막 가운뎃점에서 줄을 나눈다(폰 화면과 겹치지 않게)
// 사진에 박힌 글의 끝이 오른쪽까지 오는 업종은 더 늦게 드러낸다
const FADE: Record<string, number> = { 'auto-repair': 65, 'education-fitness': 67, 'facility-building': 70, hospitality: 64 }
const twoLines = (t: string) => (t.length > 8 ? t.replace(/·([^·]+)$/, '·<br>$1') : t)
for (const d of AX_V2_INDUSTRIES)
  cards[`ax-${d.slug}`] = {
    look: NAVY, size: 92, head: `${twoLines(d.displayName)}<br><b>업종 AX</b>`, sub: '어떻게 바뀌는지 화면으로 보기',
    // 02번 그림 오른쪽의 폰 화면만 쓴다(왼쪽에 박힌 글은 가리고, 오른쪽 위 쪽번호는 잘라 낸다)
    art: `<div style="position:absolute;inset:0;overflow:hidden">${img(d.stages[1].img.src, 'right:-60px;top:-64px;height:740px')}<div style="position:absolute;inset:0;background:linear-gradient(90deg,#070C1C 0,#070C1C ${FADE[d.slug] ?? 55}%,rgba(7,12,28,0) ${(FADE[d.slug] ?? 55) + 10}%)"></div></div>`,
  }

// 상품 페이지 — 목록 배너와 같은 색 계열. 금액 · 한도는 바뀔 수 있어 넣지 않는다. 서류 그림이 있는 상품은 그 서류를, 없으면 글자를 크게 쓴다
const tint = (glow: string, hi: string, soft = '#D3D9E4'): Look => ({ bg: `radial-gradient(900px 700px at 100% 0,${glow} 0,#0B0F1A 72%)`, ink: '#FFFFFF', hi, soft, logo: 'light' })
const TEAL = tint('#0E4A63', '#63D4FF'), WINE = tint('#5A1836', '#FFD35C', '#E4D3D9'), GREEN = tint('#14512A', '#FFD84D', '#D0E0D4'), BLUE = tint('#173C8C', '#FFD84D'), AMBER = tint('#54400C', '#FFB84A', '#E2DACA'), RED = tint('#6A1616', '#FFC24D', '#E6D3D0'), MINT = tint('#0C4F42', '#6FEBC0', '#CFE2DC')
const doc = (p: string) => shot(p, 770, 96, 330, 8, 5)
const products: Record<string, [Look, string, string, string?]> = {
  'employment-subsidy': [GREEN, '직원 뽑기 전에<br><b>고용지원금</b>', '신규채용 · 고용유지 · 육아지원'],
  'venture-innovation': [BLUE, '<b>벤처기업확인</b><br>혁신성장유형', '기술성 · 성장성 정리 · 특허 출원', doc('business/stories/cert-venture.webp')],
  'venture-investment': [tint('#3B1C74', '#CBA6FF', '#DAD3E8'), '<b>벤처기업확인</b><br>투자유형', '투자 소득공제 · 요건 충족 시'],
  'responsive-homepage': [TEAL, '24시간 일하는<br><b>회사 홈페이지</b>', '휴대폰 · PC 모두 잘 보이게', shot('portfolio/eduplaza.webp', 735, 90, 430, 12, 4) + shot('portfolio/expertmatch.webp', 780, 345, 430, 12, -3)],
  'ai-ax-system': [TEAL, '반복업무 하나<br><b>빠르게 자동화</b>', '소형 업무자동화 MVP'],
  'ax-full-package': [TEAL, '회사 일을<br><b>한 화면에서</b>', 'AX 풀 패키지 · PC · 스마트폰', img('assets/business-services/cards/ax-visual.webp', 'right:14px;top:92px;width:470px')],
  'welfare-fund': [MINT, '오래 다니고 싶은<br>회사, <b>근로복지기금</b>', '사내 · 공동 근로복지기금 설립'],
  'rnd-center': [GREEN, '우리 회사도<br><b>기업부설연구소</b>', '연구소 · 연구개발전담부서 설립부터 관리까지', doc('business/stories/cert-rnd.webp')],
  'iso-certification': [AMBER, '거래 · 입찰 · 수출<br><b>ISO 인증</b>', '품질 · 환경 · 안전보건', shot('business/stories/cert-iso-3.webp', 700, 120, 470, 8, -4)],
  'mainbiz-certification': [RED, '경영혁신형<br><b>메인비즈</b>', '정책자금 · 지원사업 가점 요소', doc('business/stories/cert-mainbiz.webp')],
  'innobiz-certification': [BLUE, '기술혁신형<br><b>이노비즈</b>', '정책자금 · 지원사업 우대 요소'],
  'growth-roadmap-package': [AMBER, '자금 · 인증 · AX<br><b>순서대로 한 번에</b>', '성장 로드맵 풀패키지'],
  'provisional-payment': [WINE, '쌓인 <b>가지급금</b><br>계획 있게 정리', '세무사 등 전문가와 함께'],
  'retained-earnings': [WINE, '회사에 쌓인 돈<br><b>이익잉여금</b> 정리', '배당 · 급여 · 퇴직금 조합'],
  'business-succession': [WINE, '자녀에게 물려줄<br>회사, <b>가업승계</b>', '2027년 7월부터 요건이 바뀝니다'],
  'spouse-stock-retirement': [WINE, '배우자 증여를<br>활용한 <b>이익소각</b>', '2027년부터 세금 방식이 바뀝니다'],
}
for (const [slug, [look, head, sub, art]] of Object.entries(products)) cards[`p-${slug}`] = { look, size: art ? 92 : 124, head, sub, art: art ?? '' }

const only = process.argv.slice(2)
const names = Object.keys(cards).filter((n) => !only.length || only.includes(n))
const font = data(join(PUB, '../e2e/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2'))
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
let diag = ''
if (names.includes('diagnosis')) {
  // 1분 진단은 실제 첫 화면을 찍어 쓴다(BASE_URL 로 바꿀 수 있다)
  const p = await browser.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2 })
  await p.goto(`${process.env.BASE_URL || 'https://miraeailab.com'}/business-diagnosis`, { waitUntil: 'load' })
  await p.waitForTimeout(3000)
  diag = `data:image/png;base64,${(await p.screenshot()).toString('base64')}`
  await p.close()
}
await Promise.all(Array.from({ length: 4 }, async (_, w) => {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  for (const n of names.filter((_, i) => i % 4 === w)) {
    const { look: L, head, sub, size, art } = cards[n]
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>
      @font-face{font-family:P;src:url(${font}) format('woff2');font-weight:45 920}
      *{box-sizing:border-box;margin:0} body{width:1200px;height:630px;overflow:hidden;position:relative;background:${L.bg};color:${L.ink};font-family:P;word-break:keep-all}
      .logo{position:absolute;left:58px;top:46px;height:66px} h1{font-size:${size}px;line-height:1.16;letter-spacing:-.035em;font-weight:850;white-space:nowrap} h1 b{color:${L.hi};font-weight:850}
      .t{position:absolute;left:60px;bottom:58px} .s{margin-top:24px;font-size:36px;font-weight:700;letter-spacing:-.02em;color:${L.soft};white-space:nowrap}
    </style>${art.replace('@DIAG@', diag)}<img class="logo" src="${data(join(PUB, `brand/mirae-ai-lab-logo-${L.logo}.png`))}"><div class="t"><h1>${head}</h1><p class="s">${sub}</p></div>`)
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]))
    await p.screenshot({ path: join(OUT, `${n}.jpg`), type: 'jpeg', quality: 86 })
  }
}))
await browser.close()
const missing = names.filter((n) => !existsSync(join(OUT, `${n}.jpg`)))
console.log(`public/og 에 ${names.length - missing.length}장${missing.length ? ` · 못 만든 것 ${missing.join(', ')}` : ''}`)
