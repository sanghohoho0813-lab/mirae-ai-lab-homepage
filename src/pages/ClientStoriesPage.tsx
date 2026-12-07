// 고객사별로 자세히 보기 (/business-services/stories)
// 서비스 선택 아래 '고객사 이야기'는 짧게 두고, 회사별로 무엇을 해 드렸는지 궁금한 분만 여기로 들어온다(대표님 방향 2026-12-04).
// 회사 카드마다: 업종 · 한 줄 요약 · 해 드린 일(칩) · 쉬운 풀이 · 증빙 자리. 걸린 시간 · 관계 기간 · 고객사 수는 쓰지 않는다.
// 데이터·표현 규칙은 data/clientStories.ts 머리말 참고.
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import HeaderAccount from '../components/account/HeaderAccount'
import LegalFooter from '../components/LegalFooter'
import KakaoFloat from '../components/KakaoFloat'
import { CLIENT_STORIES, EXPERT_NOTE, MORE_CASES, MORE_CASES_NOTE, PARTNER_STORIES, PRE_CONSULT } from '../data/clientStories'
import StoryCard from '../components/business/StoryCard'
import { BUSINESS_CHOOSER_PATH, CLIENT_STORIES_PATH } from '../lib/businessRoutes'
import { usePageMeta } from '../lib/pageMeta'
import { NOTO_FONT, useNotoSansKr } from '../lib/notoFont'

const PAGE_TITLE = '고객사별로 자세히 | 미래AI랩 — 정책자금·인증·세무·노무·특허'
const PAGE_DESC = '미래AI랩이 중소기업 대표님께 실제로 해 드린 일을 회사별로 모았습니다. 정책자금, 메인비즈·ISO·벤처기업확인, 연구전담부서, 세무 검토와 환급, 정관·주총, 노무, 특허 출원까지.'
const BACK = `${BUSINESS_CHOOSER_PATH}#stories`

