// 고객사별로 자세히 보기 (/business-services/stories)
// 서비스 선택 아래 '고객사 이야기'는 짧게 두고, 회사별로 무엇을 해 드렸는지 궁금한 분만 여기로 들어온다(대표님 방향 2026-12-04).
// 회사 카드마다: 업종 · 한 줄 요약 · 해 드린 일(칩) · 쉬운 풀이 · 증빙 자리. 걸린 시간 · 관계 기간 · 고객사 수는 쓰지 않는다.
// 데이터·표현 규칙은 data/clientStories.ts 머리말 참고.
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import HeaderAccount from '../components/account/HeaderAccount'
import LegalFooter from '../components/LegalFooter'
import KakaoFloat from '../components/KakaoFloat'
import { CLIENT_STORIES, MORE_CASES, PARTNER_STORIES, PRE_CONSULT, type ClientStory, type Win } from '../data/clientStories'
import { BUSINESS_CHOOSER_PATH, CLIENT_STORIES_PATH } from '../lib/businessRoutes'
import { usePageMeta } from '../lib/pageMeta'
import { NOTO_FONT, useNotoSansKr } from '../lib/notoFont'

const PAGE_TITLE = '고객사별로 자세히 | 미래AI랩 — 정책자금·인증·세무·노무·특허'
const PAGE_DESC = '미래AI랩이 중소기업 대표님께 실제로 해 드린 일을 회사별로 모았습니다. 정책자금, 메인비즈·ISO·벤처기업확인, 연구전담부서, 세무 검토와 환급, 정관·주총, 노무, 특허 출원까지.'
/** 대표님이 실제 파일을 넣기 전까지 '자료 준비 중' 빈칸을 보여 준다. 메인에 합치기 전에 빈칸이 남아 있으면 false 로 숨긴다 */
const SHOW_PROOF_SLOTS = false
const BACK = `${BUSINESS_CHOOSER_PATH}#stories`

function WinChip({ w }: { w: Win }) {
  if (w.st === 'wait')
    return (
      <span data-win="wait" className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#C9BBA5] px-2.5 py-1 text-[0.95rem] font-semibold text-[#7B6A52]">
        {w.t}
        <span className="text-[0.85rem] font-medium text-[#6E5E47]">· 결과 확인 중</span>
      </span>
    )
  if (w.st === 'ing')
    return (
      <span data-win="ing" className="inline-flex items-center gap-1 rounded-lg bg-[#D47A4A]/12 px-2.5 py-1 text-[0.95rem] font-bold text-[#A84F26]">
        {w.t}
        <span className="text-[0.85rem] font-semibold">· 진행 중</span>
      </span>
    )
  return (
    <span data-win="done" className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3E3CC]/70 px-2.5 py-1 text-[0.95rem] font-bold text-[#6B4019]">
      <span aria-hidden className="text-[#A86A2E]">✓</span>
      {w.t}
    </span>
  )
}

