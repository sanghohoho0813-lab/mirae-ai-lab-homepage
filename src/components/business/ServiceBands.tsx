// 서비스 선택 첫 화면 바로 아래 — 두 상품의 핵심 메시지를 한 화면씩 연달아(대표님 방향 2026-12-21).
//   첫 화면(핵심 한 줄) → Full AX 구축 → 2주 기술사업 빌드 → 비교표 → 고객사 이야기 순서.
//   한 화면에는 핵심만: ① 대표님이 실제로 하는 말 ② 어떤 변화인지(큰 제목) ③ 이런 분께 추천드려요(세 줄) ④ 자세히 보기.
//   '무엇을 해 드려요' 한 줄 대신 누구에게 맞는지를 보여 준다(대표님 방향 2026-12-24).
//   자잘한 설명은 각 상세 페이지와 아래 구간에 둔다(글자가 많으면 오히려 안 읽는다).
import { Link } from 'react-router-dom'
import { HeroVoice } from './HeroConsult'
import Orbit from './VisualOrbit'
import { AX_START_PATH, VENTURE_MVP_PATH } from '../../lib/businessRoutes'

const H2 = 'mt-5 break-keep text-[clamp(1.85rem,7.4vw,3.2rem)] font-black leading-[1.25] tracking-[-0.03em]'
const NW = 'whitespace-nowrap'

function Eyebrow({ children, dark }: { children: string; dark?: boolean }) {
  return <p className={`text-[0.82rem] font-bold uppercase tracking-[0.22em] sm:text-[0.86rem] ${dark ? 'text-[#C9A06A]' : 'text-[#8A6534]'}`}>{children}</p>
}