export default function ClientStoriesPage() {
  usePageMeta(PAGE_TITLE, PAGE_DESC, CLIENT_STORIES_PATH)
  // 글꼴: 노토산스(서비스 선택 · 뉴본펭귄 사례와 같게)
  useNotoSansKr()
  return (
    <div data-noto className={`relative flex min-h-dvh flex-col bg-[#F7F4EF] text-[#171B20] antialiased [word-break:keep-all] ${NOTO_FONT}`}>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#FBFAF7]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <BrandLogo to="/" tagline="고객사별로 자세히" imgClassName="h-9 max-w-[150px] sm:h-10 sm:max-w-[190px]" />
          <HeaderAccount variant="business" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pb-24 sm:pt-10">
        <Link to={BACK} data-stories-back className="inline-flex min-h-11 items-center gap-1.5 text-[1.02rem] font-bold text-[#8B5A2B] hover:text-[#5A3A17]">
          <span aria-hidden>←</span> 고객사 이야기로
        </Link>
        <h1 className="mt-3 break-keep text-[2.1rem] font-black leading-[1.2] tracking-[-0.03em] text-[#0B0E12] sm:text-[3rem]">고객사별로 자세히</h1>
        <p className="mt-3 max-w-3xl break-keep text-[1.15rem] leading-relaxed text-[#4B5563] sm:text-[1.25rem]">
          어떤 회사에 무엇을 해 드렸는지 일부를 골라 옮겼습니다. 회사 이름은 가리고 업종만 적었습니다.
        </p>
        <p data-expert-note className="mt-3 max-w-3xl break-keep rounded-xl bg-white px-4 py-3 text-[0.98rem] leading-relaxed text-[#4B5563] ring-1 ring-inset ring-[#E7E1D8] sm:text-[1.02rem]">{EXPERT_NOTE}</p>
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.95rem] text-[#646E78]">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-3 rounded-full bg-[#96591F]" /> 마친 일
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-3 rounded-full bg-[#A9491D]" /> 진행 중
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-3 rounded-full border border-dashed border-[#9C8C74]" /> 결과 확인 중
          </span>
        </p>

        {/* 바로 가기 — 업종 이름을 누르면 그 회사 카드로 */}
        {/* 폰: 옆으로 넘기는 한 줄 · 넓은 화면: 흰 상자 안에 여러 줄 */}
        <nav aria-label="고객사 바로 가기" data-story-index className="mt-6 sm:rounded-2xl sm:bg-white sm:p-5 sm:ring-1 sm:ring-inset sm:ring-[#E7E1D8]">
          <p className="text-[0.95rem] font-black text-[#171B20]">바로 가기</p>
          <ul className="-mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
            {CLIENT_STORIES.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={`inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-3.5 text-[0.98rem] font-bold transition-colors ${
                    s.link ? 'bg-[#F3E3CC] text-[#5A3A17] hover:bg-[#EBD3B0]' : 'bg-white text-[#343B44] ring-1 ring-inset ring-[#E7E1D8] hover:bg-[#F4F1EC] sm:bg-[#F4F1EC] sm:ring-0'
                  }`}
                >
                  {s.industry}
                </a>
              </li>
            ))}
            <li>
              <a href="#more-cases" className="inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-white ring-1 ring-inset ring-[#E7E1D8] sm:bg-[#F4F1EC] sm:ring-0 px-3.5 text-[0.98rem] font-bold text-[#343B44] transition-colors hover:bg-[#E9E3DA]">
                정책자금 사례 더 보기
              </a>
            </li>
          </ul>
        </nav>

        <div data-story-list className="mt-8 flex flex-col gap-5">
          {CLIENT_STORIES.map((s) => (
            <StoryCard key={s.id} s={s} />
          ))}
        </div>

        {/* 정책자금 사례 더 보기 — 블로그 성과 사례 · 예전 정리 자료 */}
        <section id="more-cases" data-more-cases aria-labelledby="more-cases-title" className="mt-14 scroll-mt-24">
          <h2 id="more-cases-title" className="break-keep text-[1.6rem] font-black tracking-tight text-[#171B20] sm:text-[2rem]">정책자금 사례 더 보기</h2>
          <p className="mt-2 break-keep text-[1.05rem] leading-relaxed text-[#4B5563] sm:text-[1.1rem]">어렵다는 말을 먼저 들었던 회사들입니다. 결과는 승인 금액 그대로 옮겼습니다.</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {MORE_CASES.map((c) => (
              <li key={c.industry} data-more-case className="flex flex-col rounded-3xl border border-[#E7E1D8] bg-white p-5 sm:p-6">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#171B20] px-3 py-1 text-[0.9rem] font-bold text-[#E6C396]">{c.industry}</span>
                  <span className="text-[0.92rem] font-medium text-[#5B636D]">{c.region}</span>
                </p>
                <p className="mt-3 break-keep text-[1.35rem] font-black leading-snug tracking-tight text-[#8B5A2B] sm:text-[1.5rem]">{c.result}</p>
                <dl className="mt-3 flex flex-col gap-2.5">
                  <div>
                    <dt className="text-[0.95rem] font-black text-[#171B20]">상황</dt>
                    <dd className="mt-0.5 break-keep text-[1.04rem] leading-relaxed text-[#3F4752]">{c.situation}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.95rem] font-black text-[#171B20]">한 일</dt>
                    <dd className="mt-0.5 break-keep text-[1.04rem] leading-relaxed text-[#3F4752]">{c.did}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          {/* 맨 끝 한 줄 — 실린 사례는 일부 */}
          <div data-more-note className="mt-5 rounded-3xl bg-[#171B20] px-6 py-7 text-center sm:px-10 sm:py-9">
            <p className="break-keep text-[1.35rem] font-black leading-snug tracking-tight text-[#E6C396] sm:text-[1.8rem]">{MORE_CASES_NOTE.big}</p>
            <p className="mt-2 break-keep text-[1rem] text-slate-300 sm:text-[1.06rem]">{MORE_CASES_NOTE.small}</p>
          </div>
        </section>

        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <section data-story-partners className="rounded-3xl border border-[#E7E1D8] bg-white p-5 sm:p-7">
            <h2 className="text-[1.3rem] font-extrabold text-[#171B20]">세무사·노무사와 한 팀으로</h2>
            <p className="mt-1.5 break-keep text-[1rem] text-[#646E78]">전문 자격이 필요한 일은 방향과 초안까지 김 팀장이 잡고, 그 이상은 믿을 수 있는 세무법인 · 노무법인 · 변호사를 연결해 일정과 서류를 조율합니다.</p>
            <ul className="mt-3 flex flex-col gap-3">
              {PARTNER_STORIES.map((p) => (
                <li key={p.industry} className="break-keep text-[1.05rem] leading-relaxed text-[#3F4752]">
                  <b className="font-black text-[#8B5A2B]">{p.industry}</b>
                  <br />
                  {p.text}
                </li>
              ))}
            </ul>
          </section>
          <section data-story-preconsult className="rounded-3xl border border-[#E7E1D8] bg-white p-5 sm:p-7">
            <h2 className="text-[1.3rem] font-extrabold text-[#171B20]">계약 전에도 솔직하게</h2>
            <ul className="mt-3 flex flex-col gap-2.5">
              {PRE_CONSULT.map((t) => (
                <li key={t} className="flex items-start gap-2.5 break-keep text-[1.05rem] leading-relaxed text-[#3F4752]">
                  <span aria-hidden className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#D47A4A]" />
                  {t}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-14 flex flex-col items-center gap-4 text-center">
          <p className="break-keep text-[1.5rem] font-black text-[#171B20] sm:text-[1.9rem]">대표님 회사 이야기도 들려주세요</p>
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <Link
              to="/business-diagnosis"
              data-story-cta
              className="inline-flex min-h-[58px] items-center justify-center gap-2 rounded-xl bg-[#171B20] px-8 text-[1.15rem] font-black text-white transition-colors hover:bg-[#343B44]"
            >
              3분 진단 시작하기 <span aria-hidden className="text-[#E8B89A]">→</span>
            </Link>
            <Link to={BACK} className="inline-flex min-h-[58px] items-center justify-center rounded-xl border-2 border-[#171B20] px-7 text-[1.1rem] font-black text-[#171B20] transition hover:bg-[#171B20] hover:text-white">
              ← 고객사 이야기로
            </Link>
          </div>
        </div>
      </main>

      <LegalFooter tone="dark" />
      <KakaoFloat />
    </div>
  )
}