function StoryCard({ s }: { s: ClientStory }) {
  const proofs = SHOW_PROOF_SLOTS ? s.proofs : s.proofs.filter((p) => p.src)
  const featured = !!s.link
  return (
    <article
      id={s.id}
      data-story-card={s.id}
      className={`scroll-mt-24 rounded-3xl bg-white p-5 sm:p-8 ${featured ? 'border-2 border-[#D8A871] shadow-[0_14px_36px_rgba(139,90,43,0.12)]' : 'border border-[#E7E1D8]'}`}
    >
      <p className="flex flex-wrap items-center gap-2">
        {featured && (
          <span className="rounded-full bg-gradient-to-r from-[#E6C396] to-[#C99257] px-3 py-1 text-[0.95rem] font-black text-[#15110C]">
            <span aria-hidden>🐧 </span>뉴본펭귄 최종 선정
          </span>
        )}
        <span className="rounded-full bg-[#171B20] px-3 py-1 text-[0.95rem] font-bold text-[#E6C396]">{s.industry}</span>
        {s.region && <span className="text-[0.95rem] font-medium text-[#5B636D]">{s.region}</span>}
      </p>
      <h2 className="mt-3 break-keep text-[1.45rem] font-black leading-snug tracking-tight text-[#171B20] sm:text-[1.75rem]">{s.headline}</h2>
      <p className="mt-4 flex flex-wrap gap-2">
        {s.wins.map((w) => (
          <WinChip key={w.t} w={w} />
        ))}
      </p>
      <dl className="mt-5 divide-y divide-[#F0EBE3] rounded-2xl bg-[#FBF8F3] px-4 ring-1 ring-inset ring-[#EFE7DB] sm:px-5">
        {s.details.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
            <dt className="break-keep text-[1.05rem] font-black text-[#171B20]">{k}</dt>
            <dd className="break-keep text-[1.08rem] leading-relaxed text-[#3F4752]">{v}</dd>
          </div>
        ))}
      </dl>
      {proofs.length > 0 && (
        <ul className="mt-5 flex gap-3 overflow-x-auto pb-1">
          {proofs.map((p) => (
            <li key={p.label} data-proof-slot={p.src ? 'filled' : 'empty'} className={`shrink-0 ${p.wide ? 'w-[14.5rem] sm:w-[15.5rem]' : 'w-[7rem] sm:w-[7.5rem]'}`}>
              {p.src ? (
                <a href={p.src} target="_blank" rel="noopener" className="block rounded-xl bg-white p-1 ring-1 ring-black/10 transition hover:ring-[#C99257]">
                  <img src={p.src} width={p.w} height={p.h} alt={`${p.label}(번호·회사명·대표자·주소 가림)`} loading="lazy" decoding="async" className={`w-full object-contain ${p.wide ? 'aspect-[16/7.6]' : 'aspect-[3/4]'}`} />
                </a>
              ) : (
                <div className="grid aspect-[3/4] w-full place-items-center rounded-xl border-2 border-dashed border-[#D9CBB5] bg-[#FBF7F0] px-2 text-center text-[0.86rem] font-semibold leading-snug text-[#8B5A2B]">
                  자료
                  <br />
                  준비 중
                </div>
              )}
              <p className="mt-1.5 break-keep text-[0.9rem] leading-snug text-[#4B5563]">{p.label}</p>
            </li>
          ))}
        </ul>
      )}
      {s.link && (
        <Link
          to={s.link.to}
          data-story-case-link
          className="group mt-5 flex min-h-[56px] items-center justify-between gap-3 rounded-2xl bg-[#171B20] px-5 text-[1.08rem] font-black text-white transition-colors hover:bg-[#343B44] sm:inline-flex sm:justify-center"
        >
          <span className="break-keep">{s.link.label}</span>
          <span aria-hidden className="text-[#E8B89A] transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      )}
    </article>
  )
}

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
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.95rem] text-[#646E78]">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="text-[#A86A2E]">✓</span> 마친 일
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[#D47A4A]/60" /> 진행 중
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-4 rounded-sm border border-dashed border-[#C9BBA5]" /> 결과 확인 중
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
                  {s.link && <span aria-hidden className="mr-1">🐧</span>}
                  {s.industry}
                </a>
              </li>
            ))}
            <li>
              <a href="#more-cases" className="inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-white ring-1 ring-inset ring-[#E7E1D8] sm:bg-[#F4F1EC] sm:ring-0 px-3.5 text-[0.98rem] font-bold text-[#343B44] transition-colors hover:bg-[#E9E3DA]">
                💰 정책자금 사례 더 보기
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
          <h2 id="more-cases-title" className="break-keep text-[1.6rem] font-black tracking-tight text-[#171B20] sm:text-[2rem]">💰 정책자금 사례 더 보기</h2>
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
        </section>

        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <section data-story-partners className="rounded-3xl border border-[#E7E1D8] bg-white p-5 sm:p-7">
            <h2 className="text-[1.3rem] font-black text-[#171B20]">🤝 세무사·노무사와 한 팀으로</h2>
            <p className="mt-1.5 break-keep text-[1rem] text-[#646E78]">전문 자격이 필요한 일은 믿을 수 있는 세무법인·노무법인을 연결하고, 일정과 서류는 김 팀장이 조율합니다.</p>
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
            <h2 className="text-[1.3rem] font-black text-[#171B20]">🙂 계약 전에도 솔직하게</h2>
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