/** 이런 분께 추천드려요 — 세 줄. 큰 제목이 '어떤 변화'를 말하니, 여기서는 '누구에게 맞는지' */
function ForWho({ items, dark, track }: { items: string[]; dark?: boolean; track: string }) {
  return (
    <div data-band-for={track} className="mt-6 max-w-2xl">
      <p className={`text-[0.95rem] font-black sm:text-[1.02rem] ${dark ? 'text-[#E6C396]' : 'text-[#8B5A2B]'}`}>이런 분께 추천드려요</p>
      <ul className="mt-2.5 space-y-2">
        {items.map((t) => (
          <li key={t} className={`flex items-start gap-2.5 break-keep text-[1.02rem] leading-snug sm:text-[1.12rem] ${dark ? 'text-slate-200' : 'text-[#343B44]'}`}>
            <svg viewBox="0 0 20 20" aria-hidden className={`mt-[0.2em] h-[1.05em] w-[1.05em] shrink-0 ${dark ? 'text-[#E6C396]' : 'text-[#B4532A]'}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10.5l3.8 3.8L16 6" />
            </svg>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const FOR_AX = [
  '정책자금·지원사업 심사에서 우리 회사만의 경쟁력을 보여 주고 싶은 회사',
  '견적·재고·고객 관리처럼 반복되는 일에 직원 손이 많이 가는 회사',
  '엑셀·카톡으로 흩어진 일을 한 화면에서 보고 싶은 대표님',
]
const FOR_VENTURE = [
  '사업 아이디어는 있는데 만들어 줄 개발자를 못 구한 대표님',
  '본업 옆에 새 기술사업(플랫폼)을 시작해 보고 싶은 회사',
  '벤처기업확인 · 특허 출원을 준비하려는 회사',
]

function More({ to, children, dark, track }: { to: string; children: string; dark?: boolean; track: string }) {
  return (
    <Link
      to={to}
      data-band-more={track}
      className={`group mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl px-6 text-[1.05rem] font-black transition-colors ${
        dark ? 'bg-[#E6C396] text-[#15110C] hover:bg-[#F0D5AE]' : 'bg-[#171B20] text-white hover:bg-[#343B44]'
      }`}
    >
      {children} <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
    </Link>
  )
}

export default function ServiceBands() {
  return (
    <>
      {/* Full AX 구축 — 먹색 띠(02 카드와 같은 색) */}
      <section data-band="ax" aria-labelledby="band-ax-title" className="relative overflow-hidden bg-gradient-to-br from-[#0E1216] via-[#161B21] to-[#20262D] text-white">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#D8A871]/15 blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 px-5 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
          <div>
            <Eyebrow dark>Full AX 구축 · 대표 상품</Eyebrow>
            <HeroVoice tone="dark" className="mt-4">
              AI를 써야 할 것 같은데, <span className={NW}>어디부터 바꿔야 할지</span> 막막하다면
            </HeroVoice>
            <h2 id="band-ax-title" className={H2}>
              <span className={NW}>정책자금·지원사업·투자에서</span>{' '}
              <span className={`${NW} text-[#E6C396]`}>경쟁력 있는 회사로</span>{' '}
              <span className={NW}>만들어 드려요.</span>
            </h2>
            <ForWho dark items={FOR_AX} track="ax" />
            <More to={AX_START_PATH} dark track="ax">
              Full AX 구축 자세히 보기
            </More>
          </div>
          {/* 그림은 절반 크기로(대표님 요청 2026-12-21) — 글이 주인공 */}
          <figure className="relative mx-auto aspect-square w-[min(7.5rem,31vw)] lg:w-[9.5rem]">
            <Orbit tone="dark" shape="round" />
            <img
              src="/assets/business-services/cards/ax-visual.webp"
              srcSet="/assets/business-services/cards/ax-visual-sm.webp 360w, /assets/business-services/cards/ax-visual.webp 560w"
              sizes="(min-width: 1024px) 152px, 120px"
              alt="AX 깃발을 단 회사 건물과 성장 화살표 — 정책자금·정부지원사업·투자연계"
              width={560}
              height={533}
              loading="lazy"
              decoding="async"
              className="card-float relative block h-full w-full object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
            />
          </figure>
        </div>
      </section>

      {/* 2주 기술사업 빌드 — 밝은 띠(01 카드와 같은 색) */}
      <section data-band="venture" aria-labelledby="band-venture-title" className="relative overflow-hidden bg-[#FFFDF9] text-[#171B20]">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#E8B89A]/30 blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 px-5 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
          <div>
            <Eyebrow>2주 기술사업 빌드</Eyebrow>
            <HeroVoice className="mt-4">
              아이디어는 있는데, <span className={NW}>만들어 줄 사람이 없다면</span>
            </HeroVoice>
            <h2 id="band-venture-title" className={H2}>
              아이디어는
              <br />
              <span className="text-[#B4532A]">
                <span className={NW}>작동하는 웹앱</span> <span className={NW}>서비스로,</span>
              </span>
              <br />
              <span className={NW}>회사는</span> <span className="text-[#B4532A]">벤처기업으로</span>
              <br />
              만들어드려요.
            </h2>
            <ForWho items={FOR_VENTURE} track="venture" />
            <More to={VENTURE_MVP_PATH} track="venture">
              2주 기술사업 빌드 자세히 보기
            </More>
          </div>
          <figure className="relative mx-auto aspect-[10/7] w-[min(9.5rem,39vw)] lg:w-[13rem]">
            <Orbit tone="light" shape="wide" />
            <img
              src="/assets/business-services/cards/venture-visual.webp"
              srcSet="/assets/business-services/cards/venture-visual-sm.webp 450w, /assets/business-services/cards/venture-visual.webp 600w"
              sizes="(min-width: 1024px) 208px, 150px"
              alt="벤처기업확인서 예시와, 같은 MVP 를 띄운 스마트폰·PC 화면(미래AI랩 자체 데모)"
              width={600}
              height={389}
              loading="lazy"
              decoding="async"
              className="card-float relative block h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(23,27,32,0.16)]"
            />
          </figure>
        </div>
      </section>
    </>
  )
}
